import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAllMartialArts, getMartialArtById } from "../api/martialArts";
import { startMartialArt, getUserMartialArts } from "../api/progress";

export function useMartialArts() {
  return useQuery({ queryKey: ["martial-arts"], queryFn: getAllMartialArts });
}

export function useMartialArtById(id: string) {
  return useQuery({
    queryKey: ["martial-arts", id],
    queryFn: () => getMartialArtById(id),
    enabled: !!id,
  });
}

export function useUserMartialArts() {
  return useQuery({ queryKey: ["user-martial-arts"], queryFn: getUserMartialArts });
}

export function useStartMartialArt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: startMartialArt,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["user-martial-arts"] }),
  });
}
