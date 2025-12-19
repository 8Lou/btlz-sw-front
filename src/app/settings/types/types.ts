export enum Role {
  Owner = 'owner',
  Admin = 'admin',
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