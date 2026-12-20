import { useGetCurrentPlayer, getGetCurrentPlayerQueryKey } from "@workspace/api-client-react";

export function useAuth() {
  const q = useGetCurrentPlayer({
    query: { queryKey: getGetCurrentPlayerQueryKey(), retry: false, staleTime: 15000 },
  });
  return { player: q.data?.player ?? null, isLoading: q.isLoading };
}
