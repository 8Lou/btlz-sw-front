// Конфигурация полей, которые нужно форматировать как рубли
// Округляет до целых чисел и добавляет " р."

export const RUBLE_FIELDS = [
    // Unit поля
    'sebesRub',
    'markirovkaRub',
    'taxTotalRub',
    'additionalCosts',
    'priemkaRub',
    'hranenieRub',
    'priemkaBaseL',
    'deliveryMpWithBuyoutRub',
    'perDayStorageFeeCalc',
    'perDayStorageFeeReport',
    'acquiringRub',
    'avgPrice',
    'avgPriceWithSpp',
    'cardPrice',
    'orderPrice',
    'discountedPrice',
    'discountedPriceWithSpp',
    'expenses',
    'profitWithAdv',
    'naRsDoDrr',
    'orderPromoPrice',
    'costPerBuyout',
    'expensesWithAdv',
    'profitWithoutAdv',
    'priceBeforeSpp',
    'priceWithSpp',
    'profit',
    'averageAcquiringRub',
    'averageAcceptanceRub',
    'deliveryMpWithBuyoutRubMan',
    'hranenieRubMan',
    // Promotions
    'priceWithSpp',
    'promosCosts',
    'priceWithoutSpp',
    'sum',
    'promoTotalCost',
    // ExternalCosts
    'costs',
    // Check list поля
    'cpmAuto',
    'cpcAuto',
    'cpmRsCat',
    'cpcRsCat',
    'cpcKeywords',
    'ordersSumRub',
    'cpmKeywords',
    'cpcSearch',
    'cpmSearch',
    'clickCostSearch',
    'clickCostPolki',
    'ordersBuyoutsSumRub',
    'ordersBuyoutsCount',
    'ordersSumRubCanceled',
    'ordersCountCanceled',
    'ordersSumRubReturned',
    'ordersCountReturned',
    'ordersBuyoutsSumRubFact',
    'ordersSumRubCanceledFact',
    'ordersSumRubReturnedFact',
    'returnsPlanRub',
    'allStocksRub',
    'stocksRub',
    'advSumAuto',
    'advSumRsCat',
    'advSumKeywords',
    'advSumSearch',
    'clickCostSearch',
    'clickCostPolki',
    'externalCosts',
    'advSum',
    'promoSum',
    'promoTotalCost',
    'percMpRub',
];

export const formatAsRubles = (value: string | number | null): string => {
    if (value === null || value === undefined || value === '') {
        return '-';
    }

    const numValue = typeof value === 'number' ? value : Number(value);

    if (isNaN(numValue)) {
        return String(value);
    }

    const roundedValue = Math.round(numValue);

    return `${roundedValue.toLocaleString('ru-RU')} р.`;
};

export const isRubleField = (columnKey: string): boolean => {
    return RUBLE_FIELDS.includes(columnKey);
};
