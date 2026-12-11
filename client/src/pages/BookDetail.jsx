import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

function BookDetail() {
  const { id } = useParams();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBook() {
      try {
        setLoading(true);
        setError('');

        const apiUrl = import.meta.env.VITE_API_URL;

        const response = await fetch(`${apiUrl}/books/${id}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Book not found.');
          }

          throw new Error('Unable to retrieve book details.');
        }

        const result = await response.json();

        setBook(result);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBook();

    return () => {
      controller.abort();
    };
  }, [id]);

  if (loading) {
    return <p className="status-message">Loading book details...</p>;
  }

  if (error) {
    return (
      <main className="detail-container">
        <p className="error-message" role="alert">
          {error}
        </p>

        <Link to="/">Back to Library</Link>
      </main>
    );
  }

  if (!book) {
    return <p className="status-message">Book not found.</p>;
  }

  return (
    <main className="detail-container">
      <Link to="/" className="back-link">
        ← Back to Library
      </Link>

      <article className="book-detail">
        <div className="detail-cover">
          <span>📚</span>
        </div>

        <div className="detail-information">
          <h1>{book.title}</h1>

          <p>
            <strong>Author:</strong> {book.author}
          </p>

          <p>
            <strong>Genre:</strong>{' '}
            {book.genre?.name || 'Not specified'}
          </p>

          <p>
            <strong>ISBN:</strong> {book.isbn || 'Not available'}
          </p>

          <p>
            <strong>Published Year:</strong>{' '}
            {book.publishedYear || 'Not available'}
          </p>

          <p>
            <strong>Total Copies:</strong> {book.totalCopies ?? 'Not available'}
          </p>
        </div>
      </article>
    </main>
  );
}

export default BookDetail;