import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  Clock3,
  FileText,
  Flame,
  Plus,
  RefreshCw,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { api } from '../../services/api';

const filters = [
  { id: 'ALL', label: 'All challenges' },
  { id: 'ACTIVE', label: 'Active' },
  { id: 'COMPLETED', label: 'Completed' },
  { id: 'EXPIRED', label: 'Expired' },
];

const formatMonth = (date) => new Date(`${date}T12:00:00`).toLocaleDateString(undefined, {
  month: 'long',
  year: 'numeric',
});
const getChallengeAgeLabel = (dateValue) => {
  if (typeof dateValue !== 'string') return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateValue);
  if (!match) return null;

  const startDate = new Date(`${dateValue}T12:00:00`);
  const [year, month, day] = match.slice(1).map(Number);
  if (
    !Number.isFinite(startDate.getTime())
    || startDate.getFullYear() !== year
    || startDate.getMonth() !== month - 1
    || startDate.getDate() !== day
  ) {
    return null;
  }

  const calendarTimestamp = (dateYear, dateMonth, dateDay) => {
    const calendarDate = new Date(0);
    calendarDate.setUTCFullYear(dateYear, dateMonth, dateDay);
    return calendarDate.getTime();
  };
  const today = new Date();
  const daysAgo = Math.round((
    calendarTimestamp(today.getFullYear(), today.getMonth(), today.getDate())
    - calendarTimestamp(startDate.getFullYear(), startDate.getMonth(), startDate.getDate())
  ) / 86400000);

  if (daysAgo < 0) return null;
  if (daysAgo === 0) return 'Started today';
  if (daysAgo < 7) return `Started ${daysAgo} ${daysAgo === 1 ? 'day' : 'days'} ago`;

  const weeksAgo = Math.floor(daysAgo / 7);
  return `Started ${weeksAgo} ${weeksAgo === 1 ? 'week' : 'weeks'} ago`;
};
const currentMonthLabel = new Date().toLocaleDateString(undefined, {
  month: 'long',
  year: 'numeric',
});
const activityStorageKey = 'studentReadingActivityDates';

