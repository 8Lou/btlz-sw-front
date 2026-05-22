import { TG_BOT_LINK } from '@/shared/consts/tg-bot';

const ASIDE_CLASS = 'sticky top-6 self-start rounded-2xl bg-white p-6 shadow-md';

export const SummaryPanelEmpty = () => (
  <aside className={ASIDE_CLASS}>
    <h3 className="mb-2 text-lg font-semibold text-gray-900">Итого</h3>
    <div className="rounded-lg bg-gray-100 p-4 text-sm text-gray-700">
      Выберите тариф для продления, либо добавьте модули/SKU/доступы для докупки к текущей подписке.
    </div>
    <div className="mt-4 border-t border-gray-200 pt-4">
      <a
        href={TG_BOT_LINK}
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full rounded-lg border border-gray-300 py-2 text-center text-sm font-medium text-gray-700 transition-colors hover:border-gray-400 hover:bg-gray-50"
      >
        Связаться с менеджером
      </a>
    </div>
  </aside>
);
