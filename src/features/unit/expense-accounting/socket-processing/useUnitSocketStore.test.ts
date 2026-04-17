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
      errors: [{ message: 'err', code: 'E1', sku: '10' }],
    });
  });

  test('attaches sku from payload when error does not provide it', () => {
    const { connect } = useUnitSocketStore.getState();

    act(() => {
      connect('http://test', 'token', [776]);
    });

    const statusChangedHandler = mockOn.mock.calls.find(
      ([event]) => event === 'status_changed',
    )?.[1];

    expect(typeof statusChangedHandler).toBe('function');

    act(() => {
      statusChangedHandler({
        data: {
          clientId: 776,
          sku: '599173319',
          status: UnitStatusType.SKIPPED,
          calcId: '',
          errors: [
            {
              message: 'На дату 2026-04-09 нет исходных данных',
              code: 'SKIPPED',
              date: '2026-04-09T00:00:00.000Z',
            },
          ],
        },
      });
    });

    expect(useUnitSocketStore.getState().statuses['776-599173319']?.errors).toEqual([
      {
        message: 'На дату 2026-04-09 нет исходных данных',
        code: 'SKIPPED',
        date: '2026-04-09T00:00:00.000Z',
        sku: '599173319',
      },
    ]);
  });

  test('keeps backend-provided error field and attaches sku alongside', () => {
    const { connect } = useUnitSocketStore.getState();

    act(() => {
      connect('http://test', 'token', [1]);
    });

    const statusChangedHandler = mockOn.mock.calls.find(
      ([event]) => event === 'status_changed',
    )?.[1];

    expect(typeof statusChangedHandler).toBe('function');

    act(() => {
      statusChangedHandler({
        data: {
          clientId: 1,
          sku: '10',
          status: UnitStatusType.FAILED,
          calcId: '',
          errors: [{ message: 'err', code: 'E1', field: 'nm_id: 10' }],
        },
      });
    });

    expect(useUnitSocketStore.getState().statuses['1-10']?.errors).toEqual([
      { message: 'err', code: 'E1', field: 'nm_id: 10', sku: '10' },
    ]);
  });
});
