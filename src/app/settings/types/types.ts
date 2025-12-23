export enum Role {
  Owner = 'owner',
  Admin = 'admin',
}

export enum SettingsTab {
  Profile = 'profile',
  Tokens = 'tokens',
  Tariff = 'tariff',
  Roles = 'roles',
}

export interface UserRow extends Record<string, unknown> {
  id: string;
  name: string;
  email: string;
  cabinets: string[];
  // sections: string[];
  // sku: string[];
  role: Role;
}