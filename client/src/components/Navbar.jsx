import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function Navbar() {
  const { readingList } = useReadingList();

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">My Library</Link>
      </div>

      <div className="navbar-links">
        <Link to="/">Home</Link>

        <Link to="/reading-list">
          My Reading List ({readingList.length})
        </Link>

        <Link to="/login">
          Login
        </Link>

        <Link to="/register">
          Register
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;