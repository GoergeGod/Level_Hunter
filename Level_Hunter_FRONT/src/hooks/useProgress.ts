import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMartialArtProgress,
  updateSkillProgress,
  checkSubSkill,
  uncheckSubSkill,
} from "../api/progress";

export function useMartialArtProgress(martialArtId: string) {
  return useQuery({
    queryKey: ["progress", martialArtId],
    queryFn: () => getMartialArtProgress(martialArtId),
    enabled: !!martialArtId,
  });
}

export function useUpdateSkillProgress(martialArtId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ skillId, data }: { skillId: string; data: { level?: string; percentage?: number } }) =>
      updateSkillProgress(skillId, data as never),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["progress", martialArtId] }),
  });
}

export function useCheckSubSkill(martialArtId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: checkSubSkill,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["progress", martialArtId] }),
  });
}

export function useUncheckSubSkill(martialArtId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: uncheckSubSkill,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["progress", martialArtId] }),
  });
}
