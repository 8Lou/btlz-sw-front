import ImageXIcon from '@/icons/ImageXIcon';
import Image from 'next/image';
import { PRODUCT_IMAGE_URL_SUFFIX } from '@/shared/consts/productImage';

interface SkuItemImageProps {
  imageUrl?: string;
  title: string;
}

export const SkuItemImage = ({ imageUrl, title }: SkuItemImageProps) => {
  if (imageUrl) {
    return (
      <Image
        src={imageUrl + PRODUCT_IMAGE_URL_SUFFIX}
        alt={title}
        width={30}
        height={40}
        unoptimized
        className="w-7.5 h-10 object-cover rounded"
      />
    );
  }

  return (
    <div className="w-7.5 h-10 flex items-center justify-center bg-gray-200 border border-gray-65 rounded">
      <ImageXIcon />
    </div>
  );
};
