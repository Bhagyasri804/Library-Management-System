import React from 'react';
export default function RecordTable({ rows, columns, sort, onSort, onSelect }) {
  return <div className="ws-table-wrap">
    <table className="ws-table">
      <thead><tr>{columns.map(column => <th key={column.key} aria-sort={sort.key === column.key ? (sort.direction === 1 ? 'ascending' : 'descending') : 'none'}>
        <button type="button" onClick={() => onSort(column.key)}>{column.label}{sort.key === column.key ? (sort.direction === 1 ? ' ↑' : ' ↓') : ''}</button>
      </th>)}<th>Details</th></tr></thead>
      <tbody>{rows.map(row => <tr key={row.id}>
        {columns.map(column => <td key={column.key}>{column.render ? column.render(row[column.key], row) : String(row[column.key] ?? '—')}</td>)}
        <td><button type="button" onClick={() => onSelect(row.id)}>View</button></td>
      </tr>)}</tbody>
    </table>
    {!rows.length && <p className="ws-empty">No matching records.</p>}
  </div>;
}
