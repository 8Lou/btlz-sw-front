'use client';

import type { ColumnDef, RowData } from '@tanstack/react-table';
import clsx from 'clsx';
import type { SectionConfig } from './types';
import { ChevronRightIcon } from 'lucide-react';
import { DEFAULT_TABLE_HEADER_HEIGHT_PX } from '@/shared/ui/table/config';

const BAR_BORDER_COLOR = 'var(--color-gray-600)';
const RIGHT_BAR_BORDER_COLOR = 'var(--color-gray-300)';
const DEFAULT_BAR_WIDTH = 32;
const HEADER_BAR_HEIGHT = 90;
/** Подгонка к визуальному низу sticky thead: бордеры th/td и субпиксель (~1–2px) */
const SECTION_BAR_STICKY_TOP_ALIGN_PX = 2;

export function getSectionBarColumnId(sectionId: string): string {
  return `section_${sectionId}`;
}

export interface SectionBarColumnState {
  isExpanded: boolean;
  onToggle: () => void;
}

export type CreateSectionBarColumnOptions = {
  stickyBodyLabelTopPx?: number;
};

// TODO: переделать на объект аргументов
export function createSectionBarColumnDef<TRow extends RowData>(
  section: SectionConfig,
  state: SectionBarColumnState,
  barWidth: number = DEFAULT_BAR_WIDTH,
  options?: CreateSectionBarColumnOptions,
): ColumnDef<TRow> {
  const sectionLabel =
    section.counter === undefined ? section.label : `${section.label} (${section.counter})`;
  const barColor = section.barColor ?? '#F5F0E8';
  const fontColor = section.fontColor ?? 'var(--color-gray-900)';
  const gapLeft = section.barMarginLeft ?? 0;
  const totalWidth = barWidth + gapLeft;
  const headerBarHeight = section.barHeaderHeight ?? HEADER_BAR_HEIGHT;
  const labelStickyTopPx =
    options?.stickyBodyLabelTopPx ?? section.stickyBodyLabelTopPx ?? DEFAULT_TABLE_HEADER_HEIGHT_PX;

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
        aria-label={state.isExpanded ? `Свернуть ${sectionLabel}` : `Развернуть ${sectionLabel}`}
      >
        <ChevronRightIcon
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
      tdClassName: '!min-w-0 !items-start !justify-center',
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
        overflow: 'visible',
      }),
    },
    header: () => getHeaderData(),
    cell: () => (
      <div
        className="w-full h-full flex items-start justify-center overflow-visible"
        style={{ width: totalWidth, minWidth: totalWidth, maxWidth: totalWidth }}
      >
        <div
          className="relative w-full h-full shrink-0 flex items-start justify-center overflow-visible"
          style={{
            width: barWidth,
            marginLeft: gapLeft,
            backgroundColor: barColor,
            borderLeft: `1px solid ${BAR_BORDER_COLOR}`,
            borderRight: `1px solid ${RIGHT_BAR_BORDER_COLOR}`,
          }}
        >
          <div
            className="sticky z-10 flex items-start justify-center self-start pt-0 pb-1"
            style={{
              top: labelStickyTopPx + SECTION_BAR_STICKY_TOP_ALIGN_PX,
              isolation: 'isolate',
              backfaceVisibility: 'hidden',
            }}
          >
            <span
              className="uppercase text-sm font-medium tracking-wide text-center whitespace-nowrap mt-1"
              style={{
                writingMode: 'vertical-rl',
                transform: 'rotate(180deg)',
                backgroundColor: barColor,
                color: fontColor,
              }}
            >
              {sectionLabel}
            </span>
          </div>
        </div>
      </div>
    ),
  };
}
