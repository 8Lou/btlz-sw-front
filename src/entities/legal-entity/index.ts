export type { CreateLegalEntityPayload, LegalEntity } from './model/types';

export { createLegalEntity, listLegalEntities, searchByInn } from './api/legal-entity.api';
export { useCreateLegalEntity, useLegalEntitiesList } from './api/useLegalEntities';
