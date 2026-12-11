import { useEffect, useState } from 'react';
import BookCard from './BookCard';

function BookGrid({ search, genreId }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      try {
        setLoading(true);
        setError('');

        const params = new URLSearchParams();

        if (search) {
          params.append('search', search);
        }

        if (genreId) {
          params.append('genreId', genreId);
        }

        const queryString = params.toString();

        const apiUrl = import.meta.env.VITE_API_URL;

        const response = await fetch(
          `${apiUrl}/books${queryString ? `?${queryString}` : ''}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error('Unable to retrieve books. Please try again.');
        }

        const result = await response.json();

        // The NestJS API returns a paginated object containing data.
        setBooks(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Something went wrong.');
          setBooks([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBooks();

    return () => {
      controller.abort();
    };
  }, [search, genreId]);

  if (loading) {
    return <p className="status-message">Loading books...</p>;
  }

  if (error) {
    return (
      <p className="error-message" role="alert">
        {error}
      </p>
    );
  }

  if (books.length === 0) {
    return (
      <p className="status-message">
        No books found. Try another search or genre.
      </p>
    );
  }

  return (
    <section className="book-grid">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </section>
  );
}

export default BookGrid;