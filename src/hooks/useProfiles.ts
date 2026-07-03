import { api } from "../services/api";
import { useAsync } from "./useAsync";

export function useProfiles() {
  return useAsync(() => api.listProfiles().then((r) => r.profiles), []);
}
