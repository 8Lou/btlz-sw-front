export type Row = object;
export type ColumnName<TRow> = keyof TRow & string;
