import React, { useEffect, useState } from 'react';
import { BookMarked, BookOpen, AlertTriangle, DollarSign, Clock, ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';
import CurrentDate from '../CurrentDate';

function chooseRandomBook(books, excludedBookId) {
  const alternatives = books.filter((book) => book.id !== excludedBookId);
  const choices = alternatives.length > 0 ? alternatives : books;
  return choices[Math.floor(Math.random() * choices.length)] || null;
}

export default function StudentOverview({ stats, loading, onNavigate }) {
  const [books, setBooks] = useState([]);
  const [featuredBook, setFeaturedBook] = useState(null);
  const [discoveredCount, setDiscoveredCount] = useState(1);
  const [bookLoading, setBookLoading] = useState(true);
  const [bookError, setBookError] = useState(false);
  const [catalogReload, setCatalogReload] = useState(0);

  useEffect(() => {
    let isActive = true;

    const fetchBooks = async () => {
      setBookLoading(true);
      setBookError(false);
      try {
        const data = await api.getStudentBooks();
        if (isActive) {
          const catalog = Array.isArray(data) ? data : [];
          setBooks(catalog);
          setFeaturedBook(chooseRandomBook(catalog));
        }
      } catch {
        if (isActive) {
          setBooks([]);
          setFeaturedBook(null);
          setBookError(true);
        }
      } finally {
        if (isActive) setBookLoading(false);
      }
    };

    fetchBooks();
    return () => {
      isActive = false;
    };
  }, [catalogReload]);

  const handleDiscoverAnotherBook = () => {
    if (!featuredBook) return;

    const nextBook = chooseRandomBook(books, featuredBook.id);
    if (!nextBook || nextBook.id === featuredBook.id) return;

    setFeaturedBook(nextBook);
    setDiscoveredCount((count) => count + 1);
  };

  const localHour = new Date().getHours();
  const timeGreeting = localHour >= 5 && localHour < 12
    ? 'Good Morning'
    : localHour < 17 && localHour >= 12
      ? 'Good Afternoon'
      : localHour < 21 && localHour >= 17
        ? 'Good Evening'
        : 'Good Night';

  const copyTotals = books.reduce((totals, book) => {
    const total = Number(book.totalCopies);
    const available = Number(book.availableCopies);
    totals.total += Number.isFinite(total) ? total : 0;
    totals.available += Number.isFinite(available) ? available : 0;
    return totals;
  }, { total: 0, available: 0 });
  const borrowedCopies = copyTotals.total - copyTotals.available;
  const availabilityPercentage = copyTotals.total > 0
    ? (copyTotals.available / copyTotals.total) * 100
    : 0;
  const availabilityProgress = Math.min(100, Math.max(0, availabilityPercentage));
  const rawFeaturedAvailableCopies = featuredBook?.availableCopies;
  const featuredAvailableCopies = Number(rawFeaturedAvailableCopies);
  const hasValidFeaturedAvailability = rawFeaturedAvailableCopies !== null
    && rawFeaturedAvailableCopies !== undefined
    && rawFeaturedAvailableCopies !== ''
    && Number.isFinite(featuredAvailableCopies)
    && featuredAvailableCopies >= 0;
  const featuredBookIsAvailable = hasValidFeaturedAvailability && featuredAvailableCopies > 0;
  const featuredBookStockWarning = hasValidFeaturedAvailability && featuredAvailableCopies === 1
    ? 'Almost Gone – Only 1 copy left!'
    : hasValidFeaturedAvailability && featuredAvailableCopies === 2
      ? 'Limited Stock – Only 2 copies left!'
      : null;

  if (loading) {
    return (
      <div className="section-container">
        <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
          Loading your student dashboard...
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Currently Borrowed',
      value: stats?.currentlyBorrowedCount ?? 0,
      icon: BookMarked,
      color: 'var(--primary)',
      bg: 'var(--primary-light)',
      targetTab: 'borrowed',
      hint: 'Books currently with you',
    },
    {
      title: 'Available in Library',
      value: stats?.availableBooksCount ?? 0,
      icon: BookOpen,
      color: '#10b981',
      bg: '#ecfdf5',
      targetTab: 'browse',
      hint: 'Copies ready to borrow',
    },
    {
      title: 'Overdue Books',
      value: stats?.overdueBooksCount ?? 0,
      icon: AlertTriangle,
      color: stats?.overdueBooksCount > 0 ? '#dc2626' : '#64748b',
      bg: stats?.overdueBooksCount > 0 ? '#fef2f2' : '#f8fafc',
      targetTab: 'borrowed',
      hint: stats?.overdueBooksCount > 0 ? 'Requires immediate return' : 'All loans on schedule',
    },
    {
      title: 'Outstanding Fines',
      value: `$${(stats?.outstandingFines ?? 0).toFixed(2)}`,
      icon: DollarSign,
      color: stats?.outstandingFines > 0 ? '#b91c1c' : '#059669',
      bg: stats?.outstandingFines > 0 ? '#fff1f2' : '#f0fdf4',
      targetTab: 'fines',
      hint: stats?.outstandingFines > 0 ? 'Payable at library helpdesk' : 'No pending dues',
    },
    {
      title: 'Active Reservations',
      value: stats?.activeReservationsCount ?? 0,
      icon: Clock,
      color: 'var(--secondary)',
      bg: 'var(--secondary-light)',
      targetTab: 'reservations',
      hint: 'Reserved unavailable books',
    },
  ];

  return (
    <div className="section-container">
      {/* Welcome Banner */}
      <div 
        style={{ 
          background: 'linear-gradient(135deg, var(--primary-hover) 0%, var(--secondary-strong) 100%)',
          borderRadius: '14px', 
          padding: '2rem', 
          color: 'white',
          marginBottom: '2rem',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.85 }}>
              Student Portal
            </span>
            <CurrentDate className="current-date-light" />
            <h1 style={{ margin: '0.4rem 0', fontSize: '1.8rem', fontWeight: 700 }}>
              {timeGreeting}, {stats?.studentName || 'Student'}! 👋
            </h1>
            <p style={{ margin: 0, opacity: 0.9, fontSize: '0.95rem' }}>
              Explore the library catalog, track your borrowed books, manage reservations, and check fines.
            </p>
          </div>
          <button
            className="btn"
            style={{ 
              backgroundColor: 'white', 
              color: 'var(--primary-hover)',
              fontWeight: 600, 
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              borderRadius: '8px'
            }}
            onClick={() => onNavigate('browse')}
          >
            <BookOpen size={17} />
            <span>Browse Library Catalog</span>
          </button>
        </div>
      </div>

      {stats?.overdueBooksCount > 0 && (
        <section className="overdue-books-banner" aria-labelledby="overdue-books-heading">
          <span className="overdue-books-icon" aria-hidden="true">
            <AlertTriangle size={22} />
          </span>
          <div className="overdue-books-message">
            <h2 id="overdue-books-heading">Overdue books need your attention</h2>
            <p>
              You have {stats.overdueBooksCount} overdue {stats.overdueBooksCount === 1 ? 'book' : 'books'}.
              Please return them as soon as possible.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary overdue-books-action"
            onClick={() => onNavigate('borrowed')}
          >
            View Overdue Books
          </button>
        </section>
      )}

      <section className="daily-book-card" aria-labelledby="daily-book-heading" aria-live="polite">
        <div className="daily-book-art" aria-hidden="true">
          <BookOpen size={42} strokeWidth={1.6} />
          <span>DAILY PICK</span>
        </div>
        <div className="daily-book-content">
          <div className="daily-book-heading">
            <div>
              <p className="daily-book-eyebrow">A title picked from the collection</p>
              <h2 id="daily-book-heading">Random Book of the Day</h2>
            </div>
          </div>

          {bookLoading ? (
            <p className="daily-book-message" role="status">
              <RefreshCw size={17} className="spin" /> Selecting a book...
            </p>
          ) : bookError ? (
            <div className="daily-book-message-block">
              <p className="daily-book-message">Today's book could not be loaded.</p>
              <button className="btn btn-secondary" onClick={() => setCatalogReload((previous) => previous + 1)}>
                <RefreshCw size={16} />
                <span>Try Again</span>
              </button>
            </div>
          ) : !featuredBook ? (
            <p className="daily-book-message">No books are available in the catalog yet.</p>
          ) : (
            <>
              <div className="daily-book-details">
                <div className="daily-book-main">
                  <h3>{featuredBook.title}</h3>
                  <p>by {featuredBook.author}</p>
                </div>
                <dl className="daily-book-metadata">
                  <div>
                    <dt>Category</dt>
                    <dd>{featuredBook.categoryName || 'Uncategorized'}</dd>
                  </div>
                  <div>
                    <dt>ISBN</dt>
                    <dd>{featuredBook.isbn}</dd>
                  </div>
                  <div>
                    <dt>Availability</dt>
                    <dd className={featuredBookIsAvailable ? 'daily-book-available' : 'daily-book-unavailable'}>
                      {featuredBookIsAvailable ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
                      {featuredBookIsAvailable ? 'Available to borrow' : 'Currently unavailable'}
                    </dd>
                    {featuredBookStockWarning && (
                      <p className="daily-book-stock-warning" role="status">
                        <AlertTriangle size={14} aria-hidden="true" />
                        <span>{featuredBookStockWarning}</span>
                      </p>
                    )}
                  </div>
                </dl>
              </div>
              <div className="daily-book-actions">
                <button
                  className="btn btn-primary daily-book-action"
                  onClick={handleDiscoverAnotherBook}
                  disabled={books.length < 2}
                  title={books.length < 2 ? 'Add more books to discover another title' : undefined}
                >
                  <RefreshCw size={16} />
                  <span>Discover Another Book</span>
                </button>
                <p className="daily-book-counter" aria-live="polite" aria-atomic="true">
                  Books explored: <strong>{discoveredCount}</strong>
                </p>
              </div>
            </>
          )}
        </div>
      </section>

      <section className="card library-availability-overview" aria-labelledby="library-availability-heading">
        <div className="library-availability-heading">
          <h2 id="library-availability-heading">Library Availability Overview</h2>
        </div>
        <div className="library-availability-metrics">
          <div><span>Total Copies</span><strong>{copyTotals.total}</strong></div>
          <div><span>Available Copies</span><strong>{copyTotals.available}</strong></div>
          <div><span>Borrowed Copies</span><strong>{borrowedCopies}</strong></div>
          <div><span>Availability Percentage</span><strong>{availabilityPercentage.toFixed(1)}%</strong></div>
        </div>
        <div
          className="library-availability-progress"
          role="progressbar"
          aria-label="Library copy availability"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={availabilityProgress}
          aria-valuetext={`${availabilityPercentage.toFixed(1)}% of copies available`}
        >
          <div className="library-availability-progress-fill" style={{ width: `${availabilityProgress}%` }} />
        </div>
      </section>

      {/* Metrics Grid */}
      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="stat-card"
              onClick={() => onNavigate(card.targetTab)}
              style={{ cursor: 'pointer', transition: 'transform 0.15s ease, box-shadow 0.15s ease' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <p className="stat-label">{card.title}</p>
                  <h3 className="stat-value" style={{ color: card.color }}>{card.value}</h3>
                  <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '4px' }}>{card.hint}</p>
                </div>
                <div
                  className="stat-icon"
                  style={{ backgroundColor: card.bg, color: card.color }}
                >
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Action Shortcuts */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem', color: '#0f172a' }}>
          Quick Services
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
          <div
            onClick={() => onNavigate('browse')}
            style={{
              padding: '1rem',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#fafafa',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ padding: '8px', borderRadius: '6px', backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
                <BookOpen size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Search Catalog</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Find books & reserve</div>
              </div>
            </div>
            <ArrowRight size={16} color="#94a3b8" />
          </div>

          <div
            onClick={() => onNavigate('borrowed')}
            style={{
              padding: '1rem',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#fafafa',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ padding: '8px', borderRadius: '6px', backgroundColor: '#ecfdf5', color: '#10b981' }}>
                <BookMarked size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>My Borrowed Books</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Track due dates & returns</div>
              </div>
            </div>
            <ArrowRight size={16} color="#94a3b8" />
          </div>

          <div
            onClick={() => onNavigate('reservations')}
            style={{
              padding: '1rem',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#fafafa',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ padding: '8px', borderRadius: '6px', backgroundColor: 'var(--secondary-light)', color: 'var(--secondary)' }}>
                <Clock size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>My Reservations</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Check reserved titles</div>
              </div>
            </div>
            <ArrowRight size={16} color="#94a3b8" />
          </div>

          <div
            onClick={() => onNavigate('fines')}
            style={{
              padding: '1rem',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#fafafa',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ padding: '8px', borderRadius: '6px', backgroundColor: '#fef2f2', color: '#dc2626' }}>
                <DollarSign size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Fines & Dues</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>View late fee details</div>
              </div>
            </div>
            <ArrowRight size={16} color="#94a3b8" />
          </div>
        </div>
      </div>
    </div>
  );
}
