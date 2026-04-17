import type { UnitCalcError } from '@/features/unit/expense-accounting/socket-processing/types';
import Modal from '@/shared/ui/modal/Modal';

interface CalcErrorsModalProps {
  isOpen: boolean;
  onClose: () => void;
  errors: UnitCalcError[];
}

function formatErrorDate(date?: string) {
  if (!date) return '—';

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return date;

  const day = String(parsedDate.getDate()).padStart(2, '0');
  const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
  const year = parsedDate.getFullYear();

  return `${day}.${month}.${year}`;
}

// TODO стоит переписать на Tanstack
export function CalcErrorsModal({ isOpen, onClose, errors }: CalcErrorsModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Ошибки расчёта юнит-экономики"
      size="lg"
      xVisible
      closeOnOverlayClick
    >
      <div className="p-4 max-h-[60vh] overflow-y-auto">
        <p className="text-sm text-gray-500 mb-3">Ошибок: {errors.length}</p>
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="p-2 border border-gray-300">Дата</th>
              <th className="p-2 border border-gray-300">SKU</th>
              <th className="p-2 border border-gray-300">Поле</th>
              <th className="p-2 border border-gray-300">Ошибка</th>
            </tr>
          </thead>
          <tbody>
            {errors.map((err, idx) => (
              <tr key={idx} className="hover:bg-red-50">
                <td className="p-2 border border-gray-300">{formatErrorDate(err.date)}</td>
                <td className="p-2 border border-gray-300 font-mono text-xs">{err.sku ?? '—'}</td>
                <td className="p-2 border border-gray-300 font-mono text-xs">{err.field ?? '—'}</td>
                <td className="p-2 border border-gray-300">{err.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="p-4 flex justify-end border-t border-gray-200">
        <button
          onClick={onClose}
          className="px-4 py-2 bg-primary-500 text-white rounded hover:bg-primary-600"
        >
          Закрыть
        </button>
      </div>
    </Modal>
  );
}
