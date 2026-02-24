'use client';

import type { ColumnDef, RowData } from '@tanstack/react-table';
import clsx from 'clsx';
import type { SectionConfig } from './types';
import { ChevronLeftIcon } from 'lucide-react';

const BAR_BORDER_COLOR = '#78829D';
const DEFAULT_BAR_WIDTH = 32;
const HEADER_BAR_HEIGHT = 90;

export function getSectionBarColumnId(sectionId: string): string {
  return `section_${sectionId}`;
}

export interface SectionBarColumnState {
  isExpanded: boolean;
  onToggle: () => void;
}

export function createSectionBarColumnDef<TRow extends RowData>(
  section: SectionConfig,
  state: SectionBarColumnState,
  barWidth: number = DEFAULT_BAR_WIDTH,
): ColumnDef<TRow> {
  const barColor = section.barColor ?? '#F5F0E8';
  const gapLeft = section.barMarginLeft ?? 0;
  const totalWidth = barWidth + gapLeft;

  const getHeaderData = () => (
    <div
      className="relative shrink-0 overflow-visible"
      style={{
        width: totalWidth,
        minWidth: totalWidth,
        height: HEADER_BAR_HEIGHT,
        maxHeight: HEADER_BAR_HEIGHT,
      }}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          state.onToggle();
        }}
        className="flex flex-col h-full overflow-visible cursor-pointer hover:opacity-95 transition-opacity"
        style={{
          width: barWidth,
          marginLeft: gapLeft,
          backgroundColor: barColor,
          borderLeft: `1px solid ${BAR_BORDER_COLOR}`,
          borderRight: `1px solid ${BAR_BORDER_COLOR}`,
        }}
        aria-label={state.isExpanded ? `Свернуть ${section.label}` : `Развернуть ${section.label}`}
      >
        <div className="flex items-center justify-center w-full py-1.5 shrink-0 mt-[10px]">
          <ChevronLeftIcon
            width={14}
            height={14}
            color="black"
            className={clsx('transition-transform', state.isExpanded && 'rotate-180')}
          />
        </div>
        <div
          className="absolute bottom-0 flex items-start justify-center px-0 pt-[10px] pb-2 overflow-visible pointer-events-none"
          style={{
            top: 36,
            left: gapLeft,
            width: barWidth,
          }}
        >
          <span
            className="uppercase text-[11px] font-semibold tracking-wide whitespace-nowrap inline-block text-center overflow-visible"
            style={{
              writingMode: 'vertical-rl',
              transform: 'rotate(180deg)',
            }}
          >
            {section.label}
          </span>
        </div>
      </button>
    </div>
  );

  return {
    id: getSectionBarColumnId(section.id),
    size: totalWidth,
    minSize: totalWidth,
    maxSize: totalWidth,
    enableSorting: false,
    meta: {
      thClassName: '!p-0 !border-0 !align-top',
      tdClassName: '',
      disableCellSelection: true,
      thStyles: () => ({
        width: totalWidth,
        minWidth: totalWidth,
        maxWidth: totalWidth,
        padding: 0,
        verticalAlign: 'top',
        borderLeft: `1px solid ${BAR_BORDER_COLOR}`,
        borderBottom: `1px solid ${BAR_BORDER_COLOR}`,
        backgroundColor: 'transparent',
        height: HEADER_BAR_HEIGHT,
        maxHeight: HEADER_BAR_HEIGHT,
        overflow: 'visible',
      }),
      tdStyles: () => ({
        width: totalWidth,
        minWidth: totalWidth,
        maxWidth: totalWidth,
        padding: 0,
        backgroundColor: 'transparent',
        borderBottom: 'none',
        borderLeft: 'none',
      }),
    },
    header: () => getHeaderData(),
    cell: () => (
      <div className="w-full h-full flex" style={{ width: totalWidth, minWidth: totalWidth }}>
        <div
          className="w-full h-full shrink-0"
          style={{
            width: barWidth,
            marginLeft: gapLeft,
            backgroundColor: barColor,
            borderLeft: `1px solid ${BAR_BORDER_COLOR}`,
            borderRight: `1px solid ${BAR_BORDER_COLOR}`,
          }}
        />
      </div>
    ),
  };
}
