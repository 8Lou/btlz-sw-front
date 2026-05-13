import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMockUser } from '@/shared/lib/testing/roleTestHelpers';
import * as api from '@/api/api';

jest.mock('@/api/api', () => ({
  initializeWbCabinetToken: jest.fn(),
}));

jest.mock('@/hooks/useAuthRedirect', () => ({
  useAuthRedirect: () => ({
    isAuth: true,
    isLoading: false,
  }),
}));

jest.mock('@/contexts/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('@/contexts/WorkspaceContext', () => ({
  useWorkspace: () => ({
    workspace: null,
    allWorkspaces: [],
    loading: false,
    error: null,
    refresh: jest.fn(),
    loadAllWorkspaces: jest.fn(),
  }),
}));

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

jest.mock('@/contexts/ToastContext/ToastContext', () => ({
  useToast: () => ({
    showToast: jest.fn(),
  }),
}));

import { useAuth } from '@/contexts/AuthContext';
import WbWelcome from './WbWelcome';

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe('WbWelcome - Token Initialization', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (api.initializeWbCabinetToken as jest.Mock).mockResolvedValue({ success: true });
  });

  it('should initialize token without workspaceName for existing workspace', async () => {
    const user = userEvent.setup();
    const mockUser = createMockUser({ id: 1, workspaceIds: [1] });

    mockUseAuth.mockReturnValue({
      isAuth: true,
      isLoading: false,
      user: mockUser,
      setLogin: jest.fn(),
      setLogout: jest.fn(),
      refreshUser: jest.fn(),
      updateUser: jest.fn(),
    });

    render(<WbWelcome />);

    const tokenInput = screen.getByPlaceholderText(/введите токен/i);

    await user.type(tokenInput, 'test-token-123');

    const submitButton = screen.getByRole('button', { name: /подключить/i });

    await user.click(submitButton);

    await waitFor(() => {
      expect(api.initializeWbCabinetToken).toHaveBeenCalledWith('test-token-123', {
        marketplace: 'Wildberries',
      });
    });
  });

  it('should validate token input', async () => {
    const user = userEvent.setup();
    const mockUser = createMockUser({ id: 1, workspaceIds: [1] });

    mockUseAuth.mockReturnValue({
      isAuth: true,
      isLoading: false,
      user: mockUser,
      setLogin: jest.fn(),
      setLogout: jest.fn(),
      refreshUser: jest.fn(),
      updateUser: jest.fn(),
    });

    render(<WbWelcome />);

    const submitButton = screen.getByRole('button', { name: /подключить/i });

    await user.click(submitButton);

    await waitFor(() => {
      expect(api.initializeWbCabinetToken).not.toHaveBeenCalled();
    });
  });
});
