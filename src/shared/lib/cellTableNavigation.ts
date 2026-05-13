export type CellCoord = { row: number; col: number };

export function clickEditableCellTriggerInElement(cellEl: HTMLElement) {
  const trigger = cellEl.querySelector<HTMLElement>('[data-editable-cell-trigger="true"]');

  trigger?.click();
}

export function requestScrollCellIntoView(
  getCellElement: (cell: CellCoord) => HTMLElement | null,
  cell: CellCoord,
) {
  requestAnimationFrame(() => {
    const el = getCellElement(cell);

    if (el instanceof HTMLElement) {
      el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  });
}

export function requestActivateEditableTableCell(
  getCellElement: (cell: CellCoord) => HTMLElement | null,
  cell: CellCoord,
  activateEditableCell: (cellEl: HTMLElement) => void = clickEditableCellTriggerInElement,
) {
  requestAnimationFrame(() => {
    const targetCell = getCellElement(cell);

    if (!(targetCell instanceof HTMLElement)) return;

    activateEditableCell(targetCell);
  });
}

export function selectCellAndScrollIntoView(params: {
  getCellElement: (cell: CellCoord) => HTMLElement | null;
  cell: CellCoord;
  selectCell: (row: number, col: number) => void;
}) {
  const { getCellElement, cell, selectCell } = params;

  selectCell(cell.row, cell.col);
  requestScrollCellIntoView(getCellElement, cell);
}

export function selectScrollAndActivateEditableCell(params: {
  getCellElement: (cell: CellCoord) => HTMLElement | null;
  cell: CellCoord;
  selectCell: (row: number, col: number) => void;
  activateEditableCell?: (cellEl: HTMLElement) => void;
}) {
  const { getCellElement, cell, selectCell, activateEditableCell } = params;

  selectCellAndScrollIntoView({ getCellElement, cell, selectCell });
  requestActivateEditableTableCell(getCellElement, cell, activateEditableCell);
}
