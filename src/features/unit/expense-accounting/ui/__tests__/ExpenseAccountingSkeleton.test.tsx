import { render, screen } from '@testing-library/react';
import ExpenseAccountingSkeleton from '../ExpenseAccountingSkeleton';

describe('ExpenseAccountingSkeleton', () => {
  it('renders skeleton with correct number of elements based on height calculation', () => {
    const elements = 5;
    const expectedHeight = elements * 44 + 149; // 5 * 44 + 149 = 369

    render(<ExpenseAccountingSkeleton elements={elements} />);

    const container = screen.getByTestId('expense-accounting-skeleton');

    expect(container).toHaveStyle(`height: ${expectedHeight}px`);
  });

  it('calculates correct height for different element counts', () => {
    const testCases = [
      { elements: 0, expectedHeight: 149 },
      { elements: 1, expectedHeight: 193 },
      { elements: 10, expectedHeight: 589 },
    ];

    testCases.forEach(({ elements, expectedHeight }) => {
      const { unmount } = render(<ExpenseAccountingSkeleton elements={elements} />);

      const container = screen.getByTestId('expense-accounting-skeleton');

      expect(container).toHaveStyle(`height: ${expectedHeight}px`);

      unmount();
    });
  });
});
