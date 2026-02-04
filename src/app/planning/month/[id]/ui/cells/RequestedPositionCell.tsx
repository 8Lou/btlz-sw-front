'use client';

import React, { useMemo } from 'react';
import { Row } from '@tanstack/react-table';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';

export default function RequestedPositionCell({ row }: { row: Row<MonthlyPlanningRow> }) {
  const value = useMemo(() => {
    const clusters = row.original.clusters ?? row.original.cluster_options;
    const searchPositions = row.original.search_positions;
    const mainCluster = row.original.main_cluster;

    if (!searchPositions?.length || !clusters?.length || mainCluster == null || mainCluster === '') {
      return null;
    }

    const index = clusters.indexOf(mainCluster);
    if (index < 0 || index >= searchPositions.length) {
      return null;
    }

    return searchPositions[index];
  }, [
    row.original.clusters,
    row.original.cluster_options,
    row.original.main_cluster,
    row.original.search_positions,
  ]);

  return (
    <div className="px-2 py-1 text-sm">
      {value != null ? value : ''}
    </div>
  );
}
