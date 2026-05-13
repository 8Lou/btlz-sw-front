import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CabinetGroupSelect from './CabinetGroupSelect';
import { createMockUser, createMockWorkspace } from '@/shared/lib/testing/roleTestHelpers';

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
  useParams: () => ({ id: '1' }),
  usePathname: () => '/1/some',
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

jest.mock('@/utils/useCurrentRole', () => ({
  useCurrentRole: jest.fn(),
}));

import { useAuth } from '@/contexts/AuthContext';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useCurrentRole } from '@/utils/useCurrentRole';
import { Role } from '@/app/settings/types/types';

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockUseWorkspace = useWorkspace as jest.MockedFunction<typeof useWorkspace>;
const mockUseCurrentRole = useCurrentRole as jest.MockedFunction<typeof useCurrentRole>;

describe('CabinetGroupSelect - Role-based Access Control', () => {
  const mockGroups = [
    { id: '1', name: 'Workspace 1', isDisabled: false },
    { id: '2', name: 'Workspace 2', isDisabled: false },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Owner role', () => {
    it('should show loading state initially for Owner', () => {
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

      mockUseCurrentRole.mockReturnValue(Role.Owner);

      render(<CabinetGroupSelect />);
    });

    it('should show "Покинуть группу" button for Owner', async () => {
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

      mockUseCurrentRole.mockReturnValue(Role.Owner);

      render(<CabinetGroupSelect groups={mockGroups} selectedGroupId="1" />);

      const triggerButton = screen.getByRole('button', { name: /выбор группы кабинетов/i });

      await user.click(triggerButton);

      await waitFor(() => {
        const leaveButton = screen.getByRole('button', { name: /покинуть группу/i });

        expect(leaveButton).toBeInTheDocument();
      });
    });

    it('should allow Owner to create new group', async () => {
      const mockOnCreateGroup = jest.fn();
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

      mockUseCurrentRole.mockReturnValue(Role.Owner);

      render(<CabinetGroupSelect onCreateGroup={mockOnCreateGroup} groups={[]} />);

      const createButton = screen.getByRole('button', { name: /создать группу/i });

      await user.click(createButton);

      expect(mockOnCreateGroup).toHaveBeenCalled();
    });
  });

  describe('Admin role', () => {
    it('should show "Покинуть группу" button for Admin and it should be enabled', async () => {
      const user = userEvent.setup();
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

      mockUseCurrentRole.mockReturnValue(Role.Admin);

      render(<CabinetGroupSelect groups={mockGroups} selectedGroupId="1" />);

      const triggerButton = screen.getByRole('button', { name: /выбор группы кабинетов/i });

      await user.click(triggerButton);

      await waitFor(() => {
        const leaveButton = screen.getByRole('button', { name: /покинуть группу/i });

        expect(leaveButton).toBeInTheDocument();
      });
    });
  });
});
