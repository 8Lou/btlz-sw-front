import React from 'react';
import Skeleton from 'react-loading-skeleton';

interface Props {
  elements: number;
}

export default function ExpenseAccountingSkeleton({ elements }: Props) {
  // These sizes match ExpenseAccountingTable height. If styles /changed, should be updated here either
  const height = elements * 44 + 149;

  return (
    <div
      data-testid="expense-accounting-skeleton"
      className="flex"
      style={{ height: `${height}px` }}
    >
      <div className="bg-gray-100 w-59 min-w-59 p-3.5"></div>
      <div className="bg-white flex-1 flex gap-3.5 p-3.5 overflow-hidden">
        <Skeleton className="h-full min-w-11 bg-gray-100 rounded-2xl" />
        <Skeleton className="h-full min-w-94.5 bg-gray-100 rounded-2xl" />
        <Skeleton className="h-full min-w-94.5 bg-gray-100 rounded-2xl" />
        <Skeleton className="h-full min-w-94.5 bg-gray-100 rounded-2xl" />
        <Skeleton className="h-full min-w-94.5 bg-gray-100 rounded-2xl" />
        <Skeleton className="h-full min-w-94.5 bg-gray-100 rounded-2xl" />
        <Skeleton className="h-full min-w-94.5 bg-gray-100 rounded-2xl" />
      </div>
    </div>
  );
}
