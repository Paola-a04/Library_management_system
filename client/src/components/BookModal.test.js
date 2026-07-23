import { render, screen, fireEvent } from '@testing-library/react';
import BookModal from './BookModal';

describe('BookModal', () => {
  const noop = () => {};

  test('renders "Add a book" with empty fields and no Delete button when no book is passed', () => {
    render(<BookModal onClose={noop} onSave={noop} onDelete={noop} saving={false} />);

    expect(screen.getByText('Add a book')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Title')).toHaveValue('');
    expect(screen.queryByText('Delete')).not.toBeInTheDocument();
  });

  test('renders "Edit book" and pre-fills fields when a book is passed', () => {
    const book = {
      id: 1,
      title: 'Dune',
      author: 'Frank Herbert',
      genre: 'Sci-Fi',
      status: 'reading',
      price: 12.99,
      pages: 412,
    };
    render(<BookModal book={book} onClose={noop} onSave={noop} onDelete={noop} saving={false} />);

    expect(screen.getByText('Edit book')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Title')).toHaveValue('Dune');
    expect(screen.getByPlaceholderText('Author')).toHaveValue('Frank Herbert');
    expect(screen.getByText('Delete')).toBeInTheDocument();
  });

  test('shows a validation error and does not call onSave when title/author are blank', () => {
    const onSave = jest.fn();
    render(<BookModal onClose={noop} onSave={onSave} onDelete={noop} saving={false} />);

    fireEvent.click(screen.getByText('Add book'));

    expect(screen.getByText('Title and author are required.')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  test('calls onSave with the filled-in form once title and author are present', () => {
    const onSave = jest.fn();
    render(<BookModal onClose={noop} onSave={onSave} onDelete={noop} saving={false} />);

    fireEvent.change(screen.getByPlaceholderText('Title'), { target: { value: 'Foundation' } });
    fireEvent.change(screen.getByPlaceholderText('Author'), { target: { value: 'Isaac Asimov' } });
    fireEvent.click(screen.getByText('Add book'));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Foundation', author: 'Isaac Asimov', status: 'want_to_read' })
    );
  });

  test('clicking Delete in edit mode calls onDelete with the book id', () => {
    const onDelete = jest.fn();
    const book = { id: 42, title: 'Dune', author: 'Frank Herbert', status: 'reading' };
    render(<BookModal book={book} onClose={noop} onSave={noop} onDelete={onDelete} saving={false} />);

    fireEvent.click(screen.getByText('Delete'));

    expect(onDelete).toHaveBeenCalledWith(42);
  });

  test('clicking Cancel calls onClose without saving', () => {
    const onClose = jest.fn();
    const onSave = jest.fn();
    render(<BookModal onClose={onClose} onSave={onSave} onDelete={noop} saving={false} />);

    fireEvent.click(screen.getByText('Cancel'));

    expect(onClose).toHaveBeenCalled();
    expect(onSave).not.toHaveBeenCalled();
  });

  test('disables the save/cancel/delete buttons while saving', () => {
    const book = { id: 1, title: 'Dune', author: 'Frank Herbert', status: 'reading' };
    render(<BookModal book={book} onClose={noop} onSave={noop} onDelete={noop} saving={true} />);

    expect(screen.getByText('Saving…')).toBeDisabled();
    expect(screen.getByText('Cancel')).toBeDisabled();
    expect(screen.getByText('Delete')).toBeDisabled();
  });
});