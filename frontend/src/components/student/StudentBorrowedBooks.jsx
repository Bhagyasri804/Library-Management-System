import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import CopyIsbnButton from '../CopyIsbnButton';
import { BookCheck, BookMarked, CheckCircle2, Clock, Clock3, RefreshCw, AlertTriangle } from 'lucide-react';

const getDueDateUrgency = (dueDate) => {
  if (typeof dueDate !== 'string') return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dueDate);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsedDueDate = new Date(0);
  parsedDueDate.setUTCHours(0, 0, 0, 0);
  parsedDueDate.setUTCFullYear(year, month - 1, day);

  if (
    parsedDueDate.getUTCFullYear() !== year
    || parsedDueDate.getUTCMonth() !== month - 1
    || parsedDueDate.getUTCDate() !== day
  ) {
    return null;
  }

  const today = new Date();
  const todayTimestamp = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const daysRemaining = Math.round((parsedDueDate.getTime() - todayTimestamp) / 86400000);

  if (daysRemaining < 0) return { label: 'Overdue', badgeClass: 'badge-danger', daysRemaining };
  if (daysRemaining === 0) return { label: 'Due Today', badgeClass: 'badge-warning', daysRemaining };
  if (daysRemaining <= 3) return { label: 'Due Soon', badgeClass: 'badge-info', daysRemaining };
  return { label: 'On Track', badgeClass: 'badge-success', daysRemaining };
};

const getDueDateCountdown = (daysRemaining) => {
  if (daysRemaining === 0) return { label: 'Due today', className: 'is-today' };
  if (daysRemaining < 0) {
    const overdueDays = Math.abs(daysRemaining);
    return {
      label: `Overdue by ${overdueDays} ${overdueDays === 1 ? 'day' : 'days'}`,
      className: 'is-overdue',
    };
  }

  return {
    label: `Due in ${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'}`,
    className: 'is-upcoming',
  };
};

