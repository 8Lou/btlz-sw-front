export enum Role {
  Owner = 'owner',
  Admin = 'admin',
}

export enum SettingsTab {
  Profile = 'profile',
  Tokens = 'tokens',
  Tariff = 'tariff',
  Roles = 'roles',
  TaxRate = 'tax-rate',
}

export interface Cabinet {
  sid: string;
  name: string;
  token?: string;
  marketplace?: string;
  dateAdded?: string;
}

export interface UserRow extends Record<string, unknown> {
  id: string;
  name: string;
  email: string;
  cabinets: Cabinet[];
  // sections: string[];
  // sku: string[];
  role: Role;
}
