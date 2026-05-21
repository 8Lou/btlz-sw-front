'use client';

interface Props {
  title: string;
}

export const ModulesPickerComingSoonRow = ({ title }: Props) => (
  <li className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 opacity-60">
    <p className="text-sm font-medium text-gray-700">{title}</p>
    <span className="text-2xs font-medium text-gray-500">Скоро</span>
  </li>
);
