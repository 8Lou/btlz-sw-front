export interface SectionConfig {
  id: string;
  label: string;
  barColor?: string;
  fontColor?: string;
  defaultExpanded?: boolean;
  columnIds?: string[];
  barMarginLeft?: number;
  barHeaderHeight?: number;
}
