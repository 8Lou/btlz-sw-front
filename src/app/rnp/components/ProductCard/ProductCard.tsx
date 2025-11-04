import React from 'react';
import {TagList} from "@/shared/ui/tag";
import PlusIcon from "../../../../../public/images/icons/PlusIcon";
import styles from './ProductCard.module.scss';
import Link from 'next/link';
import {routes} from "@/routes/routes";
import {useParams} from "next/navigation";
import BlackTooltip from "@/shared/ui/black-tooltip/BlackTooltip";
import {formatPercent} from "@/utils/format";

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
    const params = useParams();
    const id = params?.id as string;
    return (
        <div className={styles.container}>
            <div className={styles.content}>
                <div className={styles.leftSection}>
                    <div className={styles.productId} >
                        <Link href={routes.SPACE_SALES_FUNNEL(id, productId)} target={"_blank"}>
                            {productId}
                        </Link>
                    </div>

                    <img
                        src={imageSrc+'images/c246x328/1.webp'}
                        alt='Image product'
                        width={157}
                        height={210}
                        className={styles.image}
                    />
                    <div
                        className={styles.warningsButton}
                        onClick={onWarningsToggle}
                    >
                        Опасности ({warningsCount})
                        <PlusIcon/>
                    </div>
                </div>
                <div className={styles.rightSection}>
                    <div className={styles.metricRow}>
                        <div className={styles.metricTitle}>
                            Органика
                            <BlackTooltip tooltipText="Доп. информация" top={-10} left={20}>
                                <span className="infoItem">ⓘ</span>
                            </BlackTooltip>
                        </div>
                        <div>{formatPercent(organicPercent)}</div>
                    </div>
                    <div className={styles.metricRow}>
                        <div className={styles.metricTitle}>
                            РК Поиск
                            <BlackTooltip tooltipText="Доп. информация" top={-10} left={20}>
                                <span className="infoItem">ⓘ</span>
                            </BlackTooltip>
                        </div>
                        <div>{formatPercent(searchAdsPercent)}</div>
                    </div>
                    <div className={styles.metricRow}>
                        <div className={styles.metricTitle}>
                            РК Полки
                            <BlackTooltip tooltipText="Доп. информация" top={-10} left={20}>
                                <span className="infoItem">ⓘ</span>
                            </BlackTooltip>
                        </div>
                        <div>{formatPercent(categoryAdsPercent)}</div>
                    </div>
                    <div className={styles.metricRow}>
                        <div className={styles.metricTitle}>
                            Внешка
                            <BlackTooltip tooltipText="Доп. информация" top={-10} left={20}>
                                <span className="infoItem">ⓘ</span>
                            </BlackTooltip>
                        </div>
                        <div>{formatPercent(externalPercent)}</div>
                    </div>
                    <div className={styles.titleRow}>
                        {title}
                    </div>
                    <div className={styles.titleRow}>
                        {article}
                    </div>
                    <div className={styles.tagsRow}>
                        <TagList tags={tags} maxWidth={100}/>
                    </div>
                </div>
            </div>
        </div>
    );
};
