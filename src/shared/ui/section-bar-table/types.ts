export interface SectionConfig {
  id: string;
  label: string;
  counter?: number;
  barColor?: string;
  fontColor?: string;
  defaultExpanded?: boolean;
  columnIds?: readonly string[];
  barMarginLeft?: number;
  barHeaderHeight?: number;
  /** Смещение `top` (px) для липкой вертикальной подписи в теле бара; совпадайте с высотой sticky thead */
  stickyBodyLabelTopPx?: number;
}
