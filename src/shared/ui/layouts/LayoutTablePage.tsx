import { ReactNode } from 'react';

interface LayoutWithSidebarProps {
  children: ReactNode;
}

export default function LayoutTablePage({ children }: LayoutWithSidebarProps) {
  return children;
}
