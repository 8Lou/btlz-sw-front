'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import Spinner from '@/shared/ui/spinner/Spinner';
import InvalidWorkspaceId from '@/shared/ui/layouts/InvalidWorkspaceId';

interface PlanningPlaceholderPageProps {
  title: string;
}

export default function PlanningPlaceholderPage({ title }: PlanningPlaceholderPageProps) {
  const { isAuth, isLoading } = useAuthRedirect();
  const { id } = useParams();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!isAuth) return null;

  if (!id || isNaN(Number(id))) {
    return <InvalidWorkspaceId title={title} />;
  }

  return (
    <LayoutTablePage>
      <div className="py-page-padding-y px-4 h-full flex flex-col">
        <h1 className="pageHeader">{title}</h1>

        <div className="mt-4">
          <p className="text-gray-600">Раздел в разработке.</p>
        </div>
      </div>
    </LayoutTablePage>
  );
}
