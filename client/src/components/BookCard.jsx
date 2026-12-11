import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function BookCard({ book }) {
  const { readingList, addBook, removeBook } = useReadingList();

  const isInReadingList = readingList.some(
    (savedBook) => savedBook.id === book.id,
  );

  function handleReadingList() {
    if (isInReadingList) {
      removeBook(book.id);
    } else {
      addBook(book);
    }
  }

  return (
    <article className="book-card">
      <div className="book-cover">
        <span>📚</span>
      </div>

      <div className="book-info">
        <h3>{book.title}</h3>

        <p className="book-author">
          By {book.author}
        </p>

        <p className="book-genre">
          {book.genre?.name || 'Uncategorized'}
        </p>

        <Link
          to={`/books/${book.id}`}
          className="details-link"
        >
          View Details
        </Link>

        <button
          type="button"
          className="reading-list-button"
          onClick={handleReadingList}
        >
          {isInReadingList
            ? 'Remove from Reading List'
            : 'Add to Reading List'}
        </button>
      </div>
    </article>
  );
}

export default BookCard;