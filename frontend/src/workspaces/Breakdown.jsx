import React, { useMemo, useState } from 'react';
import { exportCsv } from './data';
import './breakdown.css';

export default function Breakdown({ rows, dimensions, reviewRules, title, recordLabel }) {
  const [dimension, setDimension] = useState(dimensions[0].key);
  const [rule, setRule] = useState(reviewRules[0].key);
  const [limit, setLimit] = useState(10);
  const [expanded, setExpanded] = useState(null);
  const selected = dimensions.find(item => item.key === dimension) || dimensions[0];
  const selectedRule = reviewRules.find(item => item.key === rule) || reviewRules[0];
  const groups = useMemo(() => {
    const map = new Map();
    for (const row of rows) {
      const label = String(selected.value(row) ?? '').trim() || 'Not specified';
      const records = map.get(label) || [];
      records.push(row);
      map.set(label, records);
    }
    return [...map].map(([label, records]) => ({ label, count: records.length, records }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [rows, selected]);
  const matches = useMemo(() => rows.filter(selectedRule.match), [rows, selectedRule]);
  const max = groups[0]?.count || 1;
  const opened = groups.find(group => group.label === expanded);
  function exportGroups() {
    exportCsv('record-breakdown', [{ key: 'label', label: selected.label }, { key: 'count', label: 'Records' }, { key: 'share', label: 'Share (%)' }],
      groups.map(group => ({ ...group, share: rows.length ? (100 * group.count / rows.length).toFixed(1) : '0' })));
  }
  return (
    <section className="ws-supplement ws-analysis">
      <header className="ws-analysis-header">
        <div><h3>{title}</h3><p>Analysis of the current filtered records, not the entire library.</p></div>
        <button type="button" disabled={!groups.length} onClick={exportGroups}>Export breakdown</button>
      </header>
      <div className="ws-analysis-controls">
        <label>Group by<select value={dimension} onChange={event => { setDimension(event.target.value); setExpanded(null); }}>
          {dimensions.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}
        </select></label>
        <label>Display limit<select value={limit} onChange={event => setLimit(Number(event.target.value))}>
          {[5, 10, 25, 50].map(value => <option key={value} value={value}>{value}</option>)}
        </select></label>
      </div>
      {!groups.length && <p>No records available for analysis.</p>}
      <div className="ws-breakdown" aria-label="Record distribution">
        {groups.slice(0, limit).map(group => (
          <div key={group.label} className="ws-breakdown-row">
            <button type="button" aria-expanded={expanded === group.label} onClick={() => setExpanded(expanded === group.label ? null : group.label)}>{group.label}</button>
            <div className="ws-bar-track" aria-hidden="true"><div className="ws-bar-fill" style={{ width: `${100 * group.count / max}%` }} /></div>
            <span>{group.count} ({(100 * group.count / rows.length).toFixed(1)}%)</span>
          </div>
        ))}
      </div>
      {groups.length > limit && <p>Showing {limit} of {groups.length} groups. The export includes every group.</p>}
      {opened && <div className="ws-group-detail"><h4>{opened.label} — {opened.count} records</h4>
        <ul>{opened.records.slice(0, limit).map(row => <li key={row.id}>{recordLabel(row)}</li>)}</ul>
        {opened.count > limit && <p>Showing the first {limit} records.</p>}
      </div>}
      <div className="ws-review">
        <h4>Focused review</h4>
        <div className="ws-review-tabs" role="group" aria-label="Review criteria">
          {reviewRules.map(item => <button type="button" key={item.key} aria-pressed={rule === item.key} onClick={() => setRule(item.key)}>{item.label} ({rows.filter(item.match).length})</button>)}
        </div>
        <p>{selectedRule.description}</p>
        {matches.length ? <ul>{matches.slice(0, limit).map(row => <li key={row.id}>{recordLabel(row)}</li>)}</ul> : <p>No matching records.</p>}
        {matches.length > limit && <p>Showing {limit} of {matches.length} matching records.</p>}
      </div>
    </section>
  );
}
