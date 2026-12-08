import React, { useState } from 'react';
import { useTool } from './useTool';
import './tools.css';
export default function ToolPage({ config }) {
 const { items, records, loading, error, save, remove, refresh } = useTool(config);
 const [draft, setDraft] = useState(config.initial);
 const [editing, setEditing] = useState(null);
 const [search, setSearch] = useState('');
 const [status, setStatus] = useState('');
 const [sort, setSort] = useState('recent');
 const visible = items.filter(item => (!status || item.status === status) && config.fields.some(field => String(item[field.key] ?? '').toLowerCase().includes(search.toLowerCase()))).sort((a,b) => sort === 'recent' ? b.updatedAt.localeCompare(a.updatedAt) : a.updatedAt.localeCompare(b.updatedAt));
 const reset = () => { setDraft(config.initial); setEditing(null); };
 const stats = config.summarize(items, records);
 return <section className="library-tool">
  <header><h1>{config.title}</h1><p>{config.description}</p><p>Personal workspace: saved in this browser only, not synchronized with the library server.</p><button onClick={refresh} disabled={loading}>Refresh library data</button></header>
  {error && <p role="alert" className="tool-error">{error}</p>}
  {loading && <p role="status">Loading library records…</p>}
  <div className="tool-stats">{stats.map(stat => <article key={stat.label}><span>{stat.label}</span><strong>{stat.value}</strong></article>)}</div>
  <form onSubmit={event => { event.preventDefault(); if (save(draft, editing)) reset(); }}>
   <h2>{editing ? 'Edit entry' : 'New entry'}</h2>
   <div className="tool-fields">{config.fields.map(field => <label key={field.key}>{field.label}
    {field.options || field.record ? <select required={field.required} value={draft[field.key] ?? ''} onChange={event => setDraft(old => ({...old,[field.key]:event.target.value}))}><option value="">Select</option>{(field.record ? config.options(records) : field.options.map(value => ({value,label:value}))).map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select> : field.type === 'textarea' ? <textarea maxLength={1000} required={field.required} value={draft[field.key] ?? ''} onChange={event => setDraft(old => ({...old,[field.key]:event.target.value}))}/> : <input type={field.type || 'text'} min={field.min} max={field.max} maxLength={150} required={field.required} value={draft[field.key] ?? ''} onChange={event => setDraft(old => ({...old,[field.key]:event.target.value}))}/>}
   </label>)}</div>
   <button type="submit" disabled={loading}>{editing ? 'Save changes' : 'Add entry'}</button> <button type="button" onClick={reset}>Clear</button>
  </form>
  <div className="tool-toolbar"><input aria-label="Search entries" placeholder="Search entries" value={search} onChange={e=>setSearch(e.target.value)}/><select aria-label="Filter status" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>{config.fields.find(f=>f.key==='status').options.map(s=><option key={s}>{s}</option>)}</select><select aria-label="Sort entries" value={sort} onChange={e=>setSort(e.target.value)}><option value="recent">Newest changes</option><option value="old">Oldest changes</option></select></div>
  {!visible.length && <p>No matching entries.</p>}
  <div className="tool-list">{visible.map(item => <article key={item.id}><h3>{config.heading(item, records)}</h3><dl>{config.fields.filter(f=>!f.record).map(field=><React.Fragment key={field.key}><dt>{field.label}</dt><dd>{item[field.key] || '—'}</dd></React.Fragment>)}</dl><button onClick={()=>{setDraft(item);setEditing(item.id);}}>Edit</button> <button onClick={()=>{if(window.confirm('Remove this entry?')) {remove(item.id);if(editing===item.id)reset();}}}>Remove</button></article>)}</div>
 </section>;
}
