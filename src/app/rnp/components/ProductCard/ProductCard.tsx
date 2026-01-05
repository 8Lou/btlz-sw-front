import React from 'react';
import Image from 'next/image';
import { TagList } from '@/shared/ui/tag';
import PlusIcon from '../../../../../public/images/icons/PlusIcon';
import styles from './ProductCard.module.scss';
import Link from 'next/link';
import { routes } from '@/routes/routes';
import { useParams } from 'next/navigation';
import { formatPercent } from '@/utils/format';
import MinusIcon from '../../../../../public/images/icons/MinusIcon';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';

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
            <Link href={routes.CHECKLIST(id)} target={'_blank'}>
              {productId}
            </Link>
          </div>

          {imageSrc ? (
            <Image
              src={`${imageSrc}images/c246x328/1.webp`}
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
            <InfoTooltip text='Цена до СПП' position='left'>
              <div className={styles.metricTitle}>
                {avgPrice} р.
              </div>
            </InfoTooltip>
          </div>
          <div className={styles.metricRow}>
            <div className={styles.metricTitle}>
              {avgPriceWithSpp} р.
            </div>
          </div>
          <div className={styles.titleRow}><span>{title}</span></div>
          <div className={styles.titleRow}><span>{article}</span></div>
          <div className={styles.tagsRow}>
            <TagList tags={tags} maxWidth={100} />
          </div>
        </div>
      </div>
    </div>
  );
};
