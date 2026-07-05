import { api } from "../services/api";
import { useAsync } from "./useAsync";

export function useInsights(profileUuid: string | undefined) {
  return useAsync(() => {
    if (!profileUuid) return Promise.reject(new Error("missing profile uuid"));
    return api.getInsights(profileUuid);
  }, [profileUuid]);
}
