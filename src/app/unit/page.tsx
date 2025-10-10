import { Suspense } from 'react';
import UnitWithSearchParams from './components/UnitWithSearchParams';

export default function Unit() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <UnitWithSearchParams />
    </Suspense>
  );
}
