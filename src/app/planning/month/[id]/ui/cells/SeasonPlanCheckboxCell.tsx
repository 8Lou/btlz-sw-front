'use client';

import React from 'react';
import { Row } from '@tanstack/react-table';
import type { MonthlyPlanningRow } from '../../model/MonthlyPlanningRow';
import PlanningCheckboxCell from './PlanningCheckboxCell';

export default function SeasonPlanCheckboxCell({ row }: { row: Row<MonthlyPlanningRow> }) {
  return <PlanningCheckboxCell row={row} field="from_season_plan" />;
}
