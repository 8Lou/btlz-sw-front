'use client';

import React from 'react';
import { Row } from '@tanstack/react-table';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';

export default function AbcAnalysisCell({ row }: { row: Row<MonthlyPlanningRow> }) {
  const value = row.original.abc_category ?? '';
  return (
    <div className="px-2 py-1 text-sm font-normal text-nowrap">
      {value}
    </div>
  );
}
