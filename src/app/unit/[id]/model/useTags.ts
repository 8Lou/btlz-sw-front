import { addNewTag, getTags, WbTag } from '@/api/api';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useCallback } from 'react';
import { create } from 'zustand';

type TagsState = {
  tags: WbTag[];
  isLoading: boolean;
  error: string | null;
  fetchTags: (workspaceId: number) => Promise<void>;
  createTag: (workspaceId: number, tag: { name: string }) => Promise<void>;
};

/** Wrapper around the {@link useTagsStore} that always receives useWorkspace().id.  */
function useTags() {
  const { workspace } = useWorkspace();
  const {
    tags,
    fetchTags: storeFetchTags,
    createTag: storeCreateTag,
    error,
    isLoading,
  } = useTagsStore();

  const fetchTags = useCallback(() => {
    if (!workspace) {
      throw new Error('Workspace is null');
    }
    storeFetchTags(workspace.id);
  }, [workspace, storeFetchTags]);

  const createTag = useCallback(
    (tag: { name: string }) => {
      if (!workspace) {
        throw new Error('Workspace is null');
      }
      storeCreateTag(workspace.id, tag);
    },
    [workspace, storeCreateTag],
  );

  return { tags, fetchTags, createTag, error, isLoading };
}

const useTagsStore = create<TagsState>()((set, get) => ({
  tags: [],
  isLoading: false,
  error: null,

  fetchTags: async (workspaceId: number) => {
    set({ isLoading: true, error: null });
    try {
      const tags = await getTags(workspaceId);
      set({ tags, isLoading: false });
    } catch (e) {
      set({
        isLoading: false,
        error: e instanceof Error ? e.message : 'Failed to load tags',
      });
    }
  },

  createTag: async (workspaceId, tag) => {
    set({ isLoading: true, error: null });
    try {
      await addNewTag(workspaceId, tag);
      await get().fetchTags(workspaceId);
    } catch (e) {
      set({
        isLoading: false,
        error: e instanceof Error ? e.message : 'Failed to create tag',
      });
    }
  },
}));

export default useTags;
