import { render, screen, fireEvent } from '@testing-library/react';
import BookSpine from './BookSpine';

describe('BookSpine', () => {
  const book = { id: 1, title: 'Dune', author: 'Frank Herbert', status: 'reading', price: 12.99 };

  test('renders the title, author, and status label', () => {
    render(<BookSpine book={book} onClick={() => {}} />);

    expect(screen.getByText('Dune')).toBeInTheDocument();
    expect(screen.getByText('Frank Herbert')).toBeInTheDocument();
    expect(screen.getByText(/Reading/)).toBeInTheDocument();
  });

  test('shows the price in the badge when present', () => {
    render(<BookSpine book={book} onClick={() => {}} />);
    expect(screen.getByText(/\$12\.99/)).toBeInTheDocument();
  });

  test('omits the price from the badge when price is null', () => {
    const bookNoPrice = { id: 2, title: 'Foundation', author: 'Isaac Asimov', status: 'want_to_read', price: null };
    render(<BookSpine book={bookNoPrice} onClick={() => {}} />);
    expect(screen.queryByText(/\$/)).not.toBeInTheDocument();
  });

  test('calls onClick with the book when clicked', () => {
    const onClick = jest.fn();
    render(<BookSpine book={book} onClick={onClick} />);

    fireEvent.click(screen.getByRole('button'));

    expect(onClick).toHaveBeenCalledWith(book);
  });
});