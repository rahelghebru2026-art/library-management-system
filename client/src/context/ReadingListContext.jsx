import {
  createContext,
  useContext,
  useEffect,
  useReducer,
} from 'react';

// Create the context
const ReadingListContext = createContext(null);

// Restore reading list from localStorage
function getInitialReadingList() {
  try {
    const savedList = localStorage.getItem('readingList');
    return savedList ? JSON.parse(savedList) : [];
  } catch (error) {
    console.error('Unable to restore reading list:', error);
    return [];
  }
}

// Reducer handles reading list actions
function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const alreadyExists = state.some(
        book => book.id === action.payload.id,
      );

      if (alreadyExists) {
        return state;
      }

      return [...state, action.payload];
    }

    case 'REMOVE_BOOK':
      return state.filter(
        book => book.id !== action.payload,
      );

    case 'CLEAR_LIST':
      return [];

    default:
      return state;
  }
}

// Provider makes reading list available to components
export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    getInitialReadingList,
  );

  // Persist changes to localStorage
  useEffect(() => {
    localStorage.setItem(
      'readingList',
      JSON.stringify(readingList),
    );
  }, [readingList]);

  function addBook(book) {
    dispatch({
      type: 'ADD_BOOK',
      payload: book,
    });
  }

  function removeBook(bookId) {
    dispatch({
      type: 'REMOVE_BOOK',
      payload: bookId,
    });
  }

  function clearList() {
    dispatch({
      type: 'CLEAR_LIST',
    });
  }

  return (
    <ReadingListContext.Provider
      value={{
        readingList,
        addBook,
        removeBook,
        clearList,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

// Custom hook to access reading list
export function useReadingList() {
  const context = useContext(ReadingListContext);

  if (!context) {
    throw new Error(
      'useReadingList must be used inside ReadingListProvider',
    );
  }

  return context;
}