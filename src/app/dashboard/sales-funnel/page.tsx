'use client';

import { useState } from 'react';
import data from '@/mocks/checkListData.json';
import {
    checkListColumnDescriptions,
    checkListColumnMap,
} from '@/consts/checkListColumns';
import { getCellColor } from '@/utils/getCellColor';

type RowData = Record<string, string | number>;

export default function ChecklistTable() {
    const [tableData] = useState<RowData[]>(data);
    const [columns] = useState<string[]>(Object.keys(data[0]));
    const [hoveredCol, setHoveredCol] = useState<number | null>(null);

    return (
        <div className="p-4 overflow-x-auto ml-20">
            <h1 className="text-2xl font-semibold mb-4">📋 Чек-лист по товарам</h1>

            <table className="min-w-[1500px] w-full border border-gray-200 text-sm text-left bg-white shadow">
                <thead className="bg-gray-100 text-gray-700 top-0 z-10">
                <tr>
                    {columns.map((col, idx) => (
                        <th
                            key={idx}
                            title={checkListColumnDescriptions[col] || ''}
                            onMouseEnter={() => setHoveredCol(idx)}
                            onMouseLeave={() => setHoveredCol(null)}
                            className={`px-3 py-2 border-b border-gray-200 whitespace-nowrap cursor-help ${
                                hoveredCol === idx ? 'bg-blue-50 text-blue-700' : ''
                            }`}
                        >
                            {checkListColumnMap[col] || col}
                        </th>
                    ))}
                </tr>
                </thead>

                <tbody>
                {tableData.map((row, i) => (
                    <tr key={i} className="hover:bg-gray-50 border-b border-gray-100">
                        {columns.map((col, idx) => (
                            <td
                                key={idx}
                                className={`px-3 py-2 whitespace-nowrap ${
                                    getCellColor(col, row[col])
                                } ${
                                    hoveredCol === idx
                                        ? 'bg-blue-50 text-blue-700'
                                        : ''
                                }`}
                            >
                                {row[col] ?? '-'}
                            </td>
                        ))}
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}
