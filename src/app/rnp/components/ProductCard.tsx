import React from 'react';
import Image from "next/image";
import {TagList} from "@/shared/ui/tag";
import PlusIcon from "../../../../public/images/icons/PlusIcon";

interface ProductCardProps {
    productId: string;
    imageSrc: string;
    warningsCount: number;
    onWarningsToggle: () => void;
    organicPercent: string;
    searchAdsPercent: string;
    categoryAdsPercent: string;
    externalPercent: string;
    title: string;
    article: string;
    tags: string[];
}

export const ProductCard: React.FC<ProductCardProps> = ({
    productId,
    imageSrc,
    warningsCount,
    onWarningsToggle,
    organicPercent,
    searchAdsPercent,
    categoryAdsPercent,
    externalPercent,
    title,
    article,
    tags
}) => {
    return (
        <div className="mr-3 w-[310px] h-[300px] bg-[#F9F9F9] border-r border-[#78829D]">
            <div className="flex">
                <div className="w-[157px] border-r border-[#C4CADA]">
                    <div className="pl-[16px] py-[18] h-[60px] text-lg font-semibold border-b border-[#C4CADA]">
                        {productId}
                    </div>
                    <Image
                        src={imageSrc}
                        alt='mock-item-photo'
                        width={157}
                        height={210}
                    />
                    <div
                        className="cursor-pointer px-4 py-2 text-xs text-[#762ADA] flex justify-between"
                        onClick={onWarningsToggle}
                    >
                        Опасности ({warningsCount})
                        <PlusIcon/>
                    </div>
                </div>
                <div className="w-[153px] font-medium text-xs">
                    <div className="flex justify-between h-[30px] px-4 py-2 border-b border-[#C4CADA]">
                        <div>Органика</div>
                        <div>{organicPercent}</div>
                    </div>
                    <div className="flex justify-between h-[30px] px-4 py-2 border-b border-[#C4CADA]">
                        <div>РК Поиск</div>
                        <div>{searchAdsPercent}</div>
                    </div>
                    <div className="flex justify-between h-[30px] px-4 py-2 border-b border-[#C4CADA]">
                        <div>РК Полки</div>
                        <div>{categoryAdsPercent}</div>
                    </div>
                    <div className="flex justify-between h-[30px] px-4 py-2 border-b border-[#C4CADA]">
                        <div>Внешка</div>
                        <div>{externalPercent}</div>
                    </div>
                    <div className="flex justify-between h-[60px] px-4 py-2 border-b border-[#C4CADA]">
                        {title}
                    </div>
                    <div className="flex justify-between h-[60px] px-4 py-2 border-b border-[#C4CADA]">
                        {article}
                    </div>
                    <div className="flex justify-between h-[60px] px-4 py-2">
                        <TagList tags={tags} maxWidth={100}/>
                    </div>
                </div>
            </div>
        </div>
    );
};

