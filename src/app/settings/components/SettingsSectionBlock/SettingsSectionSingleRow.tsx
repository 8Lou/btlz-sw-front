import React from 'react';

interface Props {
  left: React.ReactNode;
  right: React.ReactNode;
}

export default function SettingsSectionSingleRow({ left, right }: Props) {
  return (
    <div className="border-b border-gray-200 py-4 px-8 flex flex-wrap justify-between items-center gap-6 h-18.5">
      <div className="flex gap-6 items-center">{left}</div>
      <div className="flex gap-6 items-center shrink-0">{right}</div>
    </div>
  );
}
