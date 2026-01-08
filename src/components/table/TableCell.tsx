import React, { forwardRef, ComponentPropsWithoutRef } from 'react';

type Props = ComponentPropsWithoutRef<'div'> & {
  children: React.ReactNode;
  className?: string;
};

const TableCell = forwardRef<HTMLDivElement, Props>(
  ({ children, className = '', ...props }, ref) => {
    return (
      <div ref={ref} className={`w-full h-full inline-block ${className}`} {...props}>
        {children}
      </div>
    );
  },
);

TableCell.displayName = 'TableCell';

export default TableCell;
