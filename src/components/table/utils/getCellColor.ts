export const colorRules: Record<string, (value: number) => string> = {
    averageLogistics: val =>
        val <= 0 ? 'bg-white' :
            val <= 20 ? 'bg-green-100' :
                val <= 50 ? 'bg-green-200' :
                    val > 50 ? 'bg-yellow-100' :
                        '',

    averageAcquiringRub: val =>
        val <= 0.5 ? 'bg-green-100' :
            val <= 1.5 ? 'bg-green-200' :
                val <= 2.5 ? 'bg-yellow-100' :
                    'bg-red-100',

    averageAcceptanceRub: val =>
        val <= 0.5 ? 'bg-green-100' :
            val <= 1.5 ? 'bg-green-200' :
                val <= 2.5 ? 'bg-yellow-100' :
                    'bg-red-100',

    averageStorage: val =>
        val <= 0.5 ? 'bg-green-100' :
            val <= 1 ? 'bg-green-200' :
                val <= 2 ? 'bg-yellow-100' :
                    'bg-red-100',

    boxDeliveryBase: val =>
        val <= 5 ? 'bg-green-100' :
            val <= 10 ? 'bg-green-200' :
                val > 10 ? 'bg-yellow-100' :
                    '',

    boxDeliveryLiter: val =>
        val <= 1 ? 'bg-green-100' :
            val <= 2 ? 'bg-green-200' :
                val > 2 ? 'bg-yellow-100' :
                    '',

    boxStorageBase: val =>
        val <= 1 ? 'bg-green-100' :
            val <= 2 ? 'bg-green-200' :
                val > 2 ? 'bg-yellow-100' :
                    '',

    boxStorageLiter: val =>
        val <= 0.2 ? 'bg-green-100' :
            val <= 0.5 ? 'bg-green-200' :
                val > 0.5 ? 'bg-yellow-100' :
                    '',

    buyoutPercentMan: val =>
        val >= 30 ? 'bg-green-100' :
            val >= 25 ? 'bg-green-200' :
                val < 20 ? 'bg-red-100' :
                    '',

    percMpMan: val =>
        val <= 10 ? 'bg-green-100' :
            val <= 15 ? 'bg-green-200' :
                val > 15 ? 'bg-yellow-100' :
                    '',

    deliveryMpWithBuyoutRubMan: val =>
        val <= 100 ? 'bg-green-100' :
            val <= 200 ? 'bg-green-200' :
                val > 200 ? 'bg-yellow-100' :
                    '',

    hranenieRubMan: val =>
        val <= 1 ? 'bg-green-100' :
            val <= 2 ? 'bg-green-200' :
                val > 2 ? 'bg-yellow-100' :
                    '',

    logisticPlanWithBuyoutPerc: val =>
        val <= 5 ? 'bg-green-100' :
            val <= 10 ? 'bg-green-200' :
                val > 10 ? 'bg-yellow-100' :
                    '',
};

export function getCellColor(col: string, value: unknown): string {
    const rule = colorRules[col];
    if (typeof value === 'number' && rule) {
        return rule(value);
    }
    return '';
}
