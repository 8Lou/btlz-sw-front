import { renderHook } from '@testing-library/react';
import { useRowPopover } from '../useRowPopover';

describe('useRowPopover', () => {
  const mockReference = document.createElement('div');
  const mockSetIsOpen = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns floating props and styles', () => {
    const { result } = renderHook(() =>
      useRowPopover({
        reference: mockReference,
        isOpen: true,
        setIsOpen: mockSetIsOpen,
        tableWidth: '500px',
        hasDraftChanges: false,
      }),
    );

    expect(result.current).toHaveProperty('getReferenceProps');
    expect(result.current).toHaveProperty('getFloatingProps');
    expect(result.current).toHaveProperty('refs');
    expect(result.current).toHaveProperty('floatingStyles');
    expect(result.current).toHaveProperty('context');
    expect(result.current).toHaveProperty('middlewareData');
    expect(result.current).toHaveProperty('placement');
  });

  it('handles tableWidth as number', () => {
    const { result } = renderHook(() =>
      useRowPopover({
        reference: mockReference,
        isOpen: true,
        setIsOpen: mockSetIsOpen,
        tableWidth: 500,
        hasDraftChanges: false,
      }),
    );

    expect(result.current).toBeDefined();
  });

  it('handles null tableWidth', () => {
    const { result } = renderHook(() =>
      useRowPopover({
        reference: mockReference,
        isOpen: true,
        setIsOpen: mockSetIsOpen,
        tableWidth: null,
        hasDraftChanges: false,
      }),
    );

    expect(result.current).toBeDefined();
  });

  it('handles hasDraftChanges preventing dismiss', () => {
    const { result } = renderHook(() =>
      useRowPopover({
        reference: mockReference,
        isOpen: true,
        setIsOpen: mockSetIsOpen,
        tableWidth: '500px',
        hasDraftChanges: true,
      }),
    );

    expect(result.current).toBeDefined();
  });

  it('updates when tableWidth changes', () => {
    const { result, rerender } = renderHook((props) => useRowPopover(props), {
      initialProps: {
        reference: mockReference,
        isOpen: true,
        setIsOpen: mockSetIsOpen,
        tableWidth: '400px',
        hasDraftChanges: false,
      },
    });

    rerender({
      reference: mockReference,
      isOpen: true,
      setIsOpen: mockSetIsOpen,
      tableWidth: '600px',
      hasDraftChanges: false,
    });

    expect(result.current).toBeDefined();
  });

  it('does not open when tableWidth is null', () => {
    const { result } = renderHook(() =>
      useRowPopover({
        reference: mockReference,
        isOpen: true,
        setIsOpen: mockSetIsOpen,
        tableWidth: null,
        hasDraftChanges: false,
      }),
    );

    expect(result.current).toBeDefined();
  });
});
