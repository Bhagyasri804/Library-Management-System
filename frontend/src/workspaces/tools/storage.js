import { getStoredUser } from '../../services/api';
export function storageKey(name) {
 const user = getStoredUser();
 return user?.id != null || user?.email ? `library-tool:${user.id ?? user.email}:${name}` : null;
}
export function readItems(key) {
 if (!key) return [];
 try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; }
 catch { return []; }
}
export function writeItems(key, items) {
 if (!key) throw new Error('Sign in again to save records.');
 localStorage.setItem(key, JSON.stringify(items));
}
export function newId() { return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`; }
