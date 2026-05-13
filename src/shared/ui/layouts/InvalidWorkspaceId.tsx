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
      <LayoutTablePage.Header>{title}</LayoutTablePage.Header>
      <LayoutTablePage.Content>
        <p className="text-red-500">{message ?? INVALID_WORKSPACE_ID_MESSAGE}</p>
      </LayoutTablePage.Content>
    </LayoutTablePage>
  );
}
