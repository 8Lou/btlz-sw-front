// Multiply by 100 and add %
export const DECIMAL_PERCENTAGE_FIELDS = [
    //Unit
    'basePercMp',
    'addPercMp',
    'percMp',
    'acquiringPerc',
    'buyoutPercent',
    'buyoutPercentSpecial',
    'taxTotalPerc',
    'margWithoutAdv',
    'drr',
    'margWithAdv',
    'clickToCart',
    'cartToOrder',
    'promoPerc',
    'maxDrr',
    'currentDrr',
    'targetDrr',
    'calcDrrMarg',
    //Check list
    'organicPercent',
    'openCardDynamic',
    'ctrAuto',
    'ctrAutoSubjectDiff',
    'ctrRsCat',
    'ctrKeywords',
    'ctrKeywordsSearchSubjectDiff',
    'ctrSearch',
    'ctrSearchSubjectDiff',
    'advPercent',
    'localization',
    'addToCartConversion',
    'clickToOrderConversion',
    'buyoutPercentMonth',
    'buyoutPercentDay',
    'spp',
    'margWithoutAdv',
    'margWithAdv'
];

// Only add %
export const READY_PERCENTAGE_FIELDS = [
    //Unit
    'tax',
    'vatPerc',
];

// (0.2 → 20.00%)
export const formatAsPercentage = (value: string | number | null): string => {
    if (value === null || value === undefined || value === '') {
        return '-';
    }

    const numValue = typeof value === 'number' ? value : Number(value);

    if (isNaN(numValue)) {
        return String(value);
    }

    // (0.2 → 20.00%)
    const percentage = numValue * 100;

    return `${percentage.toLocaleString('ru-RU', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}%`;
};

// (20 → 20.00%)
export const formatAsReadyPercentage = (value: string | number | null): string => {
    if (value === null || value === undefined || value === '') {
        return '-';
    }

    const numValue = typeof value === 'number' ? value : Number(value);

    if (isNaN(numValue)) {
        return String(value);
    }

    return `${numValue.toLocaleString('ru-RU', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}%`;
};

export const isDecimalPercentageField = (columnKey: string): boolean => {
    return DECIMAL_PERCENTAGE_FIELDS.includes(columnKey);
};

export const isReadyPercentageField = (columnKey: string): boolean => {
    return READY_PERCENTAGE_FIELDS.includes(columnKey);
};

export const isPercentageField = (columnKey: string): boolean => {
    return DECIMAL_PERCENTAGE_FIELDS.includes(columnKey) || READY_PERCENTAGE_FIELDS.includes(columnKey);
};

// (12.34%)
export const PERCENTAGE_TWO_DECIMAL_FIELDS = [
    // Unit
    'buyoutPercent',
    'buyoutPercentSpecial',
    'taxTotalPerc',
    'spp',
    'margWithoutAdv',
    'drr',
    'margWithAdv',
    'maxDrr',
    'currentDrr',
    'calcDrrMarg',
    // Check list
    'ctrAuto',
    'ctrRsCat',
    'ctrKeywords',
    'ctrSearch',
    'advPercent',
    'addToCartConversion',
    'cartToOrderConversion',
    'clickToOrderConversion',
    'buyoutPercentMonth',
    'buyoutPercentDay',
];

// (12.3%)
export const PERCENTAGE_ONE_DECIMAL_FIELDS = [
    // Unit
    'basePercMp',
    'percMp',
    'clickToCart',
    'cartToOrder',
    'unitRoi',
    // Check list
    'ctrAutoSubjectDiff',
    'ctrKeywordsSearchSubjectDiff',
    'ctrSearchSubjectDiff',
    'localization',
];

// (12%)
export const PERCENTAGE_ZERO_DECIMAL_FIELDS = [
    // Unit
    'promoPerc',
    // Check list
    'organicPercent',
    'openCardDynamic',
];

export const formatPercentageTwoDecimals = (value: string | number | null, isDecimal: boolean = true): string => {
    if (value === null || value === undefined || value === '') {
        return '-';
    }

    const numValue = typeof value === 'number' ? value : Number(value);

    if (isNaN(numValue)) {
        return String(value);
    }

    const percentage = isDecimal ? numValue * 100 : numValue;

    return `${percentage.toLocaleString('ru-RU', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}%`;
};

export const formatPercentageOneDecimal = (value: string | number | null, isDecimal: boolean = true): string => {
    if (value === null || value === undefined || value === '') {
        return '-';
    }

    const numValue = typeof value === 'number' ? value : Number(value);

    if (isNaN(numValue)) {
        return String(value);
    }

    const percentage = isDecimal ? numValue * 100 : numValue;

    return `${percentage.toLocaleString('ru-RU', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}%`;
};

export const formatPercentageZeroDecimals = (value: string | number | null, isDecimal: boolean = true): string => {
    if (value === null || value === undefined || value === '') {
        return '-';
    }

    const numValue = typeof value === 'number' ? value : Number(value);

    if (isNaN(numValue)) {
        return String(value);
    }

    const percentage = isDecimal ? numValue * 100 : numValue;

    return `${percentage.toLocaleString('ru-RU', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}%`;
};

export const isPercentageTwoDecimalField = (columnKey: string): boolean => {
    return PERCENTAGE_TWO_DECIMAL_FIELDS.includes(columnKey);
};

export const isPercentageOneDecimalField = (columnKey: string): boolean => {
    return PERCENTAGE_ONE_DECIMAL_FIELDS.includes(columnKey);
};

export const isPercentageZeroDecimalField = (columnKey: string): boolean => {
    return PERCENTAGE_ZERO_DECIMAL_FIELDS.includes(columnKey);
};
