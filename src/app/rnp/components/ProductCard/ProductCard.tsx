import React from 'react';
import Image from 'next/image';
import { TagList } from '@/shared/ui/tag';
import PlusIcon from '@/icons/PlusIcon';
import styles from './ProductCard.module.scss';
import Link from 'next/link';
import { routes } from '@/routes/routes';
import { useParams } from 'next/navigation';
import { formatPercent } from '@/utils/format';
import MinusIcon from '@/icons/MinusIcon';
import { InfoTooltip, TruncatedTextWithTooltip } from '@/shared/ui/tooltip';
import { PRODUCT_IMAGE_URL_SUFFIX } from '@/shared/consts/productImage';

interface ProductCardProps {
  productId: string;
  avgPrice: number;
  avgPriceWithSpp: number;
  imageSrc: string;
  warningsCount: number;
  onWarningsToggle: () => void;
  warningsOpen: boolean;
  organicPercent: number | string;
  title: string;
  article: string;
  tags: string[];
}

const TOOLTIP_TITLES = {
  PRICE_WITH_SPP: 'Цена c СПП',
  PRICE_WITHOUT_SPP: 'Цена до СПП'
} as const

export const ProductCard: React.FC<ProductCardProps> = ({
  productId,
  avgPrice,
  avgPriceWithSpp,
  imageSrc,
  warningsCount,
  onWarningsToggle,
  warningsOpen,
  organicPercent,
  title,
  article,
  tags,
}) => {
  const params = useParams();
  const id = params?.id as string;
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.leftSection}>
          <div className={styles.productId}>
            <Link href={routes.CHECKLIST(id)} target={'_blank'} data-cell-value>
              {productId}
            </Link>
          </div>

          {imageSrc ? (
            <Image
              src={`${imageSrc}${PRODUCT_IMAGE_URL_SUFFIX}`}
              alt="Image product"
              width={157}
              height={210}
              className={styles.image}
              unoptimized
            />
          ) : (
            <span className={styles.noImage}>
              Нет фото
            </span>
          )}
          <div className={`${styles.warningsButton} ${warningsOpen ? styles.warningsButtonOpen : ''}`} onClick={onWarningsToggle}>
            Опасности ({warningsCount}){warningsOpen ? <MinusIcon /> : <PlusIcon />}
          </div>
        </div>
        <div className={styles.rightSection}>
          <div className={styles.titleRow}>
            <div className={styles.titleContainer}>
              <div className={styles.metricTitle}>{formatPercent(organicPercent)}</div>
              <div>
                Органика
              </div>
            </div>
          </div>
          <div className={styles.metricRow}>
            <InfoTooltip text={TOOLTIP_TITLES.PRICE_WITHOUT_SPP} position='left' delay={1000}>
              <div className={styles.metricTitle}>
                {avgPrice} р.
              </div>
            </InfoTooltip>
          </div>
          <div className={styles.metricRow}>
            <InfoTooltip text={TOOLTIP_TITLES.PRICE_WITH_SPP} position='left' delay={1000}>
              <div className={styles.metricTitle}>
                {avgPriceWithSpp} р.
              </div>
            </InfoTooltip>
          </div>
          <div className={styles.titleRow}>
            <TruncatedTextWithTooltip text={title} position='right' />
          </div>
          <div className={styles.titleRow}>
            <TruncatedTextWithTooltip text={article} position='right' />
          </div>
          <div className={styles.tagsRow}>
            <TagList tags={tags} maxWidth={100} />
          </div>
        </div>
      </div>
    </div>
  );
};
