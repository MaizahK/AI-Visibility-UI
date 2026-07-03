import { api } from "../services/api";
import { useAsync } from "./useAsync";

export function useRecommendations(profileUuid: string | undefined) {
  return useAsync(() => {
    if (!profileUuid) return Promise.reject(new Error("missing profile uuid"));
    return api.listRecommendations(profileUuid).then((r) => r.recommendations);
  }, [profileUuid]);
}
