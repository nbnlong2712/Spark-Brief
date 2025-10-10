import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MOCK_BRIEF_DETAILS } from "@/data/briefs";
import { BriefDetails } from "../BriefDetails";

describe("BriefDetails component", () => {
  const detail = MOCK_BRIEF_DETAILS.get("video-101");

  if (!detail) {
    throw new Error("Mock brief detail video-101 is required for tests");
  }

  beforeEach(() => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({
        ok: true,
        saved: true,
      }),
    } as Response);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders objective, buyer info, and acceptance criteria", () => {
    render(
      <BriefDetails brief={detail} creatorId="creator" fallbackUsed error={undefined} />
    );

    expect(screen.getByText(detail.title)).toBeInTheDocument();
    expect(screen.getByText(detail.objective)).toBeInTheDocument();
    expect(screen.getByText(detail.buyer.displayName)).toBeInTheDocument();
    detail.acceptance.forEach((section) => {
      expect(screen.getByText(section.title)).toBeInTheDocument();
    });
  });

  it("allows saving the brief for later", async () => {
    render(
      <BriefDetails brief={detail} creatorId="creator" fallbackUsed={false} error={undefined} />
    );

    const saveButton = screen.getByRole("button", { name: /save for later/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /remove from saved/i })).toBeInTheDocument();
    });

    expect(global.fetch).toHaveBeenCalledWith(
      `/api/briefs/${detail.id}/save`,
      expect.objectContaining({ method: "POST" })
    );
  });
});
