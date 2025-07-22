"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getWorkspaceByID } from '@/api/api';
import { useParams } from 'next/navigation';

interface WbCabinet {
  sid: string;
  name: string;
  tradeMark: string;
  status: string;
  token: string;
}

interface Workspace {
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

interface WorkspaceContextType {
  workspace: Workspace | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export const WorkspaceProvider = ({ children }: { children: ReactNode }) => {
  const params = useParams();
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