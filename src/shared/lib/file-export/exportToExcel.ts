import * as XLSX from 'xlsx';

export type ExportColumnConfig<Row> = {
  key: keyof Row;
  techKey?: string;
  header: string;
  getValue?: (row: Row) => unknown;
  format?: string;
};

export type ExportConfig<Row> = {
  columns: ExportColumnConfig<Row>[];
  fileName?: string;
  sheetName?: string;
};

const DEFAULT_WORKSHEET_ROW_LENGTH = 1000;

export function exportToExcel<Row>(data: Row[], config: ExportConfig<Row>) {
  if (!data.length || !config.columns.length) return;

  const { columns, fileName = 'export.xlsx', sheetName = 'Sheet1' } = config;

  const hasTechKeys = columns.some((column) => column.techKey !== undefined);

  const techKeysRow = columns.map((column) => column.techKey || column.key);
  const headerRow = columns.map((column) => column.header);

  const bodyRows = data.map((row) =>
    columns.map((column) => {
      if (column.getValue) {
        return column.getValue(row);
      }

      return row[column.key];
    }),
  );

  const headerRows = hasTechKeys ? [techKeysRow, headerRow] : [headerRow];

  const emptyRowsLength = Math.max(
    0,
    DEFAULT_WORKSHEET_ROW_LENGTH - headerRows.length - bodyRows.length,
  );
  const emptyRows = new Array(emptyRowsLength)
    .fill(null)
    .map(() => new Array(columns.length).fill(null));

  const worksheetData = [...headerRows, ...bodyRows, ...emptyRows];

  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

  columns.forEach((col, colIdx) => {
    if (!col.format) return;

    const isNumberFormat = /[%₽0#]/.test(col.format);

    for (let rowIdx = headerRows.length; rowIdx < worksheetData.length; ++rowIdx) {
      const cellAddress = XLSX.utils.encode_cell({ r: rowIdx, c: colIdx });
      let cell = worksheet[cellAddress];

      if (!cell) {
        cell = isNumberFormat ? { t: 'n', v: '' } : { t: 's', v: '' };
        worksheet[cellAddress] = cell;
      }

      cell.z = col.format;
    }
  });

  if (hasTechKeys) {
    worksheet['!rows'] = [{ hidden: true }];
  }

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, fileName);
}
