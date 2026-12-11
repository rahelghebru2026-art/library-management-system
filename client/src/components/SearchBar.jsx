import { useEffect, useState } from 'react';

function SearchBar({ onSearch }) {
  const [input, setInput] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(input.trim());
    }, 400);

    return () => {
      clearTimeout(timer);
    };
  }, [input, onSearch]);

  return (
    <div className="search-container">
      <input
        type="text"
        placeholder="Search books by title or author..."
        value={input}
        onChange={(event) => setInput(event.target.value)}
        aria-label="Search books by title or author"
      />

      <button type="button" onClick={() => onSearch(input.trim())}>
        Search
      </button>
    </div>
  );
}

export default SearchBar;