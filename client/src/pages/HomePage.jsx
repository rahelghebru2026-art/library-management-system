import { useEffect, useState } from 'react';

import BookGrid from '../components/BookGrid';
import SearchBar from '../components/SearchBar';

function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');

  const [genres, setGenres] = useState([]);
  const [genreError, setGenreError] = useState('');

  useEffect(() => {
    async function fetchGenres() {
      try {
        const apiUrl = import.meta.env.VITE_API_URL;

        const response = await fetch(`${apiUrl}/genres`);

        if (!response.ok) {
          throw new Error('Unable to load genres.');
        }

        const result = await response.json();

        setGenres(Array.isArray(result) ? result : []);
      } catch (err) {
        setGenreError(err.message);
      }
    }

    fetchGenres();
  }, []);

  return (
    <div className="home-page">
      <header className="site-header">
        <h1>My Library</h1>
        <p>Discover your next favorite book.</p>
      </header>

      <main className="catalog-container">
        <section className="catalog-heading">
          <h2>Explore Our Collection</h2>

          <SearchBar onSearch={setSearch} />

          <div className="filter-container">
            <label htmlFor="genre-filter">
              Filter by genre:
            </label>

            <select
              id="genre-filter"
              value={genreId}
              onChange={(event) => setGenreId(event.target.value)}
            >
              <option value="">All Genres</option>

              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                </option>
              ))}
            </select>

            {genreError && (
              <p className="error-message">{genreError}</p>
            )}
          </div>
        </section>

        <BookGrid search={search} genreId={genreId} />
      </main>
    </div>
  );
}

export default HomePage;