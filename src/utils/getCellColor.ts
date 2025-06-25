export const colorRules: Record<string, (value: number) => string> = {
    // Новые поля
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

    // Старые поля
    open_card_count: val =>
        val >= 0 && val <= 10 ? 'bg-white' :
            val >= 10 && val <= 50 ? 'bg-green-100' :
                val >= 50 && val <= 120 ? 'bg-green-200' :
                    val >= 120 ? 'bg-green-300' :
                        '',

    open_card_dynamic: val =>
        val < 0 ? '' :
            val === 0 ? 'text-black' :
                val > 0 ? 'text-green-500' :
                    '',

    organic_percent: val =>
        val >= 0 && val <= 49 ? 'bg-green-50' :
            val >= 50 && val <= 70 ? 'bg-green-100' :
                val >= 70 && val <= 80 ? 'bg-green-200' :
                    val >= 80 ? 'bg-green-300' :
                        '',

    avg_position: val =>
        val < 371 ? 'bg-green-200' :
            val <= 400 ? 'bg-lime-200' :
                val <= 495 ? 'bg-yellow-200' :
                    val <= 500 ? 'bg-red-200' :
                        '',

    ctr_auto_subject_diff: val =>
        val < 0 ? '' :
            val >= 0 ? '' :
                '',

    ctr_search_subject_diff: val =>
        val < 0 ? '' :
            val >= 0 ? '' :
                '',

    open_card_count_jam: val =>
        val >= 0 && val <= 1 ? 'bg-white' :
            val >= 1 && val <= 2 ? 'bg-green-100' :
                val >= 3 && val <= 4 ? 'bg-green-200' :
                    val >= 5 ? 'bg-green-300' :
                        '',

    localization: val =>
        val >= 0 && val <= 5.5 ? 'bg-white' :
            val >= 5.6 && val <= 11.1 ? 'bg-green-100' :
                val >= 11.1 && val <= 15 ? 'bg-green-200' :
                    val >= 15.1 ? 'bg-green-300' :
                        '',

    orders_dyn: val =>
        val >= 0 && val <= 0.5 ? 'bg-white' :
            val >= 0.5 && val <= 0.7 ? 'bg-green-100' :
                val >= 0.7 && val <= 1 ? 'bg-green-200' :
                    val >= 1.1 ? 'bg-green-300' :
                        '',

    all_stocks_rub: val =>
        val >= 0 && val <= 1200 ? 'bg-white' :
            val >= 1201 && val <= 5000 ? 'bg-yellow-100' :
                val >= 5001 && val <= 7000 ? 'bg-yellow-200' :
                    val >= 7001 ? 'bg-yellow-300' :
                        '',

    stocks_enough_for: val =>
        val > 0 && val <= 10 ? 'bg-red-400' :
            val >= 10 ? 'bg-green-400' :
                'bg-white',

    add_to_cart_count: val =>
        val >= 0 && val <= 1 ? 'bg-white' :
            val >= 2 && val <= 3 ? 'bg-green-100' :
                val >= 4 && val <= 7 ? 'bg-green-200' :
                    val >= 8 ? 'bg-green-300' :
                        '',

    orders_count: val =>
        val >= 0 && val <= 1 ? 'bg-white' :
            val >= 2 && val <= 3 ? 'bg-green-100' :
                val >= 4 && val <= 7 ? 'bg-green-200' :
                    val >= 8 ? 'bg-green-300' :
                        '',

    buyout_percent: val =>
        val >= 0 && val <= 22.9 ? 'bg-red-400' :
            val >= 23 && val <= 24 ? 'bg-orange-400' :
                val >= 25 && val <= 26.9 ? 'bg-orange-300' :
                    val >= 27 && val <= 29 ? 'bg-green-200' :
                        val >= 30 && val <= 33 ? 'bg-green-300' :
                            val >= 33 ? 'bg-green-400' :
                        '',

    click_to_order_conversion: val =>
        val === 0 ? 'bg-white' :
            val >= 0 && val <= 2 ? 'bg-yellow-200' :
                val >= 2.1 && val <= 3 ? 'bg-green-100' :
                    val >= 3.1 && val <= 4 ? 'bg-green-200' :
                        val >= 4 && val <= 6 ? 'bg-green-300' :
                            val >= 7 ? 'bg-green-400' :
                                '',

    avg_price: val =>
        val > 0 ? 'bg-green-400' : 'bg-white',

    spp: val =>
        val >= 0 && val <= 22 ? 'bg-green-100' :
            val >= 25 && val <= 27 ? 'bg-green-200' :
                val >= 28 ? 'bg-green-300' :
                    '',

    avg_price_with_spp: val =>
        val >= 0 && val <= 500 ? 'bg-green-100' :
            val >= 501 && val <= 700 ? 'bg-green-200' :
                val >= 701 ? 'bg-green-300' :
                    '',

    marg_without_adv: val =>
        val < 10 ? 'bg-red-100' :
            val >= 30 ? 'bg-green-100 ' :
                '',

    marg_with_adv: val =>
        val < 10 ? 'bg-red-100' :
            val >= 30 ? 'bg-green-100' :
                '',

    profit_without_adv: val =>
        val < 10 ? 'bg-red-100' :
            val >= 30 ? 'bg-green-100' :
                '',

    profit_with_adv: val =>
        val < 10 ? 'bg-red-100' :
            val >= 30 ? 'bg-green-100' :
                '',

    krrr: val =>
        val === 0 ? 'bg-red-400' : 'bg-green-400',

    //

    discounted_price: val =>
        val > 858 ? 'bg-green-400' : 'bg-green-200',

    ctr_search_auto_subject_diff: val =>
        val < 0 ? '' :
            val >= 0 ? '' :
                '',

    ctr_keywords_subject_diff: val =>
        val >= 5 ? 'bg-green-100 ' :
            val < 2 ? 'bg-red-100' :
                '',

    buyout_percent_day: val =>
        val >= 40 ? 'bg-green-100 ' :
            val <= 15 ? 'bg-red-100' :
                '',

    buyout_percent_month: val =>
        val >= 40 ? 'bg-green-100 ' :
            val <= 15 ? 'bg-red-100' :
                '',

    cancel_count: val =>
        val >= 5 ? 'bg-red-100' :
            '',

    turnover: val =>
        val >= 100000 ? 'bg-green-100 ' :
            val < 10000 ? 'bg-red-100' :
                '',

    click_to_cart: val =>
        val >= 20 ? 'bg-green-100 ' :
            val < 5 ? 'bg-red-100' :
                '',

    cart_to_order: val =>
        val >= 50 ? 'bg-green-100 ' :
            val < 20 ? 'bg-red-100' :
                '',
};

export function getCellColor(col: string, value: unknown): string {
    const rule = colorRules[col];
    if (typeof value === 'number' && rule) {
        return rule(value);
    }
    return '';
}
