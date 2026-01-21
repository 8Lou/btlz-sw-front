import { User } from '@/shared/types/types';

export const mergeUser = (prev: User | null, next: User): User => {
  const merged: User = prev ? ({ ...prev, ...next } as User) : next;
  const nextWorkspaceIds = (next as Partial<User>).workspaceIds;

  if (!Array.isArray(nextWorkspaceIds)) {
    merged.workspaceIds = prev?.workspaceIds ?? [];
  }

  return merged;
};

