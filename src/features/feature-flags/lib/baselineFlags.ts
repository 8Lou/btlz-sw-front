import defaultFlagsJson from '../../../../data/feature-flags.default.json';
import { getDefaultFlags } from '../model/registry';

/** Registry defaults + feature-flags.default.json (доступно в middleware без fs). */
export const getBaselineFlags = (): Record<string, boolean> => ({
  ...getDefaultFlags(),
  ...(defaultFlagsJson as Record<string, boolean>),
});
