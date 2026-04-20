'use client';

import type { ColumnDef, RowData } from '@tanstack/react-table';
import clsx from 'clsx';
import type { SectionConfig } from './types';
import { ChevronLeftIcon } from 'lucide-react';

const BAR_BORDER_COLOR = 'var(--color-gray-600)';
const RIGHT_BAR_BORDER_COLOR = 'var(--color-gray-300)';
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
  const fontColor = section.fontColor ?? 'var(--color-gray-900)';
  const gapLeft = section.barMarginLeft ?? 0;
  const totalWidth = barWidth + gapLeft;
  const headerBarHeight = section.barHeaderHeight ?? HEADER_BAR_HEIGHT;

  const getHeaderData = () => (
    <div
      className="relative shrink-0 overflow-hidden"
      style={{
        width: totalWidth,
        minWidth: totalWidth,
        maxWidth: totalWidth,
        height: '100%',
        minHeight: headerBarHeight,
      }}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          state.onToggle();
        }}
        className="flex items-center justify-center h-full overflow-hidden cursor-pointer hover:opacity-95 transition-opacity"
        style={{
          width: barWidth,
          marginLeft: gapLeft,
          backgroundColor: barColor,
          color: fontColor,
          borderLeft: `1px solid ${BAR_BORDER_COLOR}`,
          borderRight: `1px solid ${RIGHT_BAR_BORDER_COLOR}`,
        }}
        aria-label={state.isExpanded ? `Свернуть ${section.label}` : `Развернуть ${section.label}`}
      >
        <ChevronLeftIcon
          width={14}
          height={14}
          color={fontColor}
          className={clsx('transition-transform', state.isExpanded && 'rotate-180')}
        />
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
      isSectionBar: true,
      thClassName: '!p-0 !border-0 !border-b-0 !align-top !min-w-0 !overflow-hidden !shadow-none',
      tdClassName: '!min-w-0',
      disableCellSelection: true,
      thStyles: () => ({
        width: totalWidth,
        minWidth: totalWidth,
        maxWidth: totalWidth,
        padding: 0,
        verticalAlign: 'top',
        borderLeft: `1px solid ${BAR_BORDER_COLOR}`,
        borderBottom: 'none',
        backgroundColor: 'transparent',
        height: '100%',
        minHeight: headerBarHeight,
        overflow: 'hidden',
      }),
      tdStyles: () => ({
        width: totalWidth,
        minWidth: totalWidth,
        maxWidth: totalWidth,
        height: '100%',
        padding: 0,
        backgroundColor: gapLeft === 0 ? barColor : 'transparent',
        borderBottom: 'none',
        borderLeft: 'none',
        overflow: 'hidden',
      }),
    },
    header: () => getHeaderData(),
    cell: () => (
      <div
        className="w-full h-full flex items-start justify-center overflow-hidden"
        style={{ width: totalWidth, minWidth: totalWidth, maxWidth: totalWidth }}
      >
        <div
          className="relative w-full h-full shrink-0 flex items-start justify-center overflow-hidden"
          style={{
            width: barWidth,
            marginLeft: gapLeft,
            backgroundColor: barColor,
            borderLeft: `1px solid ${BAR_BORDER_COLOR}`,
            borderRight: `1px solid ${RIGHT_BAR_BORDER_COLOR}`,
          }}
        >
          <span
            className="uppercase text-sm font-medium tracking-wide text-center whitespace-nowrap"
            style={{
              writingMode: 'vertical-rl',
              transform: 'rotate(180deg)',
              backgroundColor: barColor,
              color: fontColor,
            }}
          >
            {section.label}
          </span>
        </div>
      </div>
    ),
  };
}
