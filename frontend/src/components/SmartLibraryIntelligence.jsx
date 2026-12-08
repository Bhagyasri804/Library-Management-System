import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Clock3,
  Info,
  Lightbulb,
  Minus,
  RefreshCw,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import { api } from '../services/api';

const formatNumber = (value) => Number(value || 0).toLocaleString();
const monthLabel = (month) => new Date(`${month}-01T12:00:00`).toLocaleDateString(undefined, {
  month: 'short',
  year: '2-digit',
});

function TrendChart({ trend }) {
  const counts = trend.monthlyBorrowCounts || [];
  if (!counts.length) {
    return <p className="intelligence-empty">No monthly borrowing data is available yet.</p>;
  }

  const chartWidth = 760;
  const chartHeight = 250;
  const left = 44;
  const right = 18;
  const top = 18;
  const bottom = 42;
  const plotWidth = chartWidth - left - right;
  const plotHeight = chartHeight - top - bottom;
  const maxCount = Math.max(1, ...counts.map((item) => item.borrowCount));
  const points = counts.map((item, index) => {
    const x = left + (counts.length === 1 ? plotWidth / 2 : index * plotWidth / (counts.length - 1));
    const y = top + plotHeight - (item.borrowCount / maxCount) * plotHeight;
    return { ...item, x, y };
  });
  const linePoints = points.map((point) => `${point.x},${point.y}`).join(' ');

  return (
    <div className="intelligence-chart-scroll">
      <svg
        className="intelligence-trend-chart"
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        role="img"
        aria-label={`Monthly borrowing trend: ${trend.direction.toLowerCase()}`}
      >
        <title>Monthly borrowing counts</title>
        <desc>{trend.explanation}. Missing activity months are shown as zero based on recorded borrowing dates.</desc>
        {[0, 0.5, 1].map((fraction) => {
          const y = top + plotHeight * fraction;
          const value = Math.round(maxCount * (1 - fraction));
          return (
            <g key={fraction}>
              <line x1={left} x2={chartWidth - right} y1={y} y2={y} className="intelligence-chart-gridline" />
              <text x={left - 8} y={y + 4} textAnchor="end" className="intelligence-chart-axis-label">{value}</text>
            </g>
          );
        })}
        <polyline points={linePoints} className="intelligence-chart-line" />
        {points.map((point) => (
          <g key={point.month}>
            <circle cx={point.x} cy={point.y} r="4.5" className="intelligence-chart-point">
              <title>{`${monthLabel(point.month)}: ${formatNumber(point.borrowCount)} borrowings`}</title>
            </circle>
            <text x={point.x} y={chartHeight - 13} textAnchor="middle" className="intelligence-chart-axis-label">
              {monthLabel(point.month)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, tone = 'primary' }) {
  return (
    <div className="intelligence-summary-card">
      <span className={`intelligence-summary-icon ${tone}`}><Icon size={20} /></span>
      <div>
        <strong>{formatNumber(value)}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

function EmptyTableRow({ columns, message }) {
  return <tr><td colSpan={columns} className="intelligence-table-empty">{message}</td></tr>;
}

const riskBadgeClass = (risk) => ({
  CRITICAL: 'badge-danger',
  HIGH: 'badge-warning',
  MEDIUM: 'badge-info',
  LOW: 'badge-success',
}[risk] || 'badge-success');

export default function SmartLibraryIntelligence() {
  const [days, setDays] = useState(90);
  const [months, setMonths] = useState(6);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [retry, setRetry] = useState(0);
  const [forecastInfoOpen, setForecastInfoOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMessage('');
    api.getLibraryIntelligenceOverview(days, months)
      .then((data) => {
        if (active) setOverview(data);
      })
      .catch((error) => {
        if (active) setErrorMessage(error.message || 'Unable to load library intelligence.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [days, months, retry]);

  const refresh = () => setRetry((value) => value + 1);
  const trend = overview?.demandTrend;
  const demand = overview?.topDemandedBooks || [];
  const stockRisks = overview?.stockRisks || [];
  const recommendations = overview?.purchaseRecommendations || [];
  const underutilized = overview?.underutilizedBooks || [];
  const maxDemand = Math.max(1, ...demand.map((book) => book.borrowCount));
  const directionIcon = trend?.direction === 'INCREASING'
    ? ArrowUpRight
    : trend?.direction === 'DECREASING' ? ArrowDownRight : Minus;
  const DirectionIcon = directionIcon;

  return (
    <div className="section-container intelligence-page">
      <div className="section-header intelligence-header">
        <div>
          <h2>Smart Library Intelligence</h2>
          <p className="section-subtitle">Use actual borrowing and reservation activity to guide stock decisions.</p>
        </div>
        <div className="intelligence-controls">
          <label>
            Borrowing period
            <select
              className="form-select"
              aria-label="Borrowing analysis period"
              value={days}
              onChange={(event) => setDays(Number(event.target.value))}
            >
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
              <option value={180}>Last 180 days</option>
            </select>
          </label>
          <label>
            Trend period
            <select
              className="form-select"
              aria-label="Borrowing trend period"
              value={months}
              onChange={(event) => setMonths(Number(event.target.value))}
            >
              <option value={3}>3 months</option>
              <option value={6}>6 months</option>
              <option value={12}>12 months</option>
            </select>
          </label>
          <button className="btn btn-secondary intelligence-refresh" onClick={refresh} disabled={loading}>
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="alert alert-danger intelligence-alert" role="alert">
          <AlertTriangle size={19} />
          <span>{errorMessage}</span>
          <button className="btn btn-secondary btn-sm" onClick={refresh}>Retry</button>
        </div>
      )}

      {loading && !overview ? (
        <div className="card intelligence-loading" role="status">
          <RefreshCw size={30} className="spin" />
          <p>Analysing borrowing and reservation history...</p>
        </div>
      ) : (
        <>
          {loading && <div className="intelligence-updating" role="status">Updating analytics...</div>}
          <section className="intelligence-summary-grid" aria-label="Library intelligence summary">
            <SummaryCard icon={BookOpen} label="Books analysed" value={overview?.totalBooksAnalyzed} />
            <SummaryCard icon={AlertTriangle} label="High-risk books" value={overview?.highRiskBooks} tone="risk" />
            <SummaryCard icon={TrendingUp} label="Increasing demand" value={overview?.increasingDemandBooks} tone="trend" />
            <SummaryCard icon={ShoppingCart} label="Purchase suggestions" value={overview?.purchaseRecommendationCount} tone="purchase" />
          </section>

          <section className="intelligence-visual-grid">
            <article className="card intelligence-panel">
              <div className="intelligence-panel-heading">
                <div>
                  <h3>Monthly borrowing trend</h3>
                  <p>{trend?.explanation || 'No trend explanation is available.'}</p>
                </div>
                {trend?.direction && (
                  <span className={`badge ${trend.direction === 'INCREASING' ? 'badge-success' : trend.direction === 'DECREASING' ? 'badge-warning' : 'badge-info'}`}>
                    <DirectionIcon size={14} /> {trend.direction.replaceAll('_', ' ')}
                  </span>
                )}
              </div>
              {trend && <TrendChart trend={trend} />}
              {trend?.changePercentage !== null && trend?.changePercentage !== undefined && (
                <p className="intelligence-trend-change">
                  {trend.changePercentage > 0 ? '+' : ''}{trend.changePercentage.toFixed(1)}% vs previous period
                </p>
              )}
            </article>

            <article className="card intelligence-panel">
              <div className="intelligence-panel-heading">
                <div>
                  <div className="intelligence-demand-heading">
                    <h3>Most borrowed books</h3>
                    <span className={`intelligence-info-tooltip ${forecastInfoOpen ? 'is-open' : ''}`}>
                      <button
                        type="button"
                        className="intelligence-info-button"
                        aria-label="Forecast information about most borrowed books"
                        aria-describedby="intelligence-demand-tooltip"
                        onClick={() => setForecastInfoOpen((isOpen) => !isOpen)}
                      >
                        <Info size={16} aria-hidden="true" />
                      </button>
                      <span id="intelligence-demand-tooltip" className="intelligence-info-content" role="tooltip">
                        Book demand is ranked using actual borrowing records during the selected borrowing period. Higher borrowing counts indicate greater demand. These are historical demand indicators, not guaranteed future predictions.
                      </span>
                    </span>
                  </div>
                  <p>Ranked by borrowing records in the selected period.</p>
                </div>
                <BarChart3 size={20} className="intelligence-heading-icon" />
              </div>
              {demand.length === 0 ? (
                <p className="intelligence-empty">No books are in the catalogue yet.</p>
              ) : (
                <ol className="intelligence-demand-list">
                  {demand.slice(0, 8).map((book, index) => (
                    <li key={book.bookId}>
                      <span className="intelligence-demand-rank">{index + 1}</span>
                      <div className="intelligence-demand-details">
                        <strong title={book.title}>{book.title}</strong>
                        <span>{book.author}</span>
                        <span className="intelligence-demand-track">
                          <span style={{ width: `${(book.borrowCount / maxDemand) * 100}%` }} />
                        </span>
                      </div>
                      <b>{formatNumber(book.borrowCount)}</b>
                    </li>
                  ))}
                </ol>
              )}
            </article>
          </section>

          <section className="card intelligence-panel intelligence-table-panel">
            <div className="intelligence-panel-heading">
              <div>
                <h3>Stock risk assessment</h3>
                <p>Scores combine recent demand pressure and current stock scarcity.</p>
              </div>
              <Lightbulb size={20} className="intelligence-heading-icon" />
            </div>
            <div className="table-container intelligence-table-container">
              <table className="data-table">
                <thead><tr>
                  <th>Book</th><th>ISBN</th><th>Stock</th><th>Loans</th><th>Reservations</th><th>Risk score</th><th>Why this score</th>
                </tr></thead>
                <tbody>
                  {stockRisks.length === 0 ? (
                    <EmptyTableRow columns={7} message="No borrowing-driven stock risks were found for this period." />
                  ) : stockRisks.map((item) => (
                    <tr key={item.book.bookId}>
                      <td><strong>{item.book.title}</strong><small className="intelligence-cell-subtitle">{item.book.author}</small></td>
                      <td>{item.book.isbn}</td>
                      <td>{item.book.availableCopies} / {item.book.totalCopies}</td>
                      <td>{formatNumber(item.book.borrowCount)}</td>
                      <td>{formatNumber(item.book.reservationCount)}</td>
                      <td><span className={`badge ${riskBadgeClass(item.riskLevel)}`}>{item.riskLevel} · {item.riskScore}</span></td>
                      <td className="intelligence-explanation">{item.explanation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card intelligence-panel intelligence-table-panel">
            <div className="intelligence-panel-heading">
              <div>
                <h3>Advisory purchase suggestions</h3>
                <p>Suggestions are based on recent monthly demand and low available stock; inventory is never changed automatically.</p>
              </div>
              <ShoppingCart size={20} className="intelligence-heading-icon" />
            </div>
            <div className="table-container intelligence-table-container">
              <table className="data-table">
                <thead><tr>
                  <th>Book</th><th>Current copies</th><th>Available</th><th>Recent loans</th><th>Reservations</th><th>Suggested additional copies</th><th>Reason</th>
                </tr></thead>
                <tbody>
                  {recommendations.length === 0 ? (
                    <EmptyTableRow columns={7} message="No additional stock is recommended for the selected period." />
                  ) : recommendations.map((item) => (
                    <tr key={item.book.bookId}>
                      <td><strong>{item.book.title}</strong><small className="intelligence-cell-subtitle">{item.book.author}</small></td>
                      <td>{item.book.totalCopies}</td>
                      <td>{item.book.availableCopies}</td>
                      <td>{formatNumber(item.book.borrowCount)}</td>
                      <td>{formatNumber(item.book.reservationCount)}</td>
                      <td><span className="intelligence-recommended-count">{item.additionalCopies}</span></td>
                      <td className="intelligence-explanation">{item.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card intelligence-panel intelligence-table-panel">
            <div className="intelligence-panel-heading">
              <div>
                <h3>Low borrowing activity</h3>
                <p>Books with zero or one borrowing record are separated into new and established titles.</p>
              </div>
              <Clock3 size={20} className="intelligence-heading-icon" />
            </div>
            <div className="table-container intelligence-table-container">
              <table className="data-table">
                <thead><tr><th>Book</th><th>Borrowings</th><th>Reservations</th><th>Classification</th><th>Analysis</th></tr></thead>
                <tbody>
                  {underutilized.length === 0 ? (
                    <EmptyTableRow columns={5} message="No books have low borrowing activity in the selected period." />
                  ) : underutilized.map((item) => (
                    <tr key={item.book.bookId}>
                      <td><strong>{item.book.title}</strong><small className="intelligence-cell-subtitle">{item.book.author}</small></td>
                      <td>{formatNumber(item.book.borrowCount)}</td>
                      <td>{formatNumber(item.book.reservationCount)}</td>
                      <td><span className={`badge ${item.classification === 'NEW' ? 'badge-info' : 'badge-warning'}`}>{item.classification}</span></td>
                      <td className="intelligence-explanation">{item.explanation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
