import React from 'react';
import { ProductMetricsTable, RnpFiltersData } from '@/app/rnp/components';
import { CheckboxStates } from '@/app/rnp/types';
import { buildProductData } from '../PeriodMetricsTable/transform';
import { ProductApiData } from '@/app/rnp/types';
import styles from './RnpProductItem.module.scss';

interface ProductData {
  id: string;
  productId: string;
  imageSrc: string;
  avgPrice: number;
  avgPriceWithSpp: number;
  warningsCount: number;
  organicPercent: number;
  searchAdsPercent: number;
  categoryAdsPercent: number;
  externalPercent: number;
  title: string;
  article: string;
  tags: string[];
}

interface RnpProductItemProps {
  product: ProductData;
  index: number;
  productWithMetrics: {
    product: ProductData;
    productMetrics: ReturnType<typeof buildProductData>;
    productData: {
      productId: string;
      imageSrc: string;
      avgPrice: number;
      avgPriceWithSpp: number;
      warningsCount: number;
      organicPercent: number;
      searchAdsPercent: number;
      categoryAdsPercent: number;
      externalPercent: number;
      title: string;
      article: string;
      tags: string[];
    };
  } | null;
  productApiData: ProductApiData | undefined;
  actionLog: Array<{ date: string; actionLog: string[] }> | undefined;
  checkboxStates: CheckboxStates;
  warningsOpen: boolean;
  onWarningsToggle: () => void;
  scrollRefIndex: number;
  onScrollRef: (el: HTMLDivElement | null) => void;
  onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
  onProductRef: (el: HTMLDivElement | null) => void;
  currentFiltersData?: RnpFiltersData | null;
}

export const RnpProductItem: React.FC<RnpProductItemProps> = ({
  index,
  productWithMetrics,
  productApiData,
  actionLog,
  checkboxStates,
  warningsOpen,
  onWarningsToggle,
  onScrollRef,
  onScroll,
  onProductRef,
  currentFiltersData,
}) => {
  if (!productWithMetrics) return null;

  return (
    <div
      className={styles.productContainer}
      data-product-index={index}
      ref={onProductRef}
    >
      <ProductMetricsTable
        checkboxStates={checkboxStates}
        warningsOpen={warningsOpen}
        onWarningsToggle={onWarningsToggle}
        scrollRef={onScrollRef}
        onScroll={onScroll}
        clicksData={productWithMetrics.productMetrics.chartsData}
        dayPlanData={productWithMetrics.productMetrics.dayPlanData}
        monthPlanData={productWithMetrics.productMetrics.monthPlanData}
        monthlyForecastData={productWithMetrics.productMetrics.monthlyForecastData}
        factMonthData={productWithMetrics.productMetrics.factMonthData}
        chartFor30days={productWithMetrics.productMetrics.charts30}
        week1Data={productWithMetrics.productMetrics.week1Data}
        week2Data={productWithMetrics.productMetrics.week2Data}
        week3Data={productWithMetrics.productMetrics.week3Data}
        dynamicsData={productWithMetrics.productMetrics.dynamicsData}
        datesData={productWithMetrics.productMetrics.datesData}
        chartDates={productWithMetrics.productMetrics.dates30}
        productData={productWithMetrics.productData}
        warnings={productApiData?.warnings}
        tasks={productApiData?.actionPlan}
        actionLog={actionLog}
        currentFiltersData={currentFiltersData}
      />
    </div>
  );
};

