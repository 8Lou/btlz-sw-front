import { builtChecklistTableBlocks } from '../blocks';
import { ChecklistResponse } from './checklist.types';

export const useChecklistTableBlocks = (response?: ChecklistResponse) => {
  return builtChecklistTableBlocks(response);
};
