'use client';

import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { getWorkspaceByID, logout } from '@/api/api';
import { useParams, useRouter } from 'next/navigation';
import { ResponseMessage } from '@/shared/types/types';
import { routes } from '@/routes/routes';
import { useAuth } from '@/contexts/AuthContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { useToast } from '@/contexts/ToastContext/ToastContext';

interface WbCabinet {
  sid: string;
  name: string;
  tradeMark: string;
  status: string;
  token: string;
}

export interface Workspace {
  id: number;
  name: string;
  description: string;
  slug: string;
  image: string | null;
  ownerId: number;
  createdAt: string;
  updatedAt: string;
  wbCabinet?: WbCabinet[];
}

interface WorkspaceResponse {
  success: boolean;
  message: string;
  data: Workspace;
}

interface ApiError {
  statusCode?: number;
  message?: string;
}

interface WorkspaceContextType {
  workspace: Workspace | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export const WorkspaceProvider = ({ children }: { children: ReactNode }) => {
  const params = useParams();
  const { showToast } = useToast();
  const { setLogout } = useAuth();
  const router = useRouter();
  const id = params?.id as string;
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWorkspace = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getWorkspaceByID<WorkspaceResponse>(id);
      setWorkspace(res.data);
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError('Ошибка загрузки пространства');
      }
      if (
        (e as ApiError)?.statusCode === 401 ||
        (e as ApiError)?.message?.includes('Unauthorized')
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
    fetchWorkspace();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <WorkspaceContext.Provider value={{ workspace, loading, error, refresh: fetchWorkspace }}>
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace должен использоваться внутри WorkspaceProvider');
  return ctx;
};
