'use client';

import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';

export const INVALID_WORKSPACE_ID_MESSAGE = 'Неверный ID рабочего пространства';

interface InvalidWorkspaceIdProps {
  title: string;
  message?: string;
}

export default function InvalidWorkspaceId({ title, message }: InvalidWorkspaceIdProps) {
  return (
    <LayoutTablePage>
      <div className="py-page-padding-y px-4">
        <h1 className="pageHeader">{title}</h1>
        <p className="text-red-500">{message ?? INVALID_WORKSPACE_ID_MESSAGE}</p>
      </div>
    </LayoutTablePage>
  );
}

