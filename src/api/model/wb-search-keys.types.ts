export interface SearchKeyType {
  nmId: number;
  searchKey: string;
  isActive?: boolean;
}

export interface SearchKeyDto {
  createdAt: string;
  nmId: string;
  searchKey: string;
  sid: string;
  updatedAt: string;
  workspaceId: number;
  isActive?: boolean;
}

export interface SearchKeysParams {
  workspaceId: number;
  sid: string;
}
