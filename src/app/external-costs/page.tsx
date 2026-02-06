'use client';

import React, { useEffect, useRef, useState } from 'react';
import Button from '@/shared/ui/button/Button';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { LucideDownload, LucideEdit2, LucidePlus, LucideTrash2 } from '@/icons';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { FileImportModal } from '@/widgets/file-import';
import {
  addExternalCost,
  deleteExternalCost,
  getExternalCostsData,
  importExternalCostsData,
  ApiError,
} from '@/api/api';
import { useParams } from 'next/navigation';
import Spinner from '@/shared/ui/spinner/Spinner';
import { ReusableTable } from '@/components/table/ReusableTable';
import ConfirmDeleteModal from '@/shared/ui/modal/ConfirmDeleteModal';
import Modal from '@/shared/ui/modal/Modal';
import Input from '@/shared/ui/input/Input';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import { HeaderTableControlPanel } from '@/components/table/HeaderTableControlPanel';
import { hiddenColumns as hiddenColumnsConfig } from './table-configs/hiddenColumns';
import { russianColumnsNames } from './table-configs/russianColumnsNames';
import { columnColors } from '@/app/external-costs/table-configs/columnColors';
import { ToastType } from '@/contexts/ToastContext/types';
import { ColumnName } from '@/components/baseTable/types';
import { useEnvGuard } from '@/shared/guards/useEnvGuard';

/** TODO: Этот тип нигде не был определен в проект, его нужно закончить. */
interface ExternalCost {
  id: number;
  sid: string | null;
  nmId: string | number | null;
  nm_id: string | number | null;
  dateIntegration: string | null;
  source: string | null;
  costs: number | null;
  comment: string | null;
}

