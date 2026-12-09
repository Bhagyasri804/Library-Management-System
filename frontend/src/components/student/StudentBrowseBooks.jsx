import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { BookOpen, Clock, CheckCircle, AlertTriangle, RefreshCw, Heart } from 'lucide-react';
import ClearableSearchInput from '../ClearableSearchInput';
import CopyIsbnButton from '../CopyIsbnButton';

export default function StudentBrowseBooks({ onActionCompleted }) {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [favoriteBookIds, setFavoriteBookIds] = useState(() => {
    try {
      const savedIds = window.localStorage.getItem('studentFavoriteBookIds');
      const parsedIds = savedIds ? JSON.parse(savedIds) : [];
      return Array.isArray(parsedIds)
        ? [...new Set(parsedIds
          .filter((id) => typeof id === 'string' || typeof id === 'number')
          .map(String))]
        : [];
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [bookFilter, setBookFilter] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('DEFAULT');
  const [reservingId, setReservingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [favoriteStorageError, setFavoriteStorageError] = useState('');

  const fetchBooksAndCategories = async () => {
    try {
      setLoading(true);
      const [booksData, categoriesData] = await Promise.all([
        api.getStudentBooks(search, selectedCategory),
        api.getCategories().catch(() => []),
      ]);
      setBooks(booksData);
      setCategories(categoriesData);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to load catalog');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBooksAndCategories();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, selectedCategory]);

  const visibleBooks = books.filter(
    (book) => bookFilter === 'ALL' || favoriteBookIds.includes(String(book.id)),
  );
  const displayedBooks = [...visibleBooks];
  const getAvailableCopies = (book) => {
    const copies = Number(book.availableCopies);
    return Number.isFinite(copies) ? copies : 0;
  };
  if (sortOrder === 'TITLE_ASC') {
    displayedBooks.sort((a, b) => String(a.title ?? '').localeCompare(String(b.title ?? ''), undefined, { sensitivity: 'base' }));
  } else if (sortOrder === 'TITLE_DESC') {
    displayedBooks.sort((a, b) => String(b.title ?? '').localeCompare(String(a.title ?? ''), undefined, { sensitivity: 'base' }));
  } else if (sortOrder === 'MOST_AVAILABLE') {
    displayedBooks.sort((a, b) => getAvailableCopies(b) - getAvailableCopies(a));
  } else if (sortOrder === 'LEAST_AVAILABLE') {
    displayedBooks.sort((a, b) => getAvailableCopies(a) - getAvailableCopies(b));
  }

  const toggleFavorite = (bookId) => {
    const id = String(bookId);
    const nextFavoriteIds = favoriteBookIds.includes(id)
      ? favoriteBookIds.filter((favoriteId) => favoriteId !== id)
      : [...favoriteBookIds, id];

    setFavoriteBookIds(nextFavoriteIds);
    try {
      window.localStorage.setItem('studentFavoriteBookIds', JSON.stringify(nextFavoriteIds));
      setFavoriteStorageError('');
    } catch {
      setFavoriteStorageError('Unable to save favourites in this browser.');
    }
  };

  const handleReserve = async (book) => {
    if (!window.confirm(`Would you like to reserve "${book.title}"?\nYou will be notified when a copy is returned.`)) {
      return;
    }

    try {
      setReservingId(book.id);
      setErrorMessage('');
      setSuccessMessage('');

      await api.reserveBook(book.id);
      setSuccessMessage(`Successfully reserved "${book.title}". You can track it under My Reservations.`);
      fetchBooksAndCategories();
      if (onActionCompleted) {
        onActionCompleted();
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to reserve book');
    } finally {
      setReservingId(null);
    }
  };

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2>Browse Books Catalog</h2>
          <p className="section-subtitle">Search our library collection, check live availability, and reserve out-of-stock titles</p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={fetchBooksAndCategories}
          disabled={loading}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <RefreshCw size={16} className={loading ? 'spin' : ''} />
          Refresh
        </button>
      </div>

      {successMessage && (
        <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <CheckCircle size={20} />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <AlertTriangle size={20} />
          <span>{errorMessage}</span>
        </div>
      )}

      {favoriteStorageError && (
        <div className="alert alert-danger" role="alert">
          <AlertTriangle size={20} />
          <span>{favoriteStorageError}</span>
        </div>
      )}

      {/* Search and Filters */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <ClearableSearchInput
            placeholder="Search books by title, author, ISBN..."
            ariaLabel="Search books by title, author, or ISBN"
            value={search}
            onChange={setSearch}
            inputClassName="input-field"
            inputStyle={{ paddingLeft: '38px' }}
            wrapperStyle={{ flex: 1, minWidth: '260px' }}
          />
          <div style={{ flex: '1 1 180px', minWidth: 0 }}>
            <label className="sr-only" htmlFor="book-category-filter">
              Filter by category
            </label>
            <select
              id="book-category-filter"
              className="input-field"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div style={{ flex: '1 1 180px', minWidth: 0 }}>
            <label className="sr-only" htmlFor="book-sort-order">Sort books</label>
            <select
              id="book-sort-order"
              className="input-field"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
            >
              <option value="DEFAULT">Default Order</option>
              <option value="TITLE_ASC">Title: A–Z</option>
              <option value="TITLE_DESC">Title: Z–A</option>
              <option value="MOST_AVAILABLE">Most Available Copies</option>
              <option value="LEAST_AVAILABLE">Least Available Copies</option>
            </select>
          </div>
        </div>
        <div className="book-browser-filter-footer">
          <div className="book-browser-filter-tabs" role="group" aria-label="Filter books">
            <button
              type="button"
              className={`btn btn-sm ${bookFilter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
              aria-pressed={bookFilter === 'ALL'}
              onClick={() => setBookFilter('ALL')}
            >
              All Books
            </button>
            <button
              type="button"
              className={`btn btn-sm ${bookFilter === 'FAVOURITES' ? 'btn-primary' : 'btn-secondary'}`}
              aria-pressed={bookFilter === 'FAVOURITES'}
              onClick={() => setBookFilter('FAVOURITES')}
            >
              Favourites ({favoriteBookIds.length})
            </button>
          </div>
          <div className="book-browser-count" role="status" aria-live="polite">
            {bookFilter === 'FAVOURITES'
              ? `Showing ${displayedBooks.length} of ${favoriteBookIds.length} favourite book${favoriteBookIds.length === 1 ? '' : 's'}`
              : displayedBooks.length === 0
                ? 'No books found'
                : `Showing ${displayedBooks.length} book${displayedBooks.length !== 1 ? 's' : ''}`}
          </div>
        </div>
      </div>

      {/* Books Table / Cards */}
      <div className="card table-container">
        {loading && books.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
            <RefreshCw size={32} className="spin" style={{ margin: '0 auto 1rem auto' }} />
            <p>Loading library catalog...</p>
          </div>
        ) : bookFilter === 'FAVOURITES' && visibleBooks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
            <Heart size={44} aria-hidden="true" style={{ color: '#f87171', marginBottom: '1rem' }} />
            <p style={{ fontWeight: 600, fontSize: '1.1rem' }}>No favourite books found</p>
            <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
              {favoriteBookIds.length === 0
                ? 'Tap the heart beside a book title to add it to your favourites.'
                : 'No favourites match your current search or category. Try adjusting those filters.'}
            </p>
          </div>
        ) : books.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
            <BookOpen size={44} style={{ color: '#cbd5e1', marginBottom: '1rem' }} />
            <p style={{ fontWeight: 600, fontSize: '1.1rem' }}>No books found</p>
            <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
              {search || selectedCategory ? 'Try adjusting your search filters.' : 'The library catalog is currently empty.'}
            </p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Book Title & Author</th>
                <th>Category</th>
                <th>ISBN</th>
                <th>Availability</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayedBooks.map((book) => {
                const isOutOfStock = book.availableCopies <= 0;
                const isFavorite = favoriteBookIds.includes(String(book.id));
                return (
                  <tr key={book.id}>
                    <td>
                      <div className="book-title-with-favorite">
                        <div style={{ fontWeight: 600, color: '#0f172a' }}>{book.title}</div>
                        <button
                          type="button"
                          className={`book-favorite-button ${isFavorite ? 'is-favorite' : ''}`}
                          aria-label={`${isFavorite ? 'Remove' : 'Add'} ${book.title} ${isFavorite ? 'from' : 'to'} favourites`}
                          aria-pressed={isFavorite}
                          title={isFavorite ? 'Remove from favourites' : 'Add to favourites'}
                          onClick={() => toggleFavorite(book.id)}
                        >
                          <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#64748b' }}>by {book.author}</div>
                      {book.description && (
                        <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '3px', maxWidth: '420px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {book.description}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="badge badge-secondary">
                        {book.categoryName || 'Uncategorized'}
                      </span>
                    </td>
                    <td>
                      <code style={{ fontSize: '0.8rem', background: '#f1f5f9', padding: '2px 5px', borderRadius: '3px' }}>
                        {book.isbn}
                      </code>
                      <CopyIsbnButton isbn={book.isbn} />
                    </td>
                    <td>
                      {isOutOfStock ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span className="badge badge-danger">Out of Stock</span>
                          <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>0 of {book.totalCopies} copies</span>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span className="badge badge-success">Available</span>
                          <span style={{ fontSize: '0.78rem', color: '#16a34a', fontWeight: 500 }}>
                            {book.availableCopies} {book.availableCopies === 1 ? 'copy' : 'copies'} available
                          </span>
                        </div>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {isOutOfStock ? (
                        <button
                          className="btn btn-secondary"
                          style={{ 
                            fontSize: '0.825rem', 
                            padding: '0.45rem 0.85rem', 
                            display: 'inline-flex', 
                            alignItems: 'center', 
                            gap: '5px',
                            backgroundColor: 'var(--secondary-light)',
                            color: 'var(--secondary-strong)',
                            border: '1px solid var(--secondary-border)'
                          }}
                          disabled={reservingId === book.id}
                          onClick={() => handleReserve(book)}
                          title="Reserve this book to be notified when available"
                        >
                          <Clock size={14} />
                          {reservingId === book.id ? 'Reserving...' : 'Reserve Book'}
                        </button>
                      ) : (
                        <span 
                          style={{ 
                            fontSize: '0.82rem', 
                            color: '#16a34a', 
                            display: 'inline-flex', 
                            alignItems: 'center', 
                            gap: '4px',
                            fontWeight: 500
                          }}
                        >
                          <CheckCircle size={14} />
                          Visit desk to borrow
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
