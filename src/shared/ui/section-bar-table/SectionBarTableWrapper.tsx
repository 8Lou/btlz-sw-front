'use client';

import { useState, useCallback } from 'react';
import clsx from 'clsx';
import ChevronRightIcon from '@/public/images/icons/ChevronRight';
import { getSectionBarColumnId } from './SectionBarColumn';
import type { SectionConfig } from './types';

export type { SectionConfig };

export interface SectionBarTableWrapperProps {
  sections: SectionConfig[];
  children: React.ReactNode;
  barWidth?: number;
  className?: string;
  expandedSections?: Record<string, boolean>;
  onExpandedSectionsChange?: (expandedSections: Record<string, boolean>) => void;
}

const DEFAULT_BAR_WIDTH = 32;
const DEFAULT_BAR_COLOR = '#F5F0E8';
const BAR_BORDER_COLOR = 'var(--color-gray-600)';

export function getColumnVisibilityFromExpandedSections(
  sections: SectionConfig[],
  expandedSections: Record<string, boolean>,
  currentVisibility: Record<string, boolean> = {},
): Record<string, boolean> {
  const next = { ...currentVisibility };

  sections.forEach((sec) => {
    const isExpanded = expandedSections[sec.id] ?? true;

    next[getSectionBarColumnId(sec.id)] = true;

    if (sec.columnIds) {
      sec.columnIds.forEach((colId) => {
        next[colId] = currentVisibility[colId] === false ? false : isExpanded;
      });
    }
  });

  return next;
}

export default function SectionBarTableWrapper({
  sections,
  children,
  barWidth = DEFAULT_BAR_WIDTH,
  className,
  expandedSections: controlledExpandedSections,
  onExpandedSectionsChange,
}: SectionBarTableWrapperProps) {
  const [internalExpanded, setInternalExpanded] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};

    sections.forEach((s) => {
      initial[s.id] = s.defaultExpanded ?? true;
    });

    return initial;
  });

  const expandedSections = controlledExpandedSections ?? internalExpanded;

  const toggleSection = useCallback(
    (id: string) => {
      const next = { ...expandedSections, [id]: !expandedSections[id] };

      if (controlledExpandedSections === undefined) {
        setInternalExpanded(next);
      }

      onExpandedSectionsChange?.(next);
    },
    [expandedSections, controlledExpandedSections, onExpandedSectionsChange],
  );

  if (sections.length === 0) {
    return <div className={clsx('flex flex-1 min-h-0', className)}>{children}</div>;
  }

  return (
    <div className={clsx('flex flex-1 min-h-0 overflow-hidden', className)}>
      {sections.map((section) => {
        const isExpanded = expandedSections[section.id] ?? true;
        const barColor = section.barColor ?? DEFAULT_BAR_COLOR;
        const fontColor = section.fontColor ?? 'var(--color-gray-700)';
        const sectionLabel =
          section.counter === undefined ? section.label : `${section.label} (${section.counter})`;

        return (
          <div
            key={section.id}
            className="flex flex-col shrink-0 border-t border-b border-r relative"
            style={{
              width: barWidth,
              backgroundColor: barColor,
              color: fontColor,
              borderColor: BAR_BORDER_COLOR,
            }}
          >
            <button
              type="button"
              onClick={() => toggleSection(section.id)}
              className="flex items-center justify-center w-full py-1.5 border-b hover:opacity-80 transition-opacity"
              style={{ borderColor: BAR_BORDER_COLOR }}
              aria-label={isExpanded ? `Свернуть ${sectionLabel}` : `Развернуть ${sectionLabel}`}
            >
              <ChevronRightIcon
                width={14}
                height={14}
                onClick={() => toggleSection(section.id)}
                className={clsx('transition-transform', isExpanded && 'rotate-180')}
              />
            </button>
            <div className="flex-1 flex items-center justify-center min-h-0 px-0 py-3">
              <span
                className="uppercase text-[11px] font-semibold tracking-wide whitespace-nowrap inline-block text-center"
                style={{
                  color: fontColor,
                  writingMode: 'vertical-rl',
                  transform: 'rotate(180deg)',
                }}
              >
                {sectionLabel}
              </span>
            </div>
          </div>
        );
      })}

      <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">{children}</div>
    </div>
  );
}
