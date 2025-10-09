'use client';

import React from 'react';

type StickyTableProps = {
    fixedColumns: Array<{ key: string; title: string; width?: number }>; 
    scrollableColumns: Array<{ key: string; title: string; width?: number }>; 
    data: Array<Record<string, React.ReactNode>>;
    height?: number;
};

export default function StickyTable({ fixedColumns, scrollableColumns, data, height = 500 }: StickyTableProps) {
    const totalFixedWidth = fixedColumns.reduce((acc, col) => acc + (col.width ?? 180), 0);

    return (
        <div className="border border-gray-300 rounded-lg overflow-hidden" style={{ width: '100%' }}>
            <div className="w-full overflow-auto" style={{ height }}>
                <table className="text-sm text-left select-none" style={{ width: 'max-content', minWidth: totalFixedWidth + 800 }}>
                    <thead>
                    <tr>
                        {fixedColumns.map((col, idx) => (
                            <th
                                key={col.key}
                                className="bg-white border-b border-gray-200 sticky left-0 z-20"
                                style={{
                                    left: fixedColumns.slice(0, idx).reduce((acc, c) => acc + (c.width ?? 180), 0),
                                    width: col.width ?? 180,
                                }}
                            >
                                <div className="px-4 py-2 font-medium text-[#252F4A] whitespace-nowrap">{col.title}</div>
                            </th>
                        ))}
                        {scrollableColumns.map((col) => (
                            <th
                                key={col.key}
                                className="bg-white border-b border-gray-200"
                                style={{ width: col.width ?? 200 }}
                            >
                                <div className="px-4 py-2 font-medium text-[#252F4A] whitespace-nowrap">{col.title}</div>
                            </th>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {data.map((row, rIdx) => (
                        <tr key={rIdx} className="even:bg-[#F9F9F9]">
                            {fixedColumns.map((col, idx) => (
                                <td
                                    key={col.key}
                                    className="bg-white border-b border-gray-100 sticky left-0 z-10"
                                    style={{
                                        left: fixedColumns.slice(0, idx).reduce((acc, c) => acc + (c.width ?? 180), 0),
                                        width: col.width ?? 180,
                                    }}
                                >
                                    <div className="px-4 py-2 whitespace-nowrap">{row[col.key]}</div>
                                </td>
                            ))}
                            {scrollableColumns.map((col) => (
                                <td key={col.key} className="bg-white border-b border-gray-100" style={{ width: col.width ?? 200 }}>
                                    <div className="px-4 py-2 whitespace-nowrap">{row[col.key]}</div>
                                </td>
                            ))}
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}


