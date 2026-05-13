import { Role } from '@/app/settings/types/types';
import { Workspace } from '@/contexts/WorkspaceContext';
import { User } from '@/shared/types/types';

export interface MockUser {
  id: number;
  name: string;
  email: string;
  workspaceIds?: number[];
}

/**
 * Создает мок пользователя с указанной ролью
 */
export const createMockUser = (overrides?: Partial<MockUser>): User => {
  const baseUser: User = {
    id: 1,
    name: 'Test User',
    email: 'test@example.com',
    hasCabinets: false,
    workspaceIds: [1],
  };

  return {
    ...baseUser,
    ...overrides,
  };
};

/**
 * Создает мок рабочего пространства
 */
export const createMockWorkspace = (
  ownerId: number,
  overrides?: Partial<Workspace>,
): Workspace => ({
  id: 1,
  name: 'Test Workspace',
  description: 'Test Description',
  slug: 'test-workspace',
  image: null,
  ownerId,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides,
});

/**
 * Хелпер для проверки видимости элементов в зависимости от роли
 */
export const expectElementVisibleForRole = (
  element: HTMLElement | null,
  role: Role,
  expectedVisible: boolean,
) => {
  if (expectedVisible) {
    expect(element).toBeInTheDocument();
    expect(element).toBeVisible();
  } else {
    expect(element).not.toBeInTheDocument();
  }
};

/**
 * Хелпер для проверки disabled состояния элементов
 */
export const expectElementDisabledForRole = (
  element: HTMLElement | null,
  role: Role,
  expectedDisabled: boolean,
) => {
  expect(element).toBeInTheDocument();

  if (expectedDisabled) {
    expect(element).toBeDisabled();
  } else {
    expect(element).not.toBeDisabled();
  }
};
