import React from 'react';

interface Props {
  title: string;
  children: React.ReactNode;
  actions: React.ReactNode;
}

export default function SettingsSectionBlock({ title, children, actions }: Props) {
  return (
    <div className="border-b border-gray-200 py-4 px-8 flex flex-col gap-6">
      <h2 className="m-0 text-base font-medium leading-[1.2] text-gray-900">{title}</h2>
      <div>{children}</div>
      <div className="flex gap-6">{actions}</div>
    </div>
  );
}
