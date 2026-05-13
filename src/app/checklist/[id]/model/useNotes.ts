'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getWbNotes, createWbNote, updateWbNote, deleteWbNote } from '@/api/api';

export const notesQueryKeys = {
  all: ['wb-notes'] as const,
  byNmId: (workspaceId: number, nmId: number) =>
    [...notesQueryKeys.all, workspaceId, nmId] as const,
};

export function useNotes(workspaceId: number, nmId: number) {
  return useQuery({
    queryKey: notesQueryKeys.byNmId(workspaceId, nmId),
    queryFn: () => getWbNotes(workspaceId, nmId),
    enabled: !!workspaceId && !!nmId,
    refetchOnWindowFocus: false,
  });
}

export function useCreateNote(workspaceId: number, nmId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ date, text }: { date: string; text: string }) =>
      createWbNote(workspaceId, { date, nmId, text }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notesQueryKeys.byNmId(workspaceId, nmId) });
    },
  });
}

export function useUpdateNote(workspaceId: number, nmId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, text }: { id: string; text: string }) =>
      updateWbNote(workspaceId, id, { text }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notesQueryKeys.byNmId(workspaceId, nmId) });
    },
  });
}

export function useDeleteNote(workspaceId: number, nmId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteWbNote(workspaceId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notesQueryKeys.byNmId(workspaceId, nmId) });
    },
  });
}
