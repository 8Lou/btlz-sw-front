'use client';

import ImageXIcon from '@/icons/ImageXIcon';

interface Props {
  imageUrl?: string;
  alt: string;
}

export function ChecklistDateHeaderCell({ imageUrl, alt }: Props) {
  return (
    <div className="relative w-full h-full">
      <div className="absolute -top-14 left-0 w-full h-[calc(100%+3.5rem)] bg-white rounded-tl-lg pinned-left-edge-shadow">
        <div className="relative w-27.5 h-36.5 mt-1.75 ml-1 flex rounded-lg items-center justify-center bg-white overflow-hidden">
          {imageUrl ? (
            <img src={imageUrl} alt={alt} className="object-contain rounded-md" sizes="120px" />
          ) : (
            <ImageXIcon width={50} height={50} />
          )}
        </div>
      </div>
    </div>
  );
}
