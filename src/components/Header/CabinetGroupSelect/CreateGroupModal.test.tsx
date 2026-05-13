import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CreateGroupModal from './CreateGroupModal';
import { createMockUser, createMockWorkspace } from '@/shared/lib/testing/roleTestHelpers';
import * as api from '@/api/api';

jest.mock('@/api/api', () => ({
  initializeWbCabinetToken: jest.fn(),
}));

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

describe('CreateGroupModal - Role-based Access Control', () => {
  const mockOnClose = jest.fn();
  const mockOnSuccess = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (api.initializeWbCabinetToken as jest.Mock).mockResolvedValue({ success: true });
  });

  it('should allow Owner to create group', async () => {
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

    render(<CreateGroupModal isOpen={true} onClose={mockOnClose} onSuccess={mockOnSuccess} />);

    expect(screen.getByText(/создать группу кабинетов/i)).toBeInTheDocument();

    const tokenInput = screen.getByPlaceholderText(/введите токен/i);
    const nameInput = screen.getByPlaceholderText(/использовать дефолтное название из api/i);

    await user.type(tokenInput, 'test-token');
    await user.type(nameInput, 'Test Group');

    const submitButton = screen.getByRole('button', { name: /подключить/i });

    await user.click(submitButton);

    await waitFor(() => {
      expect(api.initializeWbCabinetToken).toHaveBeenCalledWith('test-token', {
        workspaceName: 'Test Group',
        marketplace: 'Wildberries',
      });
    });
  });

  it('should validate required fields', async () => {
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

    render(<CreateGroupModal isOpen={true} onClose={mockOnClose} onSuccess={mockOnSuccess} />);

    const submitButton = screen.getByRole('button', { name: /подключить/i });

    await user.click(submitButton);

    await waitFor(() => {
      expect(api.initializeWbCabinetToken).not.toHaveBeenCalled();
    });
  });
});
