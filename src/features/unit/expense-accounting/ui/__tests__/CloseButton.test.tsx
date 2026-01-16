import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CloseButton from '../CloseButton';

describe('CloseButton', () => {
  it('renders and handles click', async () => {
    const handleClick = jest.fn();
    const user = userEvent.setup();

    render(<CloseButton onClick={handleClick} />);

    await user.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalled();
  });
});
