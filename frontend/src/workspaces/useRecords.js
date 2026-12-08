import { useEffect, useState, useCallback, useRef } from 'react';
export default function useRecords(load) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const sequence = useRef(0);
  const refresh = useCallback(async () => {
    const ticket = ++sequence.current;
    setLoading(true);
    setError('');
    try {
      const data = await load();
      if (!Array.isArray(data)) throw new Error('Unexpected response format');
      if (ticket === sequence.current) setRows(data);
    } catch (err) {
      if (ticket === sequence.current) setError(err.message || 'Unable to load records');
    } finally {
      if (ticket === sequence.current) setLoading(false);
    }
  }, [load]);
  useEffect(() => {
    refresh();
    return () => { sequence.current++; };
  }, [refresh]);
  return { rows, loading, error, refresh };
}
