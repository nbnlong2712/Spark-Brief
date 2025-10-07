"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import type {
  BriefFilterState,
  BriefsResponse,
} from "../briefs.types";
import { fetchMockBriefs } from "../lib/fetchMockBriefs";

const PAGE_SIZE = 20;

const fetchPage = async (
  page: number,
  filters: BriefFilterState
): Promise<BriefsResponse> =>
  fetchMockBriefs({
    ...filters,
    page,
    pageSize: PAGE_SIZE,
  });

export const useBriefsQuery = (filters: BriefFilterState) =>
  useInfiniteQuery({
    queryKey: ["briefs", filters],
    queryFn: ({ pageParam = 0 }) => fetchPage(pageParam, filters),
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.nextPage ?? null : undefined,
    staleTime: Infinity,
    gcTime: Infinity,
  });
