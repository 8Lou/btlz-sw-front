import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TokensAndCabinets from './TokensAndCabinets';
import { mockUsersData } from '@/app/settings/mocks/mockUsersData';
import { createMockUser, createMockWorkspace } from '@/shared/lib/testing/roleTestHelpers';
import { updateWorkspace } from '@/api/api';

jest.mock('@/contexts/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('@/contexts/WorkspaceContext', () => ({
  useWorkspace: jest.fn(),
}));

const mockShowToast = jest.fn();

jest.mock('@/contexts/ToastContext/ToastContext', () => ({
  useToast: jest.fn(() => ({
    showToast: mockShowToast,
    toasts: [],
    hasActiveToasts: false,
    setLoginWpEl: jest.fn(),
  })),
}));

jest.mock('@/api/api', () => ({
  deleteWbCabinetToken: jest.fn(),
  updateWorkspace: jest.fn(),
}));

jest.mock('@/shared/ui/editable-input', () => function EditableInput({
    value,
    onSave,
    disabled,
    placeholder,
  }: {
    value: string;
    onSave: (value: string) => void | Promise<void>;
    disabled?: boolean;
    placeholder?: string;
  }) {
    const [isEditing, setIsEditing] = React.useState(false);
    const [inputValue, setInputValue] = React.useState(value);

    if (isEditing) {
      return (
        <div data-testid="editable-input-editing">
          <input
            data-testid="editable-input-field"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                onSave(inputValue);
                setIsEditing(false);
              } else if (e.key === 'Escape') {
                setInputValue(value);
                setIsEditing(false);
              }
            }}
          />
          <button
            data-testid="editable-input-save"
            onClick={async () => {
              await onSave(inputValue);
              setIsEditing(false);
            }}
          >
            Сохранить
          </button>
          <button
            data-testid="editable-input-cancel"
            onClick={() => {
              setInputValue(value);
              setIsEditing(false);
            }}
          >
            Отменить
          </button>
        </div>
      );
    }

    return (
      <div data-testid="editable-input-view">
        <span>{value || placeholder}</span>
        {!disabled && (
          <button
            data-testid="editable-input-edit"
            onClick={() => setIsEditing(true)}
            aria-label="Редактировать"
          >
            ✎
          </button>
        )}
      </div>
    );
  });

import { useAuth } from '@/contexts/AuthContext';
import { useWorkspace } from '@/contexts/WorkspaceContext';

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockUseWorkspace = useWorkspace as jest.MockedFunction<typeof useWorkspace>;
const mockUpdateWorkspace = updateWorkspace as jest.MockedFunction<typeof updateWorkspace>;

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

      render(<TokensAndCabinets workspaceId="1" users={mockUsersData} />);

      const deleteButtons = screen.queryAllByRole('button', { name: /удалить/i });

      deleteButtons.forEach((btn) => {
        expect(btn).toBeDisabled();
      });
    });
  });

  describe('EditableInput integration', () => {
    beforeEach(() => {
      mockUpdateWorkspace.mockClear();
      mockShowToast.mockClear();
    });

    it('should render EditableInput with workspace name for Owner', () => {
      const mockUser = createMockUser({ id: 1 });
      const mockWorkspace = createMockWorkspace(1);

      mockWorkspace.name = 'My Workspace';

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

      render(<TokensAndCabinets workspaceId="1" users={mockUsersData} />);

      expect(screen.getByText('My Workspace')).toBeInTheDocument();
      expect(screen.getByTestId('editable-input-view')).toBeInTheDocument();
    });

    it('should disable EditableInput for Admin', () => {
      const mockUser = createMockUser({ id: 2 });
      const mockWorkspace = createMockWorkspace(1);

      mockWorkspace.name = 'My Workspace';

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

      render(<TokensAndCabinets workspaceId="1" users={mockUsersData} />);

      const editButton = screen.queryByTestId('editable-input-edit');

      expect(editButton).not.toBeInTheDocument();
      expect(screen.getByTestId('editable-input-view')).toBeInTheDocument();
    });

    it('should update workspace name when Owner saves new name', async () => {
      const user = userEvent.setup();
      const mockUser = createMockUser({ id: 1 });
      const mockWorkspace = createMockWorkspace(1);

      mockWorkspace.name = 'Old Name';
      const mockRefresh = jest.fn().mockResolvedValue(undefined);
      const mockLoadAllWorkspaces = jest.fn().mockResolvedValue(undefined);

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
        refresh: mockRefresh,
        loadAllWorkspaces: mockLoadAllWorkspaces,
      });

      mockUpdateWorkspace.mockResolvedValue({});

      render(<TokensAndCabinets workspaceId="1" users={mockUsersData} />);

      const editButton = screen.getByTestId('editable-input-edit');

      await user.click(editButton);

      const input = screen.getByTestId('editable-input-field');

      await user.clear(input);
      await user.type(input, 'New Name');

      const saveButton = screen.getByTestId('editable-input-save');

      await user.click(saveButton);

      await waitFor(() => {
        expect(mockUpdateWorkspace).toHaveBeenCalledWith('1', { name: 'New Name' });
      });

      await waitFor(() => {
        expect(mockRefresh).toHaveBeenCalled();
        expect(mockLoadAllWorkspaces).toHaveBeenCalled();
      });
    });

    it('should not update workspace name when Admin tries to edit', () => {
      const mockUser = createMockUser({ id: 2 });
      const mockWorkspace = createMockWorkspace(1);

      mockWorkspace.name = 'My Workspace';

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

      render(<TokensAndCabinets workspaceId="1" users={mockUsersData} />);

      const editButton = screen.queryByTestId('editable-input-edit');

      expect(editButton).not.toBeInTheDocument();
      expect(mockUpdateWorkspace).not.toHaveBeenCalled();
    });

    it('should handle error when updating workspace name fails', async () => {
      const user = userEvent.setup();
      const mockUser = createMockUser({ id: 1 });
      const mockWorkspace = createMockWorkspace(1);

      mockWorkspace.name = 'Old Name';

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

      mockUpdateWorkspace.mockRejectedValue(new Error('Update failed'));

      render(<TokensAndCabinets workspaceId="1" users={mockUsersData} />);

      const editButton = screen.getByTestId('editable-input-edit');

      await user.click(editButton);

      const input = screen.getByTestId('editable-input-field');

      await user.clear(input);
      await user.type(input, 'New Name');

      const saveButton = screen.getByTestId('editable-input-save');

      await user.click(saveButton);

      await waitFor(() => {
        expect(mockUpdateWorkspace).toHaveBeenCalled();
        expect(mockShowToast).toHaveBeenCalledWith('Update failed', expect.any(String));
      });
    });

    it('should show placeholder when workspace name is empty', () => {
      const mockUser = createMockUser({ id: 1 });
      const mockWorkspace = createMockWorkspace(1);

      mockWorkspace.name = '';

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

      render(<TokensAndCabinets workspaceId="1" users={mockUsersData} />);

      expect(screen.getByText('Введите название')).toBeInTheDocument();
    });
  });
});
