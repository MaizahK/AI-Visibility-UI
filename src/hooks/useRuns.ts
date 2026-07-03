import { api } from "../services/api";
import { useAsync } from "./useAsync";

export function useRuns(profileUuid: string | undefined) {
  return useAsync(() => {
    if (!profileUuid) return Promise.reject(new Error("missing profile uuid"));
    return api.listRuns(profileUuid).then((r) => r.runs);
  }, [profileUuid]);
}
