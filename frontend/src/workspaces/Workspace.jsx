import React, { useMemo, useState } from 'react';
import useRecords from './useRecords';
import RecordTable from './RecordTable';
import { compare, exportCsv, text } from './data';
import './workspace.css';
export default function Workspace({ config }) {
  const { rows, loading, error, refresh } = useRecords(config.load);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState({ key: config.columns[0].key, direction: 1 });
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(15);
  const [selected, setSelected] = useState(null);
  const [hidden, setHidden] = useState([]);
  const [showColumns, setShowColumns] = useState(false);
  const visibleColumns = config.columns.filter(column => !hidden.includes(column.key));
  function toggleColumn(key) {
    setHidden(old => old.includes(key) ? old.filter(item => item !== key) : old.length < config.columns.length - 1 ? [...old, key] : old);
  }
  const filters = config.filters(rows);
  const filtered = useMemo(() => {
    const predicate = config.filters(rows).find(item => item.id === filter)?.match;
    const tokens = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return rows.filter(row => (!predicate || predicate(row)) && tokens.every(token => config.columns.some(column => text(row[column.key]).toLowerCase().includes(token))))
      .sort((a, b) => sort.direction * compare(a[sort.key], b[sort.key]));
  }, [rows, search, filter, sort, config]);
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const activePage = Math.min(page, pages - 1);
  const pageRows = filtered.slice(activePage * size, (activePage + 1) * size);
  const detail = rows.find(row => row.id === selected);
  const changeSort = key => { setSort(old => ({ key, direction: old.key === key ? -old.direction : 1 })); setPage(0); };
  return <section className="ws-panel">
    <header className="ws-header"><div><h2>{config.title}</h2><p>{config.description}</p></div><button type="button" onClick={refresh} disabled={loading}>Refresh</button></header>
    {error && <p role="alert" className="ws-error">{error} — displayed records may be stale.</p>}
    {loading && <p role="status">Loading records…</p>}
    <div className="ws-metrics">{config.metrics(filtered).map(metric => <article key={metric.label}><span>{metric.label}</span><strong>{metric.value}</strong><small>{metric.note}</small></article>)}</div>
    <div className="ws-controls">
      <label>Search<input value={search} onChange={event => { setSearch(event.target.value); setPage(0); }} placeholder="Search records" /></label>
      <label>Filter<select value={filter} onChange={event => { setFilter(event.target.value); setPage(0); }}><option value="all">All records</option>{filters.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
      <label>Page size<select value={size} onChange={event => { setSize(Number(event.target.value)); setPage(0); }}><option>15</option><option>30</option><option>60</option></select></label>
      <button type="button" onClick={() => { setSearch(''); setFilter('all'); setPage(0); }}>Clear filters</button>
      <button type="button" disabled={!filtered.length || loading || Boolean(error)} onClick={() => exportCsv(config.id, visibleColumns, filtered)}>Export CSV</button>
      <button type="button" disabled={!pageRows.length || loading || Boolean(error)} onClick={() => exportCsv(config.id + "-page-" + (activePage + 1), visibleColumns, pageRows)}>Export current page</button>
    </div>
    <div className="ws-column-controls">
      <button type="button" aria-expanded={showColumns} onClick={() => setShowColumns(value => !value)}>Choose columns ({visibleColumns.length})</button>
      {showColumns && <fieldset><legend>Visible table and export columns</legend>
        {config.columns.map(column => <label key={column.key}><input type="checkbox" checked={!hidden.includes(column.key)} disabled={visibleColumns.length === 1 && !hidden.includes(column.key)} onChange={() => toggleColumn(column.key)} />{column.label}</label>)}
        <button type="button" onClick={() => setHidden([])}>Show all columns</button>
      </fieldset>}
    </div>
    {config.reviewField && <p>Review indicator: {config.columns.find(column => column.key === config.reviewField)?.label}</p>}
    <p aria-live="polite">{filtered.length} of {rows.length} records</p>
    <RecordTable rows={pageRows} columns={visibleColumns} sort={sort} onSort={changeSort} onSelect={setSelected} />
    <nav className="ws-pages" aria-label="Record pages"><button disabled={!activePage} onClick={() => setPage(activePage - 1)}>Previous</button><label>Page <input aria-label="Jump to page" type="number" min={1} max={pages} value={activePage + 1} onChange={event => { const value = Number(event.target.value); if (Number.isInteger(value) && value >= 1 && value <= pages) setPage(value - 1); }} /> of {pages}</label><button disabled={activePage + 1 >= pages} onClick={() => setPage(activePage + 1)}>Next</button></nav>
    {detail && <aside className="ws-detail"><header><h3>Record details</h3><button onClick={() => setSelected(null)}>Close</button></header><dl>{config.details(detail).map(item => <React.Fragment key={item.label}><dt>{item.label}</dt><dd>{String(item.value ?? '—')}</dd></React.Fragment>)}</dl></aside>}
    {config.Supplement && <config.Supplement rows={filtered} />}
  </section>;
}
