import { ReactNode } from 'react';
import clsx from 'clsx';

interface LayoutTablePageProps {
  children: ReactNode;
  className?: string;
}

const LayoutTablePage = ({ children, className }: LayoutTablePageProps) => (
    <div className={clsx('h-full flex flex-col px-4 pb-4.5 py-page-padding-y', className)}>
      {children}
    </div>
  )

interface HeaderProps {
  children: ReactNode;
  className?: string;
}

const Header = ({ children, className }: HeaderProps) => (
    <div className="h-17.5 flex items-center">
      <h1
        className={clsx(
          'h-6.5 font-inter font-semibold text-xl leading-[130%] text-primary-600',
          className,
        )}
      >
        {children}
      </h1>
    </div>
  )

interface ContentProps {
  children: ReactNode;
  className?: string;
}

const Content = ({ children, className }: ContentProps) => (
    <div className={clsx('flex-1 min-h-0 flex flex-col', className)}>
      <div className="relative h-full min-h-0 flex flex-col overflow-hidden border border-gray-600 rounded-[10px]">
        {children}
      </div>
    </div>
  )

LayoutTablePage.Header = Header;
LayoutTablePage.Content = Content;

export default LayoutTablePage;
