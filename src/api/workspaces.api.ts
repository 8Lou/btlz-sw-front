import { API_URL } from './config';
import { apiJson } from './client';

export async function createWorkspace<T>(data: {
  name: string;
  description?: string;
  image?: File;
}): Promise<T> {
  const formData = new FormData();

  formData.append('name', data.name);

  if (data.description) {
    formData.append('description', data.description);
  }

  if (data.image) {
    formData.append('image', data.image);
  }

  return apiJson<T>(`${API_URL}/workspaces`, {
    method: 'POST',
    includeContentType: false,
    body: formData,
  });
}

export async function getWorkspaceByID<T>(id: string | Array<string>): Promise<T> {
  return apiJson<T>(`${API_URL}/workspaces/${id}`, {
    method: 'GET',
  });
}

export async function updateWorkspace<T>(
  workspaceId: string | number,
  data: {
    name?: string;
    description?: string;
  },
): Promise<T> {
  return apiJson<T>(`${API_URL}/workspaces/${workspaceId}`, {
    method: 'PATCH',
    headers: { accept: 'application/json' },
    body: JSON.stringify(data),
  });
}

export async function inviteAdmin<T>(
  workspaceId: string | number,
  data: {
    email: string;
    cabinetIds: string[];
  },
): Promise<T> {
  return apiJson<T>(`${API_URL}/workspaces/${workspaceId}/invite-admin`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getUsers<T>(workspaceId: string | Array<string> | undefined): Promise<T> {
  const url = new URL(`${API_URL}/workspaces/${workspaceId}/members`);

  return apiJson<T>(url.toString(), {
    method: 'GET',
  });
}

export async function deleteWorkspaceMember<T>(
  workspaceId: string | number,
  memberId: string | number,
): Promise<T> {
  return apiJson<T>(`${API_URL}/workspaces/${workspaceId}/members/${memberId}`, {
    method: 'DELETE',
    includeContentType: false,
  });
}

export async function leaveWorkspace<T>(workspaceId: string | number): Promise<T> {
  return apiJson<T>(`${API_URL}/workspaces/${workspaceId}/members/me`, {
    method: 'DELETE',
    includeContentType: false,
  });
}

export async function updateAdminCabinets<T>(
  workspaceId: number,
  adminId: number,
  data: {
    cabinetIds: string[];
  },
): Promise<T> {
  return apiJson<T>(`${API_URL}/workspaces/${workspaceId}/admins/${adminId}/cabinets`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}