export default function StudentBorrowedBooks() {
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // 'ALL', 'ISSUED', 'RETURNED'
  const [errorMessage, setErrorMessage] = useState('');

  const fetchBorrowedBooks = async () => {
    try {
      setLoading(true);
      const data = await api.getStudentBorrowedBooks();
      setBorrowedBooks(data);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to load borrowed books');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBorrowedBooks();
  }, []);

  const filteredBooks = borrowedBooks.filter((item) => {
    if (filter === 'ISSUED') return item.status === 'ISSUED';
    if (filter === 'RETURNED') return item.status === 'RETURNED';
    return true;
  });
  const borrowingInsights = borrowedBooks.reduce((summary, record) => {
    if (record.status === 'RETURNED') {
      summary.returnedBooks += 1;
      if (Number(record.fineAmount ?? 0) <= 0) summary.onTimeReturns += 1;
    } else if (record.status === 'ISSUED') {
      summary.activeLoans += 1;
    }
    return summary;
  }, { returnedBooks: 0, activeLoans: 0, onTimeReturns: 0 });
  const insightCards = [
    { label: 'Total Records', value: borrowedBooks.length, Icon: BookMarked },
    { label: 'Returned Books', value: borrowingInsights.returnedBooks, Icon: BookCheck },
    { label: 'Active Loans', value: borrowingInsights.activeLoans, Icon: Clock3 },
    { label: 'On-time Returns', value: borrowingInsights.onTimeReturns, Icon: CheckCircle2 },
  ];
  const borrowingSummaryMessage = loading && borrowedBooks.length === 0
    ? 'Loading your borrowing summary...'
    : borrowedBooks.length === 0
      ? 'Your borrowing journey starts with your first book!'
      : borrowingInsights.returnedBooks === 0
        ? 'Your first return is a great milestone to look forward to. Keep reading!'
        : borrowingInsights.returnedBooks === 1
          ? 'Great job returning your first book! Keep the reading momentum going.'
          : `Great work returning ${borrowingInsights.returnedBooks} books. Keep up the momentum!`;

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2>My Borrowed Books</h2>
          <p className="section-subtitle">View your active book loans, due dates, overdue status, and borrowing history</p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={fetchBorrowedBooks}
          disabled={loading}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <RefreshCw size={16} className={loading ? 'spin' : ''} />
          Refresh
        </button>
      </div>

      {errorMessage && (
        <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <AlertTriangle size={20} />
          <span>{errorMessage}</span>
        </div>
      )}

      <section className="personal-borrowing-summary" aria-labelledby="personal-borrowing-summary-title">
        <span className="personal-borrowing-summary-icon" aria-hidden="true">
          <BookMarked size={21} />
        </span>
        <div className="personal-borrowing-summary-content">
          <h3 id="personal-borrowing-summary-title">Your borrowing journey</h3>
          <dl className="personal-borrowing-summary-metrics">
            <div><dt>Total records</dt><dd>{borrowedBooks.length}</dd></div>
            <div><dt>Active loans</dt><dd>{borrowingInsights.activeLoans}</dd></div>
            <div><dt>Returned books</dt><dd>{borrowingInsights.returnedBooks}</dd></div>
          </dl>
          <p>{borrowingSummaryMessage}</p>
        </div>
      </section>

      <section className="borrowing-insights" aria-label="Borrowing history insights">
        {insightCards.map(({ label, value, Icon }) => (
          <article className="borrowing-insight-card" key={label}>
            <span className="borrowing-insight-icon" aria-hidden="true"><Icon size={20} /></span>
            <div>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          </article>
        ))}
      </section>

      {/* Filter Tabs */}
      <div role="group" aria-label="Filter borrowed books" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
        {[
          { key: 'ALL', label: `All Books (${borrowedBooks.length})` },
          { key: 'ISSUED', label: `Currently Borrowed (${borrowedBooks.filter(b => b.status === 'ISSUED').length})` },
          { key: 'RETURNED', label: `Returned History (${borrowedBooks.filter(b => b.status === 'RETURNED').length})` },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            className={`btn ${filter === t.key ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Books Table */}
      <div className="card table-container">
        {loading && borrowedBooks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
            <RefreshCw size={32} className="spin" style={{ margin: '0 auto 1rem auto' }} />
            <p>Loading your borrowing records...</p>
          </div>
        ) : filteredBooks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
            <BookMarked size={44} style={{ color: '#cbd5e1', marginBottom: '1rem' }} />
            <p style={{ fontWeight: 600, fontSize: '1.1rem' }}>
  {filter === 'ISSUED'
    ? 'No currently borrowed books'
    : filter === 'RETURNED'
      ? 'No returned books yet'
      : 'No borrowed books found'}
</p>
            <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
              {filter !== 'ALL' ? 'No records match this filter.' : 'You have not borrowed any books from the library yet.'}
            </p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Book Title & Details</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Loan Status</th>
                <th>Due Date Status / Notes</th>
              </tr>
            </thead>
            <tbody>
              {filteredBooks.map((record) => {
                const isOverdue = record.overdue;
                const dueDateUrgency = getDueDateUrgency(record.dueDate);
                const dueDateCountdown = dueDateUrgency
                  ? getDueDateCountdown(dueDateUrgency.daysRemaining)
                  : null;
                return (
                  <tr key={record.id} style={{ backgroundColor: isOverdue ? '#fff5f5' : 'transparent' }}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{record.bookTitle}</div>
                      <div style={{ fontSize: '0.825rem', color: '#64748b' }}>
                        by {record.bookAuthor} • <code style={{ fontSize: '0.75rem', background: '#f1f5f9', padding: '2px 4px', borderRadius: '3px' }}>ISBN: {record.bookIsbn}</code>
                        <CopyIsbnButton isbn={record.bookIsbn} />
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.875rem', color: '#334155' }}>{record.issueDate}</span>
                    </td>
                    <td>
                      <span style={{ 
                        fontSize: '0.875rem', 
                        fontWeight: isOverdue ? 700 : 500,
                        color: isOverdue ? '#dc2626' : '#334155'
                      }}>
                        {dueDateUrgency ? record.dueDate : 'Unavailable'}
                      </span>
                    </td>
                    <td>
                      {record.status === 'ISSUED' ? (
                        <span className="badge badge-primary">
                          Borrowed (Active)
                        </span>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span className="badge badge-success" role="status">Returned</span>
                          <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                            Returned on: {record.returnDate || 'Completed'}
                          </span>
                        </div>
                      )}
                    </td>
                    <td>
                      {record.status === 'ISSUED' ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          {dueDateUrgency ? (
                            <>
                              <span className={`badge ${dueDateUrgency.badgeClass}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                {dueDateUrgency.label === 'On Track' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                                {dueDateUrgency.label}
                              </span>
                              <span className={`due-date-countdown ${dueDateCountdown.className}`}>
                                {dueDateCountdown.label}
                              </span>
                            </>
                          ) : (
                            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Due date unavailable</span>
                          )}
                          {isOverdue && (
                            <span style={{ fontSize: '0.8rem', color: '#b91c1c', fontWeight: 600 }}>
                              Late Fine: ${record.fineAmount.toFixed(2)}
                            </span>
                          )}
                        </div>
                      ) : record.fineAmount > 0 ? (
                        <span style={{ fontSize: '0.8rem', color: '#b91c1c', fontWeight: 500 }}>
                          Late return fine: ${record.fineAmount.toFixed(2)}
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                          Returned on time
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
