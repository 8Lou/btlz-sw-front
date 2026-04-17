import { act, renderHook } from '@testing-library/react';

import {
  UnitStatusType,
  type UnitStatus,
} from '@/features/unit/expense-accounting/socket-processing/types';
import { usePendingImportRefresh } from './usePendingImportRefresh';

describe('usePendingImportRefresh', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('refetches row when recalc transitions to DONE', () => {
    const refetchRow = jest.fn();
    const workspaceId = 42;

    const { result, rerender } = renderHook(
      ({ statuses }: { statuses: Record<string, UnitStatus> }) =>
        usePendingImportRefresh({ statuses, workspaceId, refetchRow }),
      { initialProps: { statuses: {} as Record<string, UnitStatus> } },
    );

    act(() => {
      result.current.registerImportedRows([{ nmId: 100 }]);
    });

    rerender({
      statuses: {
        '42-100': { status: UnitStatusType.PROCESSING, calcId: 'c1', date: 'd1' },
      },
    });

    expect(refetchRow).not.toHaveBeenCalled();

    rerender({
      statuses: {
        '42-100': { status: UnitStatusType.DONE, calcId: 'c1', date: 'd1' },
      },
    });

    expect(refetchRow).toHaveBeenCalledWith(100);
    expect(refetchRow).toHaveBeenCalledTimes(1);
  });

  test('drops tracked row on SKIPPED without refetching', () => {
    const refetchRow = jest.fn();
    const workspaceId = 42;

    const { result, rerender } = renderHook(
      ({ statuses }: { statuses: Record<string, UnitStatus> }) =>
        usePendingImportRefresh({ statuses, workspaceId, refetchRow }),
      { initialProps: { statuses: {} as Record<string, UnitStatus> } },
    );

    act(() => {
      result.current.registerImportedRows([{ nmId: 200 }]);
    });

    rerender({
      statuses: {
        '42-200': { status: UnitStatusType.PROCESSING, calcId: 'c1', date: 'd1' },
      },
    });

    rerender({
      statuses: {
        '42-200': { status: UnitStatusType.SKIPPED, calcId: 'c1', date: 'd1' },
      },
    });

    expect(refetchRow).not.toHaveBeenCalled();
  });

  test('expires tracked rows after TTL elapses without any status update', () => {
    const refetchRow = jest.fn();
    const ttlMs = 1000;

    const { result, rerender } = renderHook(
      ({ statuses }: { statuses: Record<string, UnitStatus> }) =>
        usePendingImportRefresh({ statuses, workspaceId: 7, refetchRow, ttlMs }),
      { initialProps: { statuses: {} as Record<string, UnitStatus> } },
    );

    act(() => {
      result.current.registerImportedRows([{ nmId: 500 }]);
    });

    act(() => {
      jest.advanceTimersByTime(ttlMs + 50);
    });

    rerender({
      statuses: {
        '7-500': { status: UnitStatusType.DONE, calcId: 'c1', date: 'd1' },
      },
    });

    expect(refetchRow).not.toHaveBeenCalled();
  });

  test('drops tracked row on direct SKIPPED with empty calcId without refetching', () => {
    const refetchRow = jest.fn();

    const { result, rerender } = renderHook(
      ({ statuses }: { statuses: Record<string, UnitStatus> }) =>
        usePendingImportRefresh({ statuses, workspaceId: 42, refetchRow }),
      { initialProps: { statuses: {} as Record<string, UnitStatus> } },
    );

    act(() => {
      result.current.registerImportedRows([{ nmId: 300 }]);
    });

    rerender({
      statuses: {
        '42-300': { status: UnitStatusType.SKIPPED, calcId: '', date: undefined },
      },
    });

    expect(refetchRow).not.toHaveBeenCalled();
  });

  test('refetches row on direct DONE even when marker did not change', () => {
    const refetchRow = jest.fn();

    const { result, rerender } = renderHook(
      ({ statuses }: { statuses: Record<string, UnitStatus> }) =>
        usePendingImportRefresh({ statuses, workspaceId: 42, refetchRow }),
      {
        initialProps: {
          statuses: {
            '42-400': { status: UnitStatusType.DONE, calcId: 'c1', date: 'd1' },
          } as Record<string, UnitStatus>,
        },
      },
    );

    act(() => {
      result.current.registerImportedRows([{ nmId: 400 }]);
    });

    rerender({
      statuses: {
        '42-400': { status: UnitStatusType.DONE, calcId: 'c1', date: 'd1' },
      },
    });

    expect(refetchRow).toHaveBeenCalledWith(400);
    expect(refetchRow).toHaveBeenCalledTimes(1);
  });

  test('keeps registerImportedRows stable across status updates', () => {
    const refetchRow = jest.fn();

    const { result, rerender } = renderHook(
      ({ statuses }: { statuses: Record<string, UnitStatus> }) =>
        usePendingImportRefresh({ statuses, workspaceId: 1, refetchRow }),
      { initialProps: { statuses: {} as Record<string, UnitStatus> } },
    );

    const firstRef = result.current.registerImportedRows;

    rerender({
      statuses: {
        '1-9': { status: UnitStatusType.PROCESSING, calcId: 'c', date: 'd' },
      },
    });

    expect(result.current.registerImportedRows).toBe(firstRef);
  });
});
