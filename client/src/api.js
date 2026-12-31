import { useCallback, useEffect, useState } from 'react';

// Countdowns follow the server's clock, so a phone set to the wrong time still shows the right one.
let offset = 0;
export const serverNow = () => Date.now() + offset;

export async function api(path, { method = 'GET', data, file } = {}) {
  const options = { method };
  if (data) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(data);
  } else if (file) {
    options.headers = { 'Content-Type': file.type };
    options.body = file;
  }
  let res;
  try {
    res = await fetch(`/api${path}`, options);
  } catch {
    throw { code: 'offline' };
  }
  const date = Date.parse(res.headers.get('Date'));
  // The header only has whole seconds, so ignore small differences.
  if (date) offset = Math.abs(date - Date.now()) > 2000 ? date - Date.now() : 0;
  if (res.status === 204) return null;
  const json = await res.json().catch(() => ({ code: 'server' }));
  if (!res.ok) throw json;
  return json;
}

// Load a path and keep it fresh. Skips refreshes while the tab is hidden, to save mobile data.
export function useApi(path, seconds) {
  const [state, setState] = useState({ path, data: null, error: null });
  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data = await api(path);
        if (active) setState({ path, data, error: null });
      } catch (error) {
        if (active) setState((s) => ({ path, data: s.path === path ? s.data : null, error }));
      }
    };
    load();
    const refresh = () => { if (!document.hidden) load(); };
    const timer = seconds && setInterval(refresh, seconds * 1000);
    if (seconds) document.addEventListener('visibilitychange', refresh);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [path, seconds]);
  const setData = useCallback((data) => setState({ path, data, error: null }), [path]);
  return state.path === path ? { ...state, setData } : { data: null, error: null, setData };
}

export function useNow() {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const timer = setInterval(() => setNow(serverNow()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

export const statusOf = (a, now) => {
  if (now < Date.parse(a.startAt)) return 'upcoming';
  return now < Date.parse(a.endAt) ? 'live' : 'ended';
};

// Shrink photos before upload: farmers may be on slow connections.
export async function shrinkPhoto(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('encode'))), 'image/jpeg', 0.8);
  });
}
