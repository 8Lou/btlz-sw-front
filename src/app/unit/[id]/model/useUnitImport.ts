'use client';

import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import { importUnitData as apiImportUnitData, type ImportFieldError } from '@/features/unit/import';
import { normalizeRows } from '@/utils/normalizeRows';
import { useState } from 'react';
import type { UnitRow } from './UnitRow';

interface UseUnitImportOptions {
  workspaceId: number;
  onSuccess: () => void;
}

export function useUnitImport({ workspaceId, onSuccess }: UseUnitImportOptions) {
  const { showToast } = useToast();
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importErrors, setImportErrors] = useState<ImportFieldError[]>([]);
  const [isImportErrorsOpen, setIsImportErrorsOpen] = useState(false);

  const importUnitData = async (headers: string[], rows: UnitRow[]) => {
    setIsImporting(true);
    setImportErrors([]);
    try {
      const normalizedRows = normalizeRows(rows);
      const response = await apiImportUnitData({
        workspaceId,
        headers,
        rows: normalizedRows,
      });

      const hasErrors = response.errors && response.errors.length > 0;

      if (hasErrors) {
        setImportErrors(response.errors!);
        showToast(`Импорт завершён: ${response.errors!.length} ошибок`, ToastType.Warning);
      } else {
        showToast(response.message || 'Данные успешно импортированы', ToastType.Access);
      }

      setIsImportModalOpen(false);
      onSuccess();
    } catch (e: unknown) {
      throw e;
    } finally {
      setIsImporting(false);
    }
  };

  return {
    isImportModalOpen,
    setIsImportModalOpen,
    isImporting,
    importErrors,
    isImportErrorsOpen,
    setIsImportErrorsOpen,
    importUnitData,
  };
}
