import { builtChecklistTableBlocks } from '../blocks';
import { ChecklistResponse } from './checklist.types';

export const useChecklistTableBlocks = (response?: ChecklistResponse) => builtChecklistTableBlocks(response);
