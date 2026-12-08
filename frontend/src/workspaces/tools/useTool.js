import { useEffect, useState } from 'react';
import { storageKey, readItems, writeItems, newId } from './storage';
export function useTool(config) {
 const [key] = useState(() => storageKey(config.id));
 const [items, setItems] = useState(() => readItems(key));
 const [records, setRecords] = useState([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState('');
 const [revision, setRevision] = useState(0);
 useEffect(() => {
  let active = true;
  setLoading(true);
  setError('');
  config.load().then(rows => { if (active) setRecords(rows); }).catch(e => { if (active) setError(e.message); }).finally(() => { if (active) setLoading(false); });
  return () => { active = false; };
 }, [config, revision]);
 function persist(next) {
  try { writeItems(key, next); setItems(next); setError(''); return true; }
  catch (e) { setError(e.message); return false; }
 }
 function save(draft, id) {
  const message = config.validate(draft, records);
  if (message) { setError(message); return false; }
  const item = { ...draft, id: id || newId(), updatedAt: new Date().toISOString() };
  return persist(id ? items.map(row => row.id === id ? item : row) : [...items, item]);
 }
 return { items, records, loading, error, save, remove: id => persist(items.filter(row => row.id !== id)), refresh: () => setRevision(x => x + 1) };
}