export default function ExternalCostsPage() {
  useEnvGuard('ExternalCosts');

  const [data, setData] = useState<ExternalCost[]>([]);
  const [columns, setColumns] = useState<(ColumnName<ExternalCost>)[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [addForm, setAddForm] = useState({
    nmId: '',
    source: '',
    dateIntegration: '',
    dateEnd: '',
    costs: '',
    comment: '',
  });
  const [, setOriginalData] = useState<ExternalCost[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [editMode, setEditMode] = useState(false);
  const [selectedItems, setSelectedItems] = useState<ExternalCost[]>([]);
  const [selectedCabinetSid, setSelectedCabinetSid] = useState('');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isTableLoading, setIsTableLoading] = useState(false);
  const [hasNetworkError, setHasNetworkError] = useState(false);
  const [hasRateLimitError, setHasRateLimitError] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [hiddenColumns, setHiddenColumns] = useState(new Set(hiddenColumnsConfig as (ColumnName<ExternalCost>)[]));
  const fetchTableDataRef = useRef<(() => void) | null>(null);
  const { workspace } = useWorkspace();
  const { showToast } = useToast();
  const params = useParams();
  const id = Number(params?.id);

  const handleAddFormChange = (field: string, value: string) => {
    setAddForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddSubmit = async () => {
    const wsId = workspace?.id;
    if (!wsId) {
      showToast('Не удалось определить workspaceId', ToastType.Error);
      return;
    }
    if (!selectedCabinetSid) {
      showToast('Выберите кабинет', ToastType.Error);
      return;
    }
    if (
      !addForm.nmId ||
      !addForm.source ||
      !addForm.dateIntegration ||
      !addForm.dateEnd ||
      !addForm.costs
    ) {
      showToast('Заполните все обязательные поля', ToastType.Error);
      return;
    }
    setIsAdding(true);
    try {
      await addExternalCost({
        workspaceId: typeof wsId === 'string' ? Number(wsId) : wsId,
        sid: selectedCabinetSid,
        nmId: Number(addForm.nmId),
        source: addForm.source,
        dateIntegration: addForm.dateIntegration,
        dateEnd: addForm.dateEnd,
        costs: Number(addForm.costs),
        comment: addForm.comment,
      });
      showToast('Внешний расход добавлен', ToastType.Access);
      setIsAddModalOpen(false);
      setAddForm({
        nmId: '',
        source: '',
        dateIntegration: '',
        dateEnd: '',
        costs: '',
        comment: '',
      });
      await fetchTableDataRef.current?.();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Ошибка добавления', ToastType.Error);
    } finally {
      setIsAdding(false);
    }
  };

  const fetchTableData = React.useCallback(async () => {
    if (!id || isNaN(id) || hasNetworkError || hasRateLimitError) return;
    try {
      setIsTableLoading(true);
      const apiData = await getExternalCostsData<ExternalCost[] | { data: ExternalCost[] }>(id);
      const rows = Array.isArray(apiData)
        ? apiData
        : Array.isArray(apiData.data)
          ? apiData.data
          : [];
      setData(rows);
      setOriginalData(rows);
      if (rows.length > 0) {
        setColumns(Object.keys(rows[0]) as (ColumnName<ExternalCost>)[]);
      } else {
        setColumns([]);
      }
      setHasNetworkError(false);
      setHasRateLimitError(false);
    } catch (error) {
      setData([]);
      setOriginalData([]);
      setColumns([]);
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки данных';
      showToast(errorMessage, ToastType.Error);
      if (
        errorMessage.includes('fetch') ||
        errorMessage.includes('network') ||
        errorMessage.includes('Failed to fetch') ||
        errorMessage.includes('NetworkError') ||
        (error instanceof ApiError && error.statusCode === 401) ||
        errorMessage.includes('Unauthorized')
      ) {
        setHasNetworkError(true);
      } else if (
        (error instanceof ApiError && error.statusCode === 429) ||
        errorMessage.includes('Too Many Requests')
      ) {
        setHasRateLimitError(true);
      }
    } finally {
      setIsTableLoading(false);
    }
  }, [id, hasNetworkError, hasRateLimitError, showToast]);

  useEffect(() => {
    fetchTableDataRef.current = fetchTableData;
  }, [fetchTableData]);

  useEffect(() => {
    if (id) {
      fetchTableData();
    } else {
      setData([]);
      setOriginalData([]);
    }
  }, [id, fetchTableData]);

  const handleDelete = () => {
    setIsDeleteModalOpen(true);
  };

  const handleImportExternalCostsData = async (
    headers: string[],
    rows: Record<string, string | number | null>[],
  ) => {
    if (!selectedCabinetSid || !id || isNaN(id)) {
      showToast('Выберите кабинет', ToastType.Error);
      return;
    }
    const date = new Date().toISOString().slice(0, 10);
    setIsImporting(true);
    try {
      const response = await importExternalCostsData<{ message: string }>(
        id,
        selectedCabinetSid,
        date,
        headers,
        rows,
      );
      showToast(response.message, ToastType.Access);
      setIsImportModalOpen(false);
      await fetchTableDataRef.current?.();
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : 'Ошибка импорта', ToastType.Error);
    } finally {
      setIsImporting(false);
    }
  };

  const handleDeleteConfirmed = async () => {
    const wsId = workspace?.id;
    if (!wsId) {
      showToast('Не удалось определить workspaceId', ToastType.Error);
      return;
    }
    setIsDeleting(true);
    try {
      for (const item of selectedItems) {
        await deleteExternalCost({
          workspaceId: typeof wsId === 'string' ? Number(wsId) : wsId,
          sid: String(item.sid),
          nmId: Number(item.nmId || item.nm_id),
          dateIntegration: String(item.dateIntegration),
          source: String(item.source),
          costs: Number(item.costs),
          comment: String(item.comment ?? ''),
        });
      }
      showToast('Удаление успешно', ToastType.Access);
      setIsDeleteModalOpen(false);
      setEditMode(false);
      setSelectedItems([]);
      fetchTableData();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Ошибка удаления', ToastType.Error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEditMode = () => {
    if (!selectedCabinetSid) {
      showToast('Выберите кабинет', ToastType.Error);
      return;
    }
    setEditMode((prev) => !prev);
    setSelectedItems([]);
    if (!editMode)
      showToast(
        'Вы в режиме редактирования!\n' +
          'Белые поля — можно менять, серые — только для просмотра.\n' +
          'Записи также можно удалить при необходимости.',
        ToastType.Access,
      );
  };

  const handleColumnToggle = (column: ColumnName<ExternalCost>) => {
    setHiddenColumns((prev) => {
      const newHidden = new Set(prev);
      if (newHidden.has(column)) {
        newHidden.delete(column);
      } else {
        newHidden.add(column);
      }
      return newHidden;
    });
  };

  return (
    <LayoutTablePage>
      <HeaderTableControlPanel
        pageName="Внешние расходы"
        russianColumnsNames={russianColumnsNames}
        buttons={
          <>
            <Button
              variant={editMode ? 'primary' : 'outline'}
              onClick={handleEditMode}
              className="flex items-center gap-2"
            >
              <LucideEdit2 size={16} />
              <span className="ml-2">
                {editMode ? 'Выйти из режима редактирования' : 'Режим редактирования'}
              </span>
            </Button>
            {editMode ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex items-center gap-2"
                >
                  <LucidePlus /> Добавить расход
                </Button>
                <Button
                  variant="ghost-danger"
                  onClick={handleDelete}
                  disabled={selectedItems.length === 0}
                  className="cursor-pointer max-w-36 flex items-center gap-2"
                >
                  <LucideTrash2 size={16} />
                  Удалить {selectedItems.length}
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    if (!selectedCabinetSid) {
                      showToast('Выберите кабинет', ToastType.Error);
                      return;
                    }
                    setIsImportModalOpen(true);
                  }}
                >
                  <LucideDownload size={16} />
                  Импорт данных
                </Button>
              </>
            )}
          </>
        }
        selectedCabinetSid={selectedCabinetSid}
        setSelectedCabinetSid={(sid: string | number) => setSelectedCabinetSid(String(sid))}
        tableDataLength={data.length}
        columns={columns}
        hiddenColumns={hiddenColumns}
        handleColumnToggle={handleColumnToggle}
      />
      <FileImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportExternalCostsData}
        isImporting={isImporting}
        title="Импорт данных"
        excelTemplateUrl="/external_costs_example.xlsx"
        googleTemplateUrl="https://docs.google.com/spreadsheets/d/1fToVtTM2eMCMh_tY-DJLrX-_GoQj9V0WtR_M_S8ID9c/edit?gid=0#gid=0"
      />
      <Modal
        size="full"
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Добавить внешний расход"
      >
        <div style={{ minWidth: 'fit-content' }}>
          <div className="flex flex-row gap-4 p-4 items-end overflow-x-auto min-w-fit">
            <Input
              label="SKU"
              value={addForm.nmId}
              onChange={(e) => handleAddFormChange('nmId', e.target.value)}
              required
              className="w-40"
            />
            <Input
              label="Источник"
              value={addForm.source}
              onChange={(e) => handleAddFormChange('source', e.target.value)}
              required
              className="w-40"
            />
            <Input
              label="Дата поста/рилс"
              type="date"
              value={addForm.dateIntegration}
              onChange={(e) => handleAddFormChange('dateIntegration', e.target.value)}
              required
              className="w-40"
            />
            <Input
              label="Дата окончания"
              type="date"
              value={addForm.dateEnd}
              onChange={(e) => handleAddFormChange('dateEnd', e.target.value)}
              required
              className="w-40"
            />
            <Input
              label="Затраты"
              type="number"
              value={addForm.costs}
              onChange={(e) => handleAddFormChange('costs', e.target.value)}
              required
              className="w-40"
            />
            <Input
              label="Комментарий"
              value={addForm.comment}
              onChange={(e) => handleAddFormChange('comment', e.target.value)}
              className="w-60"
            />
            <Button onClick={handleAddSubmit} disabled={isAdding} className="h-10">
              {isAdding ? <Spinner /> : 'Добавить'}
            </Button>
          </div>
        </div>
      </Modal>
      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirmed}
        isLoading={isDeleting}
        count={selectedItems.length}
      />
      <ReusableTable
        data={data}
        columns={columns}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        editMode={editMode}
        selectedItems={selectedItems}
        setSelectedItems={setSelectedItems}
        hiddenColumns={hiddenColumns}
        setHiddenColumns={setHiddenColumns}
        isTableLoading={isTableLoading}
        hasNetworkError={hasNetworkError}
        hasRateLimitError={hasRateLimitError}
        russianColumnsNames={russianColumnsNames}
        columnColors={columnColors}
        onRetry={() => {
          setHasNetworkError(false);
          fetchTableData();
        }}
      />
    </LayoutTablePage>
  );
}
