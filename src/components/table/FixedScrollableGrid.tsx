'use client';

import React, { useMemo, useRef, UIEvent } from 'react';

type Column = { key: string; title: string; width?: number };

type FixedScrollableGridProps = {
    leftWidth?: number;
    height?: number;
    rowHeight?: number;
    fixedHeaderTitle?: string;
    fixedItems: Array<React.ReactNode>;
    columns: Column[];
    rows: Array<Record<string, React.ReactNode>>;
};

export default function FixedScrollableGrid({
    leftWidth = 300,
    height = 500,
    rowHeight = 48,
    fixedHeaderTitle = 'Товар',
    fixedItems,
    columns,
    rows,
}: FixedScrollableGridProps) {
    const leftRef = useRef<HTMLDivElement | null>(null);
    const rightRef = useRef<HTMLDivElement | null>(null);

    const totalScrollableWidth = useMemo(
        () => columns.reduce((acc, c) => acc + (c.width ?? 200), 0),
        [columns]
    );

    const onRightScroll = (e: UIEvent<HTMLDivElement>) => {
        if (leftRef.current) leftRef.current.scrollTop = (e.target as HTMLDivElement).scrollTop;
    };

    return (
        <div className="border border-gray-300 rounded-lg overflow-hidden" style={{ width: `calc(100% - ${leftWidth}px)` }}>
            <div className="flex" style={{ height }}>
                <div
                    ref={leftRef}
                    className="flex-shrink-0 overflow-y-auto overflow-x-hidden border-r border-gray-200"
                    style={{ width: leftWidth }}
                >
                    <div className="sticky top-0 z-20 bg-white border-b border-gray-200">
                        <div className="px-4 py-3 font-medium text-[#252F4A] whitespace-nowrap">{fixedHeaderTitle}</div>
                    </div>
                    <div>
                        {fixedItems.map((item, idx) => (
                            <div key={idx} className="px-4 flex items-center" style={{ height: rowHeight }}>
                                {item}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex-1 min-w-0">
                    <div
                        ref={rightRef}
                        className="w-full h-full overflow-auto"
                        onScroll={onRightScroll}
                    >
                        <div style={{ width: totalScrollableWidth }}>
                            <div className="sticky top-0 z-10 bg-white border-b border-gray-200 flex">
                                {columns.map((col) => (
                                    <div
                                        key={col.key}
                                        className="px-4 py-3 font-medium text-[#252F4A] whitespace-nowrap border-r border-gray-100"
                                        style={{ width: col.width ?? 200 }}
                                    >
                                        {col.title}
                                    </div>
                                ))}
                            </div>
                            <div>
                                {rows.map((row, rIdx) => (
                                    <div key={rIdx} className="flex border-b border-gray-100">
                                        {columns.map((col) => (
                                            <div
                                                key={col.key}
                                                className="px-4 flex items-center whitespace-nowrap border-r border-gray-50"
                                                style={{ width: col.width ?? 200, height: rowHeight }}
                                            >
                                                {row[col.key]}
                                            </div>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}


