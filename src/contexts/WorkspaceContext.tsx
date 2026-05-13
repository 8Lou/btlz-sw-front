'use client';

import React, { createContext, ReactNode, useContext, useEffect, useState, useRef } from 'react';
import { getWorkspaceByID, logout, ApiError } from '@/api/api';
import { useParams, useRouter } from 'next/navigation';
import { ResponseMessage, User } from '@/shared/types/types';
import { routes } from '@/routes/routes';
import { useAuth } from '@/contexts/AuthContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { useToast } from '@/contexts/ToastContext/ToastContext';

export interface Workspace {
  id: number;
  name: string;
  description: string;
  slug: string;
  image: string | null;
  ownerId: number;
  createdAt: string;
  updatedAt: string;
}

interface WorkspaceResponse {
  success: boolean;
  message: string;
  data: Workspace;
}

interface WorkspaceContextType {
  workspace: Workspace | null;
  allWorkspaces: Workspace[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
  loadAllWorkspaces: (user?: User | null) => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export const WorkspaceProvider = ({ children }: { children: ReactNode }) => {
  const params = useParams();
  const { showToast } = useToast();
  const { setLogout, user, refreshUser, updateUser } = useAuth();
  const router = useRouter();
  const id = params?.id as string;
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [allWorkspaces, setAllWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userRef = useRef(user);

  const fetchWorkspace = async () => {
    if (!id) return;

    setLoading(true);
    setError(null);

    try {
      const res = await getWorkspaceByID<WorkspaceResponse>(id);
      const loadedWorkspace = res.data;

      setWorkspace(loadedWorkspace);

      const workspaceId = loadedWorkspace.id;
      const currentUser = user || userRef.current;

      if (
        currentUser &&
        (!currentUser.workspaceIds || !currentUser.workspaceIds.includes(workspaceId))
      ) {
        try {
          const updatedUser = await refreshUser();

          if (updatedUser) {
            if (!updatedUser.workspaceIds.includes(workspaceId)) {
              const newWorkspaceIds = [...updatedUser.workspaceIds, workspaceId];

              updateUser({
                workspaceIds: newWorkspaceIds,
              });

              await loadAllWorkspaces({
                ...updatedUser,
                workspaceIds: newWorkspaceIds,
              });
            } else {
              await loadAllWorkspaces(updatedUser);
            }
          } else {
            console.warn('[WorkspaceContext] refreshUser returned null, skipping workspace reload');
          }
        } catch (error) {
          console.error('[WorkspaceContext] Error refreshing user data:', error);
        }
      }
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError('Ошибка загрузки пространства');
      }

      if (
        (e instanceof ApiError && e.statusCode === 401) ||
        (e instanceof Error && e.message?.includes('Unauthorized'))
      ) {
        showToast('Сессия закончена, произвожу выход...', ToastType.Access);
        logout<ResponseMessage>()
          .then((response) => {
            setLogout();
            showToast(response?.message, ToastType.Access);
            router.push(routes.LOGIN);
          })
          .catch((error) => console.error(error));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const loadAllWorkspaces = async (providedUser?: User | null) => {
    const currentUser = providedUser || userRef.current;
    const workspaceIds = currentUser?.workspaceIds;

    if (!workspaceIds || workspaceIds.length === 0) {
      setAllWorkspaces([]);

      return;
    }

    try {
      const workspacePromises = workspaceIds.map((workspaceId) =>
        getWorkspaceByID<WorkspaceResponse>(String(workspaceId)),
      );
      const results = await Promise.all(workspacePromises);
      const workspaces = results.map((res) => res.data);

      setAllWorkspaces(workspaces);
    } catch (e) {
      console.error('[WorkspaceContext] Error loading all workspaces:', e);
    }
  };

  useEffect(() => {
    fetchWorkspace();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (user?.workspaceIds && user.workspaceIds.length > 0) {
      const currentWorkspaceIds = allWorkspaces.map((ws) => ws.id).sort();
      const userWorkspaceIds = [...user.workspaceIds].sort();
      const areWorkspacesUpToDate =
        currentWorkspaceIds.length === userWorkspaceIds.length &&
        currentWorkspaceIds.every((id, index) => id === userWorkspaceIds[index]);

      if (!areWorkspacesUpToDate) {
        loadAllWorkspaces(user);
      }
    } else if (!user?.workspaceIds || user.workspaceIds.length === 0) {
      setAllWorkspaces([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.workspaceIds]);

  return (
    <WorkspaceContext.Provider
      value={{
        workspace,
        allWorkspaces,
        loading,
        error,
        refresh: fetchWorkspace,
        loadAllWorkspaces,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const ctx = useContext(WorkspaceContext);

  if (!ctx) throw new Error('useWorkspace должен использоваться внутри WorkspaceProvider');

  return ctx;
};

export const useWorkspaceId = () => {
  const params = useParams();
  const raw = params?.id;
  const idStr = Array.isArray(raw) ? raw[0] : raw;

  if (idStr == null || idStr === '') return null;

  const parsed = Number.parseInt(String(idStr), 10);

  if (!Number.isFinite(parsed) || parsed <= 0) return null;

  return parsed;
};
