export const colorRules: Record<string, (value: number) => string> = {
    // ❗️ТАБЛИЦА ЧИК-ЛИСТА ❗️
    // ✅ Метрики динамики
    orders_dyn: val =>
        val > 0 ? 'bg-green-100 text-green-800' :
            val < 0 ? 'bg-red-100 text-red-800' :
                'bg-gray-100 text-gray-700',

    open_card_dynamic: val =>
        val > 0 ? 'bg-green-100 text-green-800' :
            val < 0 ? 'bg-red-100 text-red-800' :
                'bg-gray-100 text-gray-700',

    // ✅ Кликабельность
    ctr_auto: val =>
        val >= 5 ? 'bg-green-100 text-green-800' :
            val < 2 ? 'bg-red-100 text-red-800' :
                '',

    ctr_search: val =>
        val >= 5 ? 'bg-green-100 text-green-800' :
            val < 2 ? 'bg-red-100 text-red-800' :
                '',

    ctr_keywords_subject_diff: val =>
        val >= 5 ? 'bg-green-100 text-green-800' :
            val < 2 ? 'bg-red-100 text-red-800' :
                '',

    // ✅ Цена клика
    cpc_auto: val =>
        val < 10 ? 'bg-green-50 text-green-700' :
            val > 20 ? 'bg-red-50 text-red-700' :
                '',

    cpc_search: val =>
        val < 10 ? 'bg-green-50 text-green-700' :
            val > 20 ? 'bg-red-50 text-red-700' :
                '',

    cpc_keywords: val =>
        val < 10 ? 'bg-green-50 text-green-700' :
            val > 20 ? 'bg-red-50 text-red-700' :
                '',

    // ✅ Маржа
    marg_with_adv: val =>
        val < 10 ? 'bg-red-100 text-red-800' :
            val >= 30 ? 'bg-green-100 text-green-800' :
                '',

    marg_without_adv: val =>
        val < 10 ? 'bg-red-100 text-red-800' :
            val >= 30 ? 'bg-green-100 text-green-800' :
                '',

    // ✅ Средняя позиция
    avg_position: val =>
        val <= 10 ? 'bg-green-100 text-green-800' :
            val <= 30 ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800',

    // ✅ % выкупа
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

    // ✅ Рейтинг карточки
    card_rating: val =>
        val >= 4.5 ? 'bg-green-100 text-green-800' :
            val < 3.5 ? 'bg-red-100 text-red-800' :
                '',

    // ✅ Отмены
    cancel_count: val =>
        val >= 5 ? 'bg-red-100 text-red-800' :
            '',
};

export function getCellColor(col: string, value: unknown): string {
    const rule = colorRules[col];
    if (typeof value === 'number' && rule) {
        return rule(value);
    }
    return '';
}
