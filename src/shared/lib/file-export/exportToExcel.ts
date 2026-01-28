import * as XLSX from 'xlsx';

export type ExportColumnConfig<Row> = {
  key: string;
  header: string;
  getValue?: (row: Row) => unknown;
};

export type ExportConfig<Row> = {
  columns: ExportColumnConfig<Row>[];
  fileName?: string;
  sheetName?: string;
};

export function exportToExcel<Row>(data: Row[], config: ExportConfig<Row>) {
  if (!data.length || !config.columns.length) {
    return;
  }

  const { columns, fileName = 'export.xlsx', sheetName = 'Sheet1' } = config;

  const headerRow = columns.map((column) => column.header);

  const bodyRows = data.map((row) =>
    columns.map((column) => {
      if (column.getValue) {
        return column.getValue(row);
      }
      return (row as Record<string, unknown>)[column.key];
    }),
  );

  const worksheetData = [headerRow, ...bodyRows];

  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, fileName);
}

