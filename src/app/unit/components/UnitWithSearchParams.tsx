'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import UnitMain from './UnitMain';

function UnitContent() {
  const searchParams = useSearchParams();
  return <UnitMain searchParams={searchParams} />;
}

export default function UnitWithSearchParams() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <UnitContent />
    </Suspense>
  );
}
