export const COLUMN_SEPARATORS = [
    // 'nmId',
    'markirovkaRub',
    'priemkaRub',
    'discountedPriceWithSpp',
    'promoPerc',
    'naRsDoDrr',
    'showsPerBuyout',
    'maxDrr',
    'unitRoi',
    'maxClickPrice',
    'calcDrrMarg',
];

export const isBlockBoundary = (columnKey: string): boolean => {
    return COLUMN_SEPARATORS.includes(columnKey);
};
