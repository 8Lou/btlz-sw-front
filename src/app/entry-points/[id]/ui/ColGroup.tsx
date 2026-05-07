export const COL_LEFT = 200;
export const COL_SOURCE = 120;
export const COL_METRIC = 86;
export const COL_POTENTIAL = 86;
export const METRIC_COL_COUNT = 28;

export const TABLE_WIDTH_PX = COL_LEFT + COL_SOURCE + COL_METRIC * METRIC_COL_COUNT + COL_POTENTIAL;

const ColGroup = () => (
  <colgroup>
    <col style={{ width: COL_LEFT }} />
    <col style={{ width: COL_SOURCE }} />
    {Array.from({ length: METRIC_COL_COUNT }, (_, i) => (
      <col key={i} style={{ width: COL_METRIC }} />
    ))}
    <col style={{ width: COL_POTENTIAL }} />
  </colgroup>
);

export default ColGroup;
