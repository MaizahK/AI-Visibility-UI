import { api } from "../services/api";
import { useAsync } from "./useAsync";

export function useProfile(profileUuid: string | undefined) {
  return useAsync(() => {
    if (!profileUuid) return Promise.reject(new Error("missing profile uuid"));
    return api.getProfile(profileUuid);
  }, [profileUuid]);
}