const getLocalDateKey = (date = new Date()) => (
  `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
);

const isValidDateKey = (dateKey) => {
  if (typeof dateKey !== 'string') return false;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return false;

  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
};

const dateKeyToDayNumber = (dateKey) => {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return Math.floor(date.getTime() / 86400000);
};

const loadActivityDates = () => {
  try {
    const savedDates = window.localStorage.getItem(activityStorageKey);
    const dates = savedDates ? JSON.parse(savedDates) : [];
    return Array.isArray(dates)
      ? [...new Set(dates.filter(isValidDateKey))].sort()
      : [];
  } catch {
    return [];
  }
};

const calculateReadingStreaks = (dateKeys) => {
  const dayNumbers = dateKeys.map(dateKeyToDayNumber).sort((a, b) => a - b);
  if (dayNumbers.length === 0) return { current: 0, longest: 0 };

  let longest = 1;
  let consecutive = 1;
  for (let index = 1; index < dayNumbers.length; index += 1) {
    const difference = dayNumbers[index] - dayNumbers[index - 1];
    if (difference === 1) {
      consecutive += 1;
      longest = Math.max(longest, consecutive);
    } else if (difference > 1) {
      consecutive = 1;
    }
  }

  const latestDay = dayNumbers[dayNumbers.length - 1];
  const todayDay = dateKeyToDayNumber(getLocalDateKey());
  const current = latestDay === todayDay || latestDay === todayDay - 1
    ? consecutive
    : 0;
  return { current, longest };
};

const challengeTitle = (challenge) => (
  challenge.type === 'BOOKS' ? 'Books read' : 'Pages read'
);

const getMotivationalMessage = (challenge) => {
  const progress = challenge.status === 'COMPLETED'
    ? 100
    : Number(challenge.progressPercentage);

  if (progress === 100) return "Congratulations! You've achieved your goal!";
  if (progress >= 75) return 'Almost there! Your goal is within reach!';
  if (progress >= 50) return "You're halfway there! Keep it up!";
  if (progress >= 25) return "Great start! You're building a reading habit!";
  if (progress > 0) return 'Every small step counts. Keep going!';
  return 'Start your reading journey today!';
};

export default function ReadingChallenge() {
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState('ALL');
  const [type, setType] = useState('BOOKS');
  const [target, setTarget] = useState('');
  const [pageDrafts, setPageDrafts] = useState({});
  const [targetDrafts, setTargetDrafts] = useState({});
  const [activityDates, setActivityDates] = useState(loadActivityDates);
  const activityDatesRef = useRef(activityDates);
  const [streakStorageError, setStreakStorageError] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const targetPresets = type === 'BOOKS' ? [3, 5, 10] : [300, 500, 1000];

  const loadChallenges = async () => {
    try {
      setLoading(true);
      setErrorMessage('');
      setChallenges(await api.getReadingChallenges());
      return true;
    } catch (error) {
      setErrorMessage(error.message || 'Unable to load your reading challenges.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChallenges();
  }, []);

  const filteredChallenges = useMemo(
    () => challenges.filter((challenge) => filter === 'ALL' || challenge.status === filter),
    [challenges, filter],
  );
  const activeCount = challenges.filter((challenge) => challenge.status === 'ACTIVE').length;
  const completedCount = challenges.filter((challenge) => challenge.status === 'COMPLETED').length;
  const readingStreaks = calculateReadingStreaks(activityDates);
  const hasLoggedReadingToday = activityDates.includes(getLocalDateKey());

  const recordReadingActivity = () => {
    const today = getLocalDateKey();
    if (activityDatesRef.current.includes(today)) return;

    const nextDates = [...activityDatesRef.current, today].sort();
    activityDatesRef.current = nextDates;
    setActivityDates(nextDates);
    try {
      window.localStorage.setItem(activityStorageKey, JSON.stringify(nextDates));
      setStreakStorageError('');
    } catch {
      setStreakStorageError('Reading streak data could not be saved in this browser.');
    }
  };

  const runAction = async (action, message) => {
    try {
      setSubmitting(true);
      setErrorMessage('');
      setSuccessMessage('');
      await action();
      if (!await loadChallenges()) return;
      setSuccessMessage(message);
    } catch (error) {
      setErrorMessage(error.message || 'Unable to update your reading challenge.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    const parsedTarget = Number(target);
    if (!Number.isInteger(parsedTarget) || parsedTarget < 1 || parsedTarget > 1000000) {
      setErrorMessage('Enter a whole-number target between 1 and 1,000,000.');
      return;
    }
    await runAction(
      async () => {
        await api.createReadingChallenge({ type, target: parsedTarget });
        setTarget('');
      },
      'Your monthly challenge has been created.',
    );
  };

  const handlePageUpdate = async (challenge) => {
    const pages = Number(pageDrafts[challenge.id]);
    if (!Number.isInteger(pages) || pages < 1 || pages > 10000) {
      setErrorMessage('Enter a whole number of pages from 1 to 10,000.');
      return;
    }
    await runAction(async () => {
      await api.addReadingChallengeProgress(challenge.id, pages);
      recordReadingActivity();
      setPageDrafts((drafts) => ({ ...drafts, [challenge.id]: '' }));
    }, 'Page progress updated.');
  };

  const handleTargetUpdate = async (event, challenge) => {
    event.preventDefault();
    const nextTarget = Number(targetDrafts[challenge.id] ?? challenge.target);
    if (!Number.isInteger(nextTarget) || nextTarget < 1 || nextTarget > 1000000) {
      setErrorMessage('Enter a whole-number target between 1 and 1,000,000.');
      return;
    }
    await runAction(
      () => api.updateReadingChallenge(challenge.id, { type: challenge.type, target: nextTarget }),
      'Challenge target updated.',
    );
  };

  return (
    <div className="section-container reading-challenge">
      <div className="section-header">
        <div>
          <h2>Reading Challenge</h2>
          <p className="section-subtitle">Set a monthly goal, track your reading, and earn achievement badges.</p>
        </div>
        <button className="btn btn-secondary" onClick={loadChallenges} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'spin' : ''} />
          Refresh
        </button>
      </div>

      {errorMessage && (
        <div className="alert alert-danger" role="alert">
          <AlertTriangle size={19} />
          <span>{errorMessage}</span>
        </div>
      )}
      {successMessage && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={19} />
          <span>{successMessage}</span>
        </div>
      )}

      <section className="challenge-summary" aria-label="Challenge summary">
        <div className="challenge-summary-card">
          <span className="challenge-summary-icon"><Target size={20} /></span>
          <div><strong>{activeCount}</strong><span>Active challenges</span></div>
        </div>
        <div className="challenge-summary-card">
          <span className="challenge-summary-icon challenge-summary-icon-award"><Award size={20} /></span>
          <div><strong>{completedCount}</strong><span>Badges earned</span></div>
        </div>
      </section>

      <section className="card challenge-create-card">
        <div className="challenge-section-heading">
          <div>
            <h3>Create a monthly challenge</h3>
            <p>Choose one goal for this month. You can have one challenge of each type.</p>
          </div>
          <span className="challenge-month-label">{currentMonthLabel}</span>
        </div>
        <form className="challenge-create-form" onSubmit={handleCreate}>
          <label className="form-group">
            <span>Challenge type</span>
            <select className="form-select" value={type} onChange={(event) => setType(event.target.value)}>
              <option value="BOOKS">Books returned</option>
              <option value="PAGES">Pages read</option>
            </select>
          </label>
          <div className="challenge-target-field">
            <label className="form-group">
              <span>{type === 'BOOKS' ? 'Books target' : 'Pages target'}</span>
              <input
                className="form-input"
                type="number"
                min="1"
                max="1000000"
                step="1"
                required
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                placeholder={type === 'BOOKS' ? 'e.g. 4 books' : 'e.g. 500 pages'}
              />
            </label>
            <div className="challenge-target-presets" role="group" aria-label={`${type === 'BOOKS' ? 'Book' : 'Page'} goal presets`}>
              <span>Quick goals</span>
              {targetPresets.map((preset) => (
                <button
                  type="button"
                  key={preset}
                  className={`challenge-target-preset ${target === String(preset) ? 'is-selected' : ''}`}
                  aria-pressed={target === String(preset)}
                  onClick={() => setTarget(String(preset))}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
          <button className="btn btn-primary challenge-create-button" type="submit" disabled={submitting}>
            <Plus size={17} /> Create challenge
          </button>
        </form>
      </section>

      <div className="challenge-list-heading">
        <div>
          <h3>Your challenges</h3>
          <p className="section-subtitle">Progress is calculated from returned books and your page updates.</p>
        </div>
        <div className="challenge-filters" role="group" aria-label="Filter challenges">
          {filters.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`btn btn-sm ${filter === item.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <section className="reading-streak-summary" aria-label="Reading activity streak">
        <div className="reading-streak-metrics">
          <div className="reading-streak-metric">
            <span className="reading-streak-icon" aria-hidden="true"><Flame size={20} /></span>
            <div><span>Current streak</span><strong>{readingStreaks.current} days</strong></div>
          </div>
          <div className="reading-streak-metric">
            <span className="reading-streak-icon reading-streak-icon-longest" aria-hidden="true"><Trophy size={18} /></span>
            <div><span>Longest streak</span><strong>{readingStreaks.longest} days</strong></div>
          </div>
        </div>
        <p className="reading-streak-message">
          {readingStreaks.current > 0
            ? 'You’re on a roll! Add page progress today to keep your streak going.'
            : 'Add page progress to start a new reading streak today.'}
        </p>
        <p className="reading-streak-local-note">Activity is saved in this browser only.</p>
        {streakStorageError && (
          <p className="reading-streak-storage-error" role="status">{streakStorageError}</p>
        )}
      </section>

      <section
        className={`daily-reading-reminder ${hasLoggedReadingToday ? 'is-complete' : ''}`}
        aria-labelledby="daily-reading-reminder-heading"
        aria-live="polite"
      >
        <span className="daily-reading-reminder-icon" aria-hidden="true">
          {hasLoggedReadingToday ? <CheckCircle2 size={20} /> : <BookOpen size={20} />}
        </span>
        <div className="daily-reading-reminder-content">
          <h3 id="daily-reading-reminder-heading">Daily Reading Reminder</h3>
          <p>
            {hasLoggedReadingToday
              ? "Today's reading goal updated!"
              : "You haven't logged your reading today! Add some pages to keep building your habit."}
          </p>
        </div>
        <div className="daily-reading-reminder-streak">
          <span>Current streak</span>
          <strong>
            <Flame size={15} aria-hidden="true" />
            {readingStreaks.current} {readingStreaks.current === 1 ? 'day' : 'days'}
          </strong>
        </div>
      </section>

      {loading && challenges.length === 0 ? (
        <div className="card challenge-empty-state">
          <RefreshCw size={30} className="spin" />
          <p>Loading your challenges...</p>
        </div>
      ) : filteredChallenges.length === 0 ? (
        <div className="card challenge-empty-state">
          <BookOpen size={42} />
          <h3>{filter === 'ALL' ? 'Your reading journey starts here' : `No ${filter.toLowerCase()} challenges`}</h3>
          <p>
            {filter === 'ALL'
              ? 'Create a monthly books or pages goal above to start tracking your progress.'
              : 'Challenges in this category will appear here as your reading journey continues.'}
          </p>
        </div>
      ) : (
        <div className="challenge-grid">
          {filteredChallenges.map((challenge) => {
            const isPages = challenge.type === 'PAGES';
            const complete = challenge.status === 'COMPLETED';
            const active = challenge.status === 'ACTIVE';
            const ageLabel = getChallengeAgeLabel(challenge.startDate);
            const Icon = isPages ? FileText : BookOpen;
            const rawProgressPercentage = challenge.progressPercentage;
            const progressPercentage = Number(rawProgressPercentage);
            const hasValidProgressPercentage = rawProgressPercentage !== null
              && rawProgressPercentage !== undefined
              && rawProgressPercentage !== ''
              && Number.isFinite(progressPercentage);
            const remainingPercentage = hasValidProgressPercentage
              ? Math.min(100, Math.max(0, 100 - progressPercentage))
              : null;
            const rawRemaining = challenge.remaining;
            const remaining = Number(rawRemaining);
            const hasValidRemaining = rawRemaining !== null
              && rawRemaining !== undefined
              && rawRemaining !== ''
              && Number.isFinite(remaining)
              && remaining >= 0;
            const remainingPercentageLabel = remainingPercentage === null
              ? null
              : Number.isInteger(remainingPercentage)
                ? remainingPercentage
                : remainingPercentage.toFixed(1);
            return (
              <article className="card challenge-card" key={challenge.id}>
                <div className="challenge-card-heading">
                  <span className={`challenge-type-icon ${complete ? 'is-complete' : ''}`}><Icon size={20} /></span>
                  <span className={`badge ${complete ? 'badge-success' : active ? 'badge-primary' : 'badge-warning'}`}>
                    {challenge.status.toLowerCase()}
                  </span>
                </div>
                <div className="challenge-card-meta">
                  <p className="challenge-card-month">{formatMonth(challenge.startDate)}</p>
                  {ageLabel && <span className="challenge-age-badge">{ageLabel}</span>}
                </div>
                <h3>{challengeTitle(challenge)}</h3>
                {complete ? (
                  <div className="challenge-completion-banner">
                    <span className="challenge-completion-icon" aria-hidden="true">
                      <Trophy size={20} />
                    </span>
                    <div className="challenge-completion-content">
                      <strong>Monthly Goal Achieved!</strong>
                      <span>{challenge.progress} of {challenge.target} {isPages ? 'pages' : 'books'}</span>
                      <p>Congratulations on completing your reading goal!</p>
                    </div>
                  </div>
                ) : (
                  <p className="challenge-remaining">
                    {hasValidRemaining
                      ? `${remaining} ${isPages ? 'pages' : 'books'} left to reach your goal`
                      : `Remaining ${isPages ? 'pages' : 'books'} unavailable`}
                  </p>
                )}
                <div
                  className="challenge-progress-track"
                  role="progressbar"
                  aria-label={`${challengeTitle(challenge)} progress`}
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow={challenge.progressPercentage}
                >
                  <div className="challenge-progress-fill" style={{ width: `${challenge.progressPercentage}%` }} />
                </div>
                <div className="challenge-progress-label">
                  <span>{challenge.progress} of {challenge.target} {isPages ? 'pages' : 'books'}</span>
                  <strong>{challenge.progressPercentage}%</strong>
                </div>
                <p className="challenge-motivation">
                  <Sparkles size={15} aria-hidden="true" />
                  <span>{getMotivationalMessage(challenge)}</span>
                </p>
                {active && remainingPercentage !== null && (
                  <div className="challenge-remaining-indicator">
                    <span>{remainingPercentageLabel}% left to reach your goal</span>
                    <div
                      className="challenge-remaining-track"
                      role="progressbar"
                      aria-label={`${challengeTitle(challenge)} remaining goal`}
                      aria-valuemin="0"
                      aria-valuemax="100"
                      aria-valuenow={remainingPercentage}
                      aria-valuetext={`${remainingPercentageLabel}% of goal remaining`}
                    >
                      <div
                        className="challenge-remaining-fill"
                        style={{ width: `${remainingPercentage}%` }}
                      />
                    </div>
                  </div>
                )}
                {isPages && active && (
                  <form className="challenge-progress-form" onSubmit={(event) => { event.preventDefault(); handlePageUpdate(challenge); }}>
                    <label className="sr-only" htmlFor={`pages-${challenge.id}`}>Add pages read</label>
                    <input
                      id={`pages-${challenge.id}`}
                      className="form-input"
                      type="number"
                      min="1"
                      max="10000"
                      step="1"
                      required
                      value={pageDrafts[challenge.id] || ''}
                      onChange={(event) => setPageDrafts((drafts) => ({ ...drafts, [challenge.id]: event.target.value }))}
                      placeholder="Pages read"
                    />
                    <button className="btn btn-primary btn-sm" type="submit" disabled={submitting}>
                      Add pages
                    </button>
                  </form>
                )}
                {active && (
                  <details className="challenge-adjust-target">
                    <summary>Adjust target</summary>
                    <form onSubmit={(event) => handleTargetUpdate(event, challenge)}>
                      <label className="sr-only" htmlFor={`target-${challenge.id}`}>New target</label>
                      <input
                        id={`target-${challenge.id}`}
                        className="form-input"
                        type="number"
                        min="1"
                        max="1000000"
                        step="1"
                        required
                        value={targetDrafts[challenge.id] ?? challenge.target}
                        onChange={(event) => setTargetDrafts((drafts) => ({ ...drafts, [challenge.id]: event.target.value }))}
                      />
                      <button className="btn btn-secondary btn-sm" type="submit" disabled={submitting}>Save target</button>
                    </form>
                  </details>
                )}
                {challenge.status === 'EXPIRED' && (
                  <p className="challenge-expired-note"><Clock3 size={15} /> Challenge period ended</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
