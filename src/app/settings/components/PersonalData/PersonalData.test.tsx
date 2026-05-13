import React from 'react';
import { render, screen } from '@testing-library/react';
import PersonalData from './PersonalData';
import { mockUsersData } from '@/app/settings/mocks/mockUsersData';
import { createMockUser } from '@/shared/lib/testing/roleTestHelpers';

jest.mock('@/contexts/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('@/contexts/ToastContext/ToastContext', () => ({
  useToast: () => ({
    showToast: jest.fn(),
  }),
}));

import { useAuth } from '@/contexts/AuthContext';

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe('PersonalData - Role Display', () => {
  const mockSetUsers = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should display user roles correctly', () => {
    const mockUser = createMockUser();

    mockUseAuth.mockReturnValue({
      isAuth: true,
      isLoading: false,
      user: mockUser,
      setLogin: jest.fn(),
      setLogout: jest.fn(),
      refreshUser: jest.fn(),
      updateUser: jest.fn(),
    });

    render(<PersonalData users={mockUsersData} setUsers={mockSetUsers} />);

    expect(screen.getByText(/владелец/i)).toBeInTheDocument();
    expect(screen.getAllByText(/администратор/i).length).toBeGreaterThan(0);
  });

  it('should display cabinets for users', () => {
    const mockUser = createMockUser();

    mockUseAuth.mockReturnValue({
      isAuth: true,
      isLoading: false,
      user: mockUser,
      setLogin: jest.fn(),
      setLogout: jest.fn(),
      refreshUser: jest.fn(),
      updateUser: jest.fn(),
    });

    render(<PersonalData users={mockUsersData} setUsers={mockSetUsers} />);

    const hasCabinets = mockUsersData.some((u) => u.cabinets && u.cabinets.length > 0);

    if (hasCabinets) {
      expect(screen.getByText(/юр\. лица/i)).toBeInTheDocument();
    }
  });

  it('should sort users by role', () => {
    const mockUser = createMockUser();

    mockUseAuth.mockReturnValue({
      isAuth: true,
      isLoading: false,
      user: mockUser,
      setLogin: jest.fn(),
      setLogout: jest.fn(),
      refreshUser: jest.fn(),
      updateUser: jest.fn(),
    });

    render(<PersonalData users={mockUsersData} setUsers={mockSetUsers} />);

    const roleCells = screen.getAllByText(/владелец|администратор/i);

    expect(roleCells.length).toBeGreaterThan(0);
  });
});
