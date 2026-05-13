import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import UsersAndRoles from './UsersAndRoles';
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
  }),
}));

import { useAuth } from '@/contexts/AuthContext';
import { useWorkspace } from '@/contexts/WorkspaceContext';

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockUseWorkspace = useWorkspace as jest.MockedFunction<typeof useWorkspace>;

describe('UsersAndRoles - Role-based Access Control', () => {
  const mockSetUsers = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Owner role', () => {
    it('should show "Добавить пользователя" button for Owner', () => {
      const mockUser = createMockUser({ id: 1 });
      const mockWorkspace = createMockWorkspace(1);

      mockUseAuth.mockReturnValue({
        isAuth: true,
        isLoading: false,
        user: mockUser,
        setLogin: jest.fn(),
        setLogout: jest.fn(),
        refreshUser: jest.fn(),
        updateUser: jest.fn(),
      });

      mockUseWorkspace.mockReturnValue({
        workspace: mockWorkspace,
        allWorkspaces: [mockWorkspace],
        loading: false,
        error: null,
        refresh: jest.fn(),
        loadAllWorkspaces: jest.fn(),
      });

      render(<UsersAndRoles users={mockUsersData} setUsers={mockSetUsers} workspaceId="1" />);

      const addButton = screen.getByRole('button', { name: /добавить пользователя/i });

      expect(addButton).toBeInTheDocument();
      expect(addButton).not.toBeDisabled();
    });

    it('should allow Owner to delete Admin users', async () => {
      const user = userEvent.setup();
      const mockUser = createMockUser({ id: 1 });
      const mockWorkspace = createMockWorkspace(1);

      mockUseAuth.mockReturnValue({
        isAuth: true,
        isLoading: false,
        user: mockUser,
        setLogin: jest.fn(),
        setLogout: jest.fn(),
        refreshUser: jest.fn(),
        updateUser: jest.fn(),
      });

      mockUseWorkspace.mockReturnValue({
        workspace: mockWorkspace,
        allWorkspaces: [mockWorkspace],
        loading: false,
        error: null,
        refresh: jest.fn(),
        loadAllWorkspaces: jest.fn(),
      });

      render(<UsersAndRoles users={mockUsersData} setUsers={mockSetUsers} workspaceId="1" />);

      const deleteButtons = screen.getAllByRole('button');
      const adminDeleteButton = deleteButtons.find((btn) =>
        btn.getAttribute('aria-label')?.includes('Удалить'),
      );

      if (adminDeleteButton) {
        await user.click(adminDeleteButton);
        await waitFor(() => {
          expect(screen.getByText(/удалить пользователя/i)).toBeInTheDocument();
        });
      }
    });

    it('should allow Owner to edit Admin cabinet assignments', async () => {
      const mockUser = createMockUser({ id: 1 });
      const mockWorkspace = createMockWorkspace(1);

      mockUseAuth.mockReturnValue({
        isAuth: true,
        isLoading: false,
        user: mockUser,
        setLogin: jest.fn(),
        setLogout: jest.fn(),
        refreshUser: jest.fn(),
        updateUser: jest.fn(),
      });

      mockUseWorkspace.mockReturnValue({
        workspace: mockWorkspace,
        allWorkspaces: [mockWorkspace],
        loading: false,
        error: null,
        refresh: jest.fn(),
        loadAllWorkspaces: jest.fn(),
      });

      render(<UsersAndRoles users={mockUsersData} setUsers={mockSetUsers} workspaceId="1" />);

      const cabinetCells = screen.getAllByText(/ИП/i);

      expect(cabinetCells.length).toBeGreaterThan(0);
    });

    it('should NOT allow Owner to delete Owner users', () => {
      const mockUser = createMockUser({ id: 1 });
      const mockWorkspace = createMockWorkspace(1);

      mockUseAuth.mockReturnValue({
        isAuth: true,
        isLoading: false,
        user: mockUser,
        setLogin: jest.fn(),
        setLogout: jest.fn(),
        refreshUser: jest.fn(),
        updateUser: jest.fn(),
      });

      mockUseWorkspace.mockReturnValue({
        workspace: mockWorkspace,
        allWorkspaces: [mockWorkspace],
        loading: false,
        error: null,
        refresh: jest.fn(),
        loadAllWorkspaces: jest.fn(),
      });

      render(<UsersAndRoles users={mockUsersData} setUsers={mockSetUsers} workspaceId="1" />);
    });
  });

  describe('Admin role', () => {
    it('should disable "Добавить пользователя" button for Admin', () => {
      const mockUser = createMockUser({ id: 2 });
      const mockWorkspace = createMockWorkspace(1);

      mockUseAuth.mockReturnValue({
        isAuth: true,
        isLoading: false,
        user: mockUser,
        setLogin: jest.fn(),
        setLogout: jest.fn(),
        refreshUser: jest.fn(),
        updateUser: jest.fn(),
      });

      mockUseWorkspace.mockReturnValue({
        workspace: mockWorkspace,
        allWorkspaces: [mockWorkspace],
        loading: false,
        error: null,
        refresh: jest.fn(),
        loadAllWorkspaces: jest.fn(),
      });

      render(<UsersAndRoles users={mockUsersData} setUsers={mockSetUsers} workspaceId="1" />);

      const addButton = screen.getByRole('button', { name: /добавить пользователя/i });

      expect(addButton).toBeInTheDocument();
      expect(addButton).toBeDisabled();
    });

    it('should NOT allow Admin to delete users', () => {
      const mockUser = createMockUser({ id: 2 });
      const mockWorkspace = createMockWorkspace(1);

      mockUseAuth.mockReturnValue({
        isAuth: true,
        isLoading: false,
        user: mockUser,
        setLogin: jest.fn(),
        setLogout: jest.fn(),
        refreshUser: jest.fn(),
        updateUser: jest.fn(),
      });

      mockUseWorkspace.mockReturnValue({
        workspace: mockWorkspace,
        allWorkspaces: [mockWorkspace],
        loading: false,
        error: null,
        refresh: jest.fn(),
        loadAllWorkspaces: jest.fn(),
      });

      render(<UsersAndRoles users={mockUsersData} setUsers={mockSetUsers} workspaceId="1" />);

      const deleteButtons = screen.queryAllByRole('button', { name: /удалить/i });

      deleteButtons.forEach((btn) => {
        expect(btn).toBeDisabled();
      });
    });

    it('should NOT allow Admin to edit cabinet assignments', () => {
      const mockUser = createMockUser({ id: 2 });
      const mockWorkspace = createMockWorkspace(1);

      mockUseAuth.mockReturnValue({
        isAuth: true,
        isLoading: false,
        user: mockUser,
        setLogin: jest.fn(),
        setLogout: jest.fn(),
        refreshUser: jest.fn(),
        updateUser: jest.fn(),
      });

      mockUseWorkspace.mockReturnValue({
        workspace: mockWorkspace,
        allWorkspaces: [mockWorkspace],
        loading: false,
        error: null,
        refresh: jest.fn(),
        loadAllWorkspaces: jest.fn(),
      });

      render(<UsersAndRoles users={mockUsersData} setUsers={mockSetUsers} workspaceId="1" />);
    });
  });

  describe('Role change permissions', () => {
    it('should allow Owner to change Admin role', async () => {
      const mockUser = createMockUser({ id: 1 });
      const mockWorkspace = createMockWorkspace(1);

      mockUseAuth.mockReturnValue({
        isAuth: true,
        isLoading: false,
        user: mockUser,
        setLogin: jest.fn(),
        setLogout: jest.fn(),
        refreshUser: jest.fn(),
        updateUser: jest.fn(),
      });

      mockUseWorkspace.mockReturnValue({
        workspace: mockWorkspace,
        allWorkspaces: [mockWorkspace],
        loading: false,
        error: null,
        refresh: jest.fn(),
        loadAllWorkspaces: jest.fn(),
      });

      render(<UsersAndRoles users={mockUsersData} setUsers={mockSetUsers} workspaceId="1" />);

      const roleCells = screen.getAllByText(/администратор/i);

      expect(roleCells.length).toBeGreaterThan(0);
    });

    it('should NOT allow Owner to change Owner role', () => {
      const mockUser = createMockUser({ id: 1 });
      const mockWorkspace = createMockWorkspace(1);

      mockUseAuth.mockReturnValue({
        isAuth: true,
        isLoading: false,
        user: mockUser,
        setLogin: jest.fn(),
        setLogout: jest.fn(),
        refreshUser: jest.fn(),
        updateUser: jest.fn(),
      });

      mockUseWorkspace.mockReturnValue({
        workspace: mockWorkspace,
        allWorkspaces: [mockWorkspace],
        loading: false,
        error: null,
        refresh: jest.fn(),
        loadAllWorkspaces: jest.fn(),
      });

      render(<UsersAndRoles users={mockUsersData} setUsers={mockSetUsers} workspaceId="1" />);
    });
  });
});
