import { useCallback } from "react";
import { api } from "../services/api";
import type { QueryFilters } from "../types";
import { useAsync } from "./useAsync";

export function useQueries(profileUuid: string | undefined, filters: QueryFilters) {
  const { min_score, status, search, page, per_page } = filters;
  const result = useAsync(() => {
    if (!profileUuid) return Promise.reject(new Error("missing profile uuid"));
    return api.listQueries(profileUuid, { min_score, status, search, page, per_page });
  }, [profileUuid, min_score, status, search, page, per_page]);

  const recheck = useCallback(
    async (queryUuid: string) => {
      await api.recheckQuery(queryUuid);
      result.refetch();
    },
    // eslint depends on result identity from useAsync being stable enough per render cycle
    [result]
  );

  return { ...result, recheck };
}
