"use client";

import { useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { BriefFilterState } from "../briefs.types";
import { DEFAULT_BRIEF_FILTERS } from "../lib/defaultBriefFilters";
import { parseBriefFilters } from "../lib/parseBriefFilters";
import { buildBriefSearchParams } from "../lib/buildBriefSearchParams";

const toSearchParams = (filters: BriefFilterState) =>
  buildBriefSearchParams(filters);

export const useBriefFilters = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const filters = useMemo<BriefFilterState>(() => {
    const params = new URLSearchParams(searchParams.toString());
    return {
      ...DEFAULT_BRIEF_FILTERS,
      ...parseBriefFilters(params),
    };
  }, [searchParams]);

  const setFilters = useCallback(
    (next: BriefFilterState, options: { preserveScroll?: boolean } = {}) => {
      const params = toSearchParams(next);
      const query = params.toString();
      const preserveScroll = options.preserveScroll ?? true;
      router.replace(query ? `?${query}` : "?", {
        scroll: !preserveScroll,
      });
    },
    [router]
  );

  const updateFilters = useCallback(
    (update: Partial<BriefFilterState>) => {
      setFilters(
        {
          ...filters,
          ...update,
        },
        { preserveScroll: true }
      );
    },
    [filters, setFilters]
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_BRIEF_FILTERS, { preserveScroll: true });
  }, [setFilters]);

  return {
    filters,
    setFilters,
    updateFilters,
    resetFilters,
  };
};
