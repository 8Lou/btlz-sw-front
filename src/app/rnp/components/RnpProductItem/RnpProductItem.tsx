import React from 'react';
import { ProductMetricsTable, RnpFiltersData } from '@/app/rnp/components';
import { CheckboxStates } from '@/app/rnp/types';
import { buildProductData } from '../PeriodMetricsTable/transform';
import { ProductApiData } from '@/app/rnp/types';
import styles from './RnpProductItem.module.scss';
import { ProductData } from '../../[id]/page';

interface RnpProductItemProps {
  product: ProductData;
  index: number;
  productWithMetrics: {
    product: ProductData;
    productMetrics: ReturnType<typeof buildProductData>;
  } | null;
  productApiData: ProductApiData | undefined;
  actionLog: Array<{ date: string; actionLog: string[] }> | undefined;
  checkboxStates: CheckboxStates;
  warningsOpen: boolean;
  onWarningsToggle: () => void;
  onProductRef: (el: HTMLDivElement | null) => void;
  currentFiltersData?: RnpFiltersData | null;
  onTagsChange?: () => void;
}

export const RnpProductItem: React.FC<RnpProductItemProps> = ({
  index,
  productWithMetrics,
  productApiData,
  actionLog,
  checkboxStates,
  warningsOpen,
  onWarningsToggle,
  onProductRef,
  currentFiltersData,
  onTagsChange,
}) => {
  if (!productWithMetrics) return null;

  return (
    <div className={styles.productContainer} data-product-index={index} ref={onProductRef}>
      <ProductMetricsTable
        checkboxStates={checkboxStates}
        warningsOpen={warningsOpen}
        onWarningsToggle={onWarningsToggle}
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
        weekSummaryData={productWithMetrics.productMetrics.weekSummaryData}
        chartDates={productWithMetrics.productMetrics.dates30}
        productData={productWithMetrics.product}
        warnings={productApiData?.warnings}
        tasks={productApiData?.actionPlan}
        nmId={productApiData?.nmId}
        actionLog={actionLog}
        currentFiltersData={currentFiltersData}
        onTagsChange={onTagsChange}
      />
    </div>
  );
};
