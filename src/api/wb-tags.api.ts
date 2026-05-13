import { API_URL } from './config';
import { apiJson } from './client';
import type { WbTag } from './model';

export async function getTags(workspaceId: number): Promise<WbTag[]> {
  const url = new URL(`${API_URL}/wb-tags`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson<WbTag[]>(url.toString(), {
    method: 'GET',
  });
}

export async function addNewTag<T>(workspaceId: number, tag: { name: string }): Promise<T> {
  const url = new URL(`${API_URL}/wb-tags`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson<T>(url.toString(), {
    method: 'POST',
    body: JSON.stringify(tag),
  });
}

export async function updateTag<T>(
  workspaceId: number,
  tag: { name: string; id: number | string },
): Promise<T> {
  const url = new URL(`${API_URL}/wb-tags`);

  url.searchParams.append('tagId', tag.id.toString());
  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson<T>(url.toString(), {
    method: 'PATCH',
    body: JSON.stringify({ name: tag.name }),
  });
}

export async function deleteTag<T>(workspaceId: number, tag: { id: number | string }): Promise<T> {
  const url = new URL(`${API_URL}/wb-tags`);

  url.searchParams.append('tagId', tag.id.toString());
  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson<T>(url.toString(), {
    method: 'DELETE',
  });
}

export async function addTagsToCard<T>(
  workspaceId: number,
  data: { sid: string; nmId: number; tagIds: Array<number | string | undefined> },
): Promise<T> {
  const { sid, nmId, tagIds } = data;
  const url = new URL(`${API_URL}/wb-tags/cards/${sid}/${nmId}/add`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson<T>(url.toString(), {
    method: 'POST',
    body: JSON.stringify({ tagIds: tagIds.filter((el) => el) }),
  });
}

export async function deleteTagFromCard<T>(
  workspaceId: number,
  data: { sid: string; nmId: number; tagId: number | string },
): Promise<T> {
  const { sid, nmId, tagId } = data;
  const url = new URL(`${API_URL}/wb-tags/cards/${sid}/${nmId}/tags/${tagId}`);

  url.searchParams.append('workspaceId', workspaceId.toString());

  return apiJson<T>(url.toString(), {
    method: 'DELETE',
  });
}
