import { ReactNode } from "react";

interface LayoutWithSidebarProps {
  children: ReactNode;
}

export default function LayoutTablePage({ children }: LayoutWithSidebarProps) {
  return (
    <div className="relative h-full">
      <div className="mt-24">
        {children}
      </div>
    </div>
  );
} 