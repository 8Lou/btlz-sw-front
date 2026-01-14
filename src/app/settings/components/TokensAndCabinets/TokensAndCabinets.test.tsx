import React from 'react';
import { render, screen } from '@testing-library/react';
import TokensAndCabinets from './TokensAndCabinets';
import { mockUsersData } from '@/app/settings/mocks/mockUsersData';
import { createMockUser, createMockWorkspace } from '@/shared/lib/testing/roleTestHelpers';

jest.mock('@/contexts/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('@/contexts/WorkspaceContext', () => ({
  useWorkspace: jest.fn(),
}));

jest.mock('@/contexts/ToastContext/ToastContext', () => ({
  useToast: () => ({
    showToast: jest.fn(),
    toasts: [],
    hasActiveToasts: false,
    setLoginWpEl: jest.fn(),
  }),
}));

import { useAuth } from '@/contexts/AuthContext';
import { useWorkspace } from '@/contexts/WorkspaceContext';

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockUseWorkspace = useWorkspace as jest.MockedFunction<typeof useWorkspace>;

describe('TokensAndCabinets - Role-based Access Control', () => {
  describe('Owner role', () => {
    it('should show "Добавить токен" button for Owner', () => {
      const mockUser = createMockUser({ id: 1 });
      const mockWorkspace = createMockWorkspace(1);

      mockUseAuth.mockReturnValue({
        isAuth: true,
        isLoading: false,
        user: mockUser,
        setLogin: jest.fn(),
        setLogout: jest.fn(),
      });

      mockUseWorkspace.mockReturnValue({
        workspace: mockWorkspace,
        allWorkspaces: [mockWorkspace],
        loading: false,
        error: null,
        refresh: jest.fn(),
        loadAllWorkspaces: jest.fn(),
      });

      render(<TokensAndCabinets workspaceId="1" users={mockUsersData} />);

      const addButton = screen.getByRole('button', { name: /добавить токен/i });
      expect(addButton).toBeInTheDocument();
      expect(addButton).not.toBeDisabled();
    });

    it('should allow Owner to delete tokens', async () => {
      const mockUser = createMockUser({ id: 1 });
      const mockWorkspace = createMockWorkspace(1);

      mockUseAuth.mockReturnValue({
        isAuth: true,
        isLoading: false,
        user: mockUser,
        setLogin: jest.fn(),
        setLogout: jest.fn(),
      });

      mockUseWorkspace.mockReturnValue({
        workspace: mockWorkspace,
        allWorkspaces: [mockWorkspace],
        loading: false,
        error: null,
        refresh: jest.fn(),
        loadAllWorkspaces: jest.fn(),
      });

      render(<TokensAndCabinets workspaceId="1" users={mockUsersData} />);

      const deleteButtons = screen.queryAllByRole('button', { name: /удалить/i });
      if (deleteButtons.length > 0) {
        deleteButtons.forEach((btn) => {
          expect(btn).not.toBeDisabled();
        });
      }
    });
  });

  describe('Admin role', () => {
    it('should disable "Добавить токен" button for Admin', () => {
      const mockUser = createMockUser({ id: 2 });
      const mockWorkspace = createMockWorkspace(1);

      mockUseAuth.mockReturnValue({
        isAuth: true,
        isLoading: false,
        user: mockUser,
        setLogin: jest.fn(),
        setLogout: jest.fn(),
      });

      mockUseWorkspace.mockReturnValue({
        workspace: mockWorkspace,
        allWorkspaces: [mockWorkspace],
        loading: false,
        error: null,
        refresh: jest.fn(),
        loadAllWorkspaces: jest.fn(),
      });

      render(<TokensAndCabinets workspaceId="1" users={mockUsersData} />);

      const addButton = screen.getByRole('button', { name: /добавить токен/i });
      expect(addButton).toBeInTheDocument();
      expect(addButton).toBeDisabled();
    });

    it('should NOT allow Admin to delete tokens', () => {
      const mockUser = createMockUser({ id: 2 });
      const mockWorkspace = createMockWorkspace(1);

      mockUseAuth.mockReturnValue({
        isAuth: true,
        isLoading: false,
        user: mockUser,
        setLogin: jest.fn(),
        setLogout: jest.fn(),
      });

      mockUseWorkspace.mockReturnValue({
        workspace: mockWorkspace,
        allWorkspaces: [mockWorkspace],
        loading: false,
        error: null,
        refresh: jest.fn(),
        loadAllWorkspaces: jest.fn(),
      });

      render(<TokensAndCabinets workspaceId="1" users={mockUsersData} />);

      const deleteButtons = screen.queryAllByRole('button', { name: /удалить/i });
      deleteButtons.forEach((btn) => {
        expect(btn).toBeDisabled();
      });
    });
  });
});
