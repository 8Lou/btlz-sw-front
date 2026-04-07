'use client';

import Image from 'next/image';
import ImageXIcon from '@/icons/ImageXIcon';

interface Props {
  imageUrl?: string;
  alt: string;
}

export function ChecklistDateHeaderCell({ imageUrl, alt }: Props) {
  return (
    <div className="relative w-full h-full">
      <div className="absolute -top-14 left-0 w-full h-[calc(100%+3.5rem)] bg-white rounded-tl-lg pinned-left-edge-shadow">
        <div className="relative w-26.25 h-34.75 mt-2.5 ml-1.5 flex rounded-lg items-center justify-center px-1.5 py-2.5 bg-white overflow-hidden">
          {imageUrl ? (
            <Image src={imageUrl} alt={alt} fill className="object-contain" sizes="120px" />
          ) : (
            <ImageXIcon width={50} height={50} />
          )}
        </div>
      </div>
    </div>
  );
}
