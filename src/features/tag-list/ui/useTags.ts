import {
  addNewTag,
  addTagsToCard as apiAddTagsToCard,
  deleteTag as apiDeleteTag,
  deleteTagFromCard as apiDeleteTagFromCard,
  getTags,
  updateTag as apiUpdateTag,
  WbTag,
} from '@/api/api';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useCallback } from 'react';
import { create } from 'zustand';

type TagsState = {
  tags: WbTag[];
  isLoading: boolean;
  error: string | null;
  fetchTags: (workspaceId: number) => Promise<void>;
  createTag: (workspaceId: number, tag: { name: string }) => Promise<WbTag | undefined>;
  updateTag: (
    workspaceId: number,
    tag: { name: string; id: number | string },
  ) => Promise<void>;
  deleteTag: (workspaceId: number, tag: { id: number | string }) => Promise<void>;
  deleteTagFromCard: (
    workspaceId: number,
    data: { sid: string; nmId: number; tagId: number | string },
  ) => Promise<void>;
  addTagsToCart: (
    workspaceId: number,
    data: {
      sid: string;
      nmId: number;
      tagIds: Array<number | string | undefined>;
    },
  ) => Promise<void>;
  batchUpdateCardTags: (
    workspaceId: number,
    data: {
      sid: string;
      nmId: number;
      tagIdsToRemove: (number | string)[];
      tagIdsToAdd: (number | string | undefined)[];
    },
  ) => Promise<void>;
};

/** Wrapper around the {@link useTagsStore} that always receives useWorkspace().id.  */
function useTags() {
  const { workspace } = useWorkspace();
  const {
    tags,
    fetchTags: storeFetchTags,
    createTag: storeCreateTag,
    updateTag: storeUpdateTag,
    deleteTag: storeDeleteTag,
    deleteTagFromCard: storeDeleteTagFromCard,
    addTagsToCart: storeAddTagsToCart,
    batchUpdateCardTags: storeBatchUpdateCardTags,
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
      return storeCreateTag(workspace.id, tag);
    },
    [workspace, storeCreateTag],
  );

  const updateTag = useCallback(
    (tag: { name: string; id: number | string }) => {
      if (!workspace) {
        throw new Error('Workspace is null');
      }
      return storeUpdateTag(workspace.id, tag);
    },
    [workspace, storeUpdateTag],
  );

  const deleteTag = useCallback(
    (tag: { id: number | string }) => {
      if (!workspace) {
        throw new Error('Workspace is null');
      }
      return storeDeleteTag(workspace.id, tag);
    },
    [workspace, storeDeleteTag],
  );

  const deleteTagFromCard = useCallback(
    (data: { sid: string; nmId: number; tagId: number | string }) => {
      if (!workspace) {
        throw new Error('Workspace is null');
      }
      return storeDeleteTagFromCard(workspace.id, data);
    },
    [workspace, storeDeleteTagFromCard],
  );

  const addTagsToCart = useCallback(
    (data: {
      sid: string;
      nmId: number;
      tagIds: Array<number | string | undefined>;
    }) => {
      if (!workspace) {
        throw new Error('Workspace is null');
      }
      return storeAddTagsToCart(workspace.id, data);
    },
    [workspace, storeAddTagsToCart],
  );

  const batchUpdateCardTags = useCallback(
    (data: {
      sid: string;
      nmId: number;
      tagIdsToRemove: (number | string)[];
      tagIdsToAdd: (number | string | undefined)[];
    }) => {
      if (!workspace) {
        throw new Error('Workspace is null');
      }
      return storeBatchUpdateCardTags(workspace.id, data);
    },
    [workspace, storeBatchUpdateCardTags],
  );

  return {
    tags,
    fetchTags,
    createTag,
    updateTag,
    deleteTag,
    deleteTagFromCard,
    addTagsToCart,
    batchUpdateCardTags,
    error,
    isLoading,
  };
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
      const created = await addNewTag<WbTag>(workspaceId, tag);
      await get().fetchTags(workspaceId);
      set({ isLoading: false });
      return created;
    } catch (e) {
      set({
        isLoading: false,
        error: e instanceof Error ? e.message : 'Failed to create tag',
      });
      return undefined;
    }
  },

  updateTag: async (workspaceId, tag) => {
    await apiUpdateTag(workspaceId, tag);
    await get().fetchTags(workspaceId);
  },

  deleteTag: async (workspaceId, tag) => {
    await apiDeleteTag(workspaceId, tag);
    await get().fetchTags(workspaceId);
  },

  deleteTagFromCard: async (workspaceId, data) => {
    await apiDeleteTagFromCard(workspaceId, data);
    await get().fetchTags(workspaceId);
  },

  addTagsToCart: async (workspaceId, data) => {
    await apiAddTagsToCard(workspaceId, data);
    await get().fetchTags(workspaceId);
  },

  batchUpdateCardTags: async (workspaceId, { sid, nmId, tagIdsToRemove, tagIdsToAdd }) => {
    for (const tagId of tagIdsToRemove) {
      const numericTagId = typeof tagId === 'string' ? Number(tagId) : tagId;
      if (isNaN(numericTagId)) continue;
      await apiDeleteTagFromCard(workspaceId, { sid, nmId, tagId: numericTagId });
    }
    if (tagIdsToAdd.length > 0) {
      await apiAddTagsToCard(workspaceId, { sid, nmId, tagIds: tagIdsToAdd });
    }
    await get().fetchTags(workspaceId);
  },
}));

export default useTags;
