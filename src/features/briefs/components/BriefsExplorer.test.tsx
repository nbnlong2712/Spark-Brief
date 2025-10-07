import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { BriefsExplorer } from "./BriefsExplorer";

vi.mock("next/navigation", () => {
  const searchParams = new URLSearchParams();
  const replace = vi.fn();

  return {
    useRouter: () => ({
      replace,
    }),
    useSearchParams: () => searchParams,
  };
});

const createWrapper = () => {
  const client = new QueryClient();

  const QueryProviderWrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  QueryProviderWrapper.displayName = "QueryProviderWrapper";

  return QueryProviderWrapper;
};

describe("BriefsExplorer", () => {
  it("renders mock briefs from local dataset", async () => {
    const Wrapper = createWrapper();

    render(<BriefsExplorer />, { wrapper: Wrapper });

    await waitFor(() => {
      expect(
        screen.getByText("Launch Teaser for EcoSmart Kettle")
      ).toBeInTheDocument();
    });

    expect(screen.getByText(/12 briefs live/i)).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /load more/i })
    ).not.toBeInTheDocument();
  });
});
