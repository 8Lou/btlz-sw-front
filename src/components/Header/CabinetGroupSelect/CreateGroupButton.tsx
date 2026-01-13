'use client';

import React from 'react';
import PlusIcon from '@/public/images/icons/PlusIcon';

interface CreateGroupButtonProps {
  onClick: (e: React.MouseEvent) => void;
}

const CreateGroupButton = ({ onClick }: CreateGroupButtonProps) => {
  return (
    <button
      type="button"
      className="cursor-pointer overflow-hidden rounded-md border border-[#dbdfe9] px-3 py-[11px] flex gap-[5px] justify-center items-center relative w-[193px] h-8 bg-white hover:bg-gray-50 transition-colors"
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
      <PlusIcon color="#99A1B7" />
      <small className="text-sm leading-4 text-[#252f4a]">
        <span className="text-[#252f4a] text-sm font-medium">Создать группу</span>
      </small>
    </button>
  );
};

export default CreateGroupButton;
