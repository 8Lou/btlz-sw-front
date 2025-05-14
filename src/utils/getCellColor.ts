export const colorRules: Record<string, (value: number) => string> = {
    open_card_count: val =>
        val >= 0 && val <= 10 ? 'bg-white' :
            val >= 10 && val <= 50 ? 'bg-green-100' :
                val >= 50 && val <= 120 ? 'bg-green-200' :
                    val >= 120 ? 'bg-green-300' :
                        '',

    open_card_dynamic: val =>
        val < 0 ? 'text-red-400' :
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
        val < 0 ? 'text-red-400' :
            val >= 0 ? 'text-red-400' :
                '',

    ctr_search_subject_diff: val =>
        val < 0 ? 'text-red-400' :
            val >= 0 ? 'text-red-400' :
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

    //

    ctr_search_auto_subject_diff: val =>
        val < 0 ? 'text-red-400' :
            val >= 0 ? 'text-red-400' :
                '',

    ctr_keywords_subject_diff: val =>
        val >= 5 ? 'bg-green-100 text-green-800' :
            val < 2 ? 'bg-red-100 text-red-800' :
                '',

    marg_with_adv: val =>
        val < 10 ? 'bg-red-100 text-red-800' :
            val >= 30 ? 'bg-green-100 text-green-800' :
                '',

    marg_without_adv: val =>
        val < 10 ? 'bg-red-100 text-red-800' :
            val >= 30 ? 'bg-green-100 text-green-800' :
                '',

    buyout_percent: val =>
        val >= 40 ? 'bg-green-100 text-green-800' :
            val <= 15 ? 'bg-red-100 text-red-800' :
                '',

    buyout_percent_day: val =>
        val >= 40 ? 'bg-green-100 text-green-800' :
            val <= 15 ? 'bg-red-100 text-red-800' :
                '',

    buyout_percent_month: val =>
        val >= 40 ? 'bg-green-100 text-green-800' :
            val <= 15 ? 'bg-red-100 text-red-800' :
                '',

    cancel_count: val =>
        val >= 5 ? 'bg-red-100 text-red-800' :
            '',

    turnover: val =>
        val >= 100000 ? 'bg-green-100 text-green-800' :
            val < 10000 ? 'bg-red-100 text-red-800' :
                '',

    discounted_price: val =>
        val < 500 ? 'bg-green-50 text-green-700' :
            val > 5000 ? 'bg-red-50 text-red-700' :
                '',

    click_to_cart: val =>
        val >= 20 ? 'bg-green-100 text-green-800' :
            val < 5 ? 'bg-red-100 text-red-800' :
                '',

    cart_to_order: val =>
        val >= 50 ? 'bg-green-100 text-green-800' :
            val < 20 ? 'bg-red-100 text-red-800' :
                '',
};

export function getCellColor(col: string, value: unknown): string {
    const rule = colorRules[col];
    if (typeof value === 'number' && rule) {
        return rule(value);
    }
    return '';
}
