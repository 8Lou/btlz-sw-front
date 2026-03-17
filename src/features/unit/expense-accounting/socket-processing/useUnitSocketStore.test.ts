import { act } from '@testing-library/react';

import { useUnitSocketStore } from './useUnitSocketStore';
import { UnitStatusType } from './types';

const mockOn = jest.fn();
const mockEmit = jest.fn();
const mockDisconnect = jest.fn();

jest.mock('socket.io-client', () => {
  return {
    io: () => ({
      on: mockOn,
      emit: mockEmit,
      disconnect: mockDisconnect,
      connected: true,
    }),
  };
});

describe('useUnitSocketStore status_changed handling', () => {
  afterEach(() => {
    jest.clearAllMocks();
    useUnitSocketStore.setState({
      socket: null,
      isConnected: false,
      token: null,
      statuses: {},
      queueStatus: null,
      activeLocks: null,
      subscribedClientIds: [],
    });
  });

  test('updates statuses with payload and errors from status_changed event', () => {
    const { connect } = useUnitSocketStore.getState();

    act(() => {
      connect('http://test', 'token', [1]);
    });

    const statusChangedHandler = mockOn.mock.calls.find(
      ([event]) => event === 'status_changed',
    )?.[1];

    expect(typeof statusChangedHandler).toBe('function');

    const payload = {
      data: {
        clientId: 1,
        sku: '10',
        status: UnitStatusType.DONE,
        calcId: 'calc-1',
        date: '2025-01-15',
        unitData: { result: 42 },
        errors: [{ message: 'err', code: 'E1' }],
      },
    };

    act(() => {
      statusChangedHandler(payload);
    });

    const state = useUnitSocketStore.getState();
    const key = '1-10';

    expect(state.statuses[key]).toEqual({
      status: UnitStatusType.DONE,
      calcId: 'calc-1',
      date: '2025-01-15',
      unitData: { result: 42 },
      errors: [{ message: 'err', code: 'E1' }],
    });
  });
});
