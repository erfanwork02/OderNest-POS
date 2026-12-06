import { useQuery } from "@tanstack/react-query";
import { getUserData } from "../https";

export default function useSessionUser() {
  return useQuery({
    queryKey: ["sessionUser"],
    queryFn: async () => (await getUserData()).data.data,
    retry: false,
    staleTime: 5000,
  });
}
