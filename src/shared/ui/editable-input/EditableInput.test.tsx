import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EditableInput from './EditableInput';

jest.mock('../../../../public/images/icons/PencilIcon', () => function PencilIcon() {
    return <span data-testid="pencil-icon">✎</span>;
  });

jest.mock('../../../../public/images/icons/AcceptIcon', () => function AcceptIcon() {
    return <span data-testid="accept-icon">✓</span>;
  });

jest.mock('../../../../public/images/icons/CrossIcon', () => function CrossIcon() {
    return <span data-testid="cross-icon">✕</span>;
  });

describe('EditableInput', () => {
  const mockOnSave = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('View mode', () => {
    it('should render value in view mode', () => {
      render(<EditableInput value="Test Value" onSave={mockOnSave} />);
      expect(screen.getByText('Test Value')).toBeInTheDocument();
    });

    it('should render placeholder when value is empty', () => {
      render(<EditableInput value="" onSave={mockOnSave} placeholder="Enter text" />);
      expect(screen.getByText('Enter text')).toBeInTheDocument();
    });

    it('should show edit button when not disabled', () => {
      render(<EditableInput value="Test" onSave={mockOnSave} />);
      const editButton = screen.getByRole('button', { name: /редактировать/i });

      expect(editButton).toBeInTheDocument();
    });

    it('should not show edit button when disabled', () => {
      render(<EditableInput value="Test" onSave={mockOnSave} disabled />);
      const editButton = screen.queryByRole('button', { name: /редактировать/i });

      expect(editButton).not.toBeInTheDocument();
    });

    it('should apply custom className', () => {
      const { container } = render(
        <EditableInput value="Test" onSave={mockOnSave} className="custom-class" />,
      );

      expect(container.firstChild).toHaveClass('custom-class');
    });

    it('should allow text selection in view mode', () => {
      render(<EditableInput value="Selectable Text" onSave={mockOnSave} />);
      const textElement = screen.getByText('Selectable Text');

      expect(textElement).toHaveClass('select-text');
    });
  });

  describe('Edit mode', () => {
    it('should switch to edit mode when edit button is clicked', async () => {
      const user = userEvent.setup();

      render(<EditableInput value="Test" onSave={mockOnSave} />);

      const editButton = screen.getByRole('button', { name: /редактировать/i });

      await user.click(editButton);

      const input = screen.getByRole('textbox', { name: /редактируемое поле/i });

      expect(input).toBeInTheDocument();
      expect(input).toHaveValue('Test');
    });

    it('should not switch to edit mode when disabled', async () => {
      render(<EditableInput value="Test" onSave={mockOnSave} disabled />);

      const input = screen.queryByRole('textbox');

      expect(input).not.toBeInTheDocument();
    });

    it('should focus and select input text when entering edit mode', async () => {
      const user = userEvent.setup();

      render(<EditableInput value="Test Value" onSave={mockOnSave} />);

      const editButton = screen.getByRole('button', { name: /редактировать/i });

      await user.click(editButton);

      const input = screen.getByRole('textbox') as HTMLInputElement;

      await waitFor(() => {
        expect(input).toHaveFocus();
      });
    });

    it('should show save and cancel buttons in edit mode', async () => {
      const user = userEvent.setup();

      render(<EditableInput value="Test" onSave={mockOnSave} />);

      const editButton = screen.getByRole('button', { name: /редактировать/i });

      await user.click(editButton);

      expect(screen.getByRole('button', { name: /сохранить/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /отменить/i })).toBeInTheDocument();
    });

    it('should display input with placeholder in edit mode', async () => {
      const user = userEvent.setup();

      render(<EditableInput value="" onSave={mockOnSave} placeholder="Enter text" />);

      const editButton = screen.getByRole('button', { name: /редактировать/i });

      await user.click(editButton);

      const input = screen.getByRole('textbox') as HTMLInputElement;

      expect(input).toHaveAttribute('placeholder', 'Enter text');
    });
  });

  describe('Saving', () => {
    it('should call onSave with new value when save button is clicked', async () => {
      const user = userEvent.setup();

      mockOnSave.mockResolvedValue(undefined);

      render(<EditableInput value="Old Value" onSave={mockOnSave} />);

      const editButton = screen.getByRole('button', { name: /редактировать/i });

      await user.click(editButton);

      const input = screen.getByRole('textbox');

      await user.clear(input);
      await user.type(input, 'New Value');

      const saveButton = screen.getByRole('button', { name: /сохранить/i });

      await user.click(saveButton);

      await waitFor(() => {
        expect(mockOnSave).toHaveBeenCalledWith('New Value');
      });
    });

    it('should call onSave when Enter key is pressed', async () => {
      const user = userEvent.setup();

      mockOnSave.mockResolvedValue(undefined);

      render(<EditableInput value="Old Value" onSave={mockOnSave} />);

      const editButton = screen.getByRole('button', { name: /редактировать/i });

      await user.click(editButton);

      const input = screen.getByRole('textbox');

      await user.clear(input);
      await user.type(input, 'New Value{Enter}');

      await waitFor(() => {
        expect(mockOnSave).toHaveBeenCalledWith('New Value');
      });
    });

    it('should exit edit mode after successful save', async () => {
      const user = userEvent.setup();

      mockOnSave.mockResolvedValue(undefined);

      const { rerender } = render(<EditableInput value="Old Value" onSave={mockOnSave} />);

      const editButton = screen.getByRole('button', { name: /редактировать/i });

      await user.click(editButton);

      const input = screen.getByRole('textbox');

      await user.type(input, ' Updated');

      const saveButton = screen.getByRole('button', { name: /сохранить/i });

      await user.click(saveButton);

      await waitFor(() => {
        expect(mockOnSave).toHaveBeenCalledWith('Old Value Updated');
        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
      });

      rerender(<EditableInput value="Old Value Updated" onSave={mockOnSave} />);
      expect(screen.getByText('Old Value Updated')).toBeInTheDocument();
    });

    it('should handle async onSave', async () => {
      const user = userEvent.setup();
      let resolveSave: () => void;
      const asyncOnSave = jest.fn(
        () =>
          new Promise<void>((resolve) => {
            resolveSave = resolve;
          }),
      );

      render(<EditableInput value="Test" onSave={asyncOnSave} />);

      const editButton = screen.getByRole('button', { name: /редактировать/i });

      await user.click(editButton);

      const input = screen.getByRole('textbox');

      await user.type(input, ' Updated');

      const saveButton = screen.getByRole('button', { name: /сохранить/i });

      await user.click(saveButton);

      expect(screen.getByRole('textbox')).toBeInTheDocument();

      resolveSave!();

      await waitFor(() => {
        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
      });
    });
  });

  describe('Canceling', () => {
    it('should call onCancel when cancel button is clicked', async () => {
      const user = userEvent.setup();

      render(<EditableInput value="Original" onSave={mockOnSave} onCancel={mockOnCancel} />);

      const editButton = screen.getByRole('button', { name: /редактировать/i });

      await user.click(editButton);

      const input = screen.getByRole('textbox');

      await user.type(input, ' Changed');

      const cancelButton = screen.getByRole('button', { name: /отменить/i });

      await user.click(cancelButton);

      expect(mockOnCancel).toHaveBeenCalled();
      expect(mockOnSave).not.toHaveBeenCalled();
    });

    it('should restore original value when canceling', async () => {
      const user = userEvent.setup();

      render(<EditableInput value="Original" onSave={mockOnSave} />);

      const editButton = screen.getByRole('button', { name: /редактировать/i });

      await user.click(editButton);

      const input = screen.getByRole('textbox');

      await user.clear(input);
      await user.type(input, 'Changed');

      const cancelButton = screen.getByRole('button', { name: /отменить/i });

      await user.click(cancelButton);

      await waitFor(() => {
        expect(screen.getByText('Original')).toBeInTheDocument();
        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
      });
    });

    it('should exit edit mode when Escape key is pressed', async () => {
      const user = userEvent.setup();

      render(<EditableInput value="Test" onSave={mockOnSave} />);

      const editButton = screen.getByRole('button', { name: /редактировать/i });

      await user.click(editButton);

      const input = screen.getByRole('textbox');

      fireEvent.keyDown(input, { key: 'Escape', code: 'Escape' });

      await waitFor(() => {
        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
      });
    });

    it('should not call onCancel if not provided when canceling', async () => {
      const user = userEvent.setup();

      render(<EditableInput value="Test" onSave={mockOnSave} />);

      const editButton = screen.getByRole('button', { name: /редактировать/i });

      await user.click(editButton);

      const cancelButton = screen.getByRole('button', { name: /отменить/i });

      await user.click(cancelButton);

      await waitFor(() => {
        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
      });
    });
  });

  describe('Value updates', () => {
    it('should update displayed value when value prop changes', () => {
      const { rerender } = render(<EditableInput value="Initial" onSave={mockOnSave} />);

      expect(screen.getByText('Initial')).toBeInTheDocument();

      rerender(<EditableInput value="Updated" onSave={mockOnSave} />);
      expect(screen.getByText('Updated')).toBeInTheDocument();
    });

    it('should update input value when value prop changes in edit mode', async () => {
      const user = userEvent.setup();
      const { rerender } = render(<EditableInput value="Initial" onSave={mockOnSave} />);

      const editButton = screen.getByRole('button', { name: /редактировать/i });

      await user.click(editButton);

      rerender(<EditableInput value="Updated" onSave={mockOnSave} />);

      const input = screen.getByRole('textbox') as HTMLInputElement;

      expect(input).toHaveValue('Updated');
    });
  });

  describe('Accessibility', () => {
    it('should have proper aria-labels', async () => {
      const user = userEvent.setup();

      render(<EditableInput value="Test" onSave={mockOnSave} />);

      expect(screen.getByRole('button', { name: /редактировать/i })).toBeInTheDocument();

      const editButton = screen.getByRole('button', { name: /редактировать/i });

      await user.click(editButton);

      expect(screen.getByRole('textbox', { name: /редактируемое поле/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /сохранить/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /отменить/i })).toBeInTheDocument();
    });
  });

  describe('Edge cases', () => {
    it('should handle empty string value', () => {
      render(<EditableInput value="" onSave={mockOnSave} placeholder="Placeholder" />);
      expect(screen.getByText('Placeholder')).toBeInTheDocument();
    });

    it('should handle very long text with ellipsis', () => {
      const longText = 'A'.repeat(1000);

      render(<EditableInput value={longText} onSave={mockOnSave} />);
      const textElement = screen.getByText(longText);

      expect(textElement).toHaveClass('overflow-hidden', 'text-ellipsis', 'whitespace-nowrap');
    });

    it('should handle special characters in value', async () => {
      const user = userEvent.setup();

      mockOnSave.mockResolvedValue(undefined);

      render(<EditableInput value={'Test & < > " \''} onSave={mockOnSave} />);

      const editButton = screen.getByRole('button', { name: /редактировать/i });

      await user.click(editButton);

      const input = screen.getByRole('textbox');

      await user.clear(input);
      await user.type(input, 'New & < > " \'');

      const saveButton = screen.getByRole('button', { name: /сохранить/i });

      await user.click(saveButton);

      await waitFor(() => {
        expect(mockOnSave).toHaveBeenCalledWith('New & < > " \'');
      });
    });
  });
});
