'use client';

import React from 'react';
import PlusIcon from '@/icons/PlusIcon';

interface CreateGroupButtonProps {
  onClick: (e: React.MouseEvent) => void;
}

const CreateGroupButton = ({ onClick }: CreateGroupButtonProps) => {
  return (
    <button
      type="button"
      className="cursor-pointer overflow-hidden rounded-md border border-gray-300 px-3 py-[11px] flex gap-[5px] justify-center items-center relative w-[193px] h-8 bg-white hover:bg-gray-50 transition-colors"
      onMouseDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick(e);
      }}
    >
      <PlusIcon color="var(--color-gray-500)" />
      <small className="text-sm leading-4 text-gray-800">
        <span className="text-gray-800 text-sm font-medium">Создать группу</span>
      </small>
    </button>
  );
};

export default CreateGroupButton;
