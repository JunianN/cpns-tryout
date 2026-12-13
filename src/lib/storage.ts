import type { Session } from '../types';

const SESSIONS_KEY = 'cpns-tryout:sessions';
const ACTIVE_KEY = 'cpns-tryout:active';
const MAX_FINISHED = 50;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage penuh atau diblokir (mode privat) — abaikan, sesi tetap jalan di memori.
  }
}

export function getAllSessions(): Record<string, Session> {
  return read<Record<string, Session>>(SESSIONS_KEY, {});
}

export function getSession(id: string): Session | undefined {
  return getAllSessions()[id];
}

export function saveSession(session: Session) {
  const all = getAllSessions();
  all[session.id] = session;

  // Batasi jumlah riwayat agar localStorage tidak membengkak.
  const finished = Object.values(all)
    .filter((s) => s.finishedAt)
    .sort((a, b) => (b.finishedAt ?? 0) - (a.finishedAt ?? 0));
  for (const old of finished.slice(MAX_FINISHED)) delete all[old.id];

  write(SESSIONS_KEY, all);
}

export function deleteSession(id: string) {
  const all = getAllSessions();
  delete all[id];
  write(SESSIONS_KEY, all);
}

export function getFinishedSessions(): Session[] {
  return Object.values(getAllSessions())
    .filter((s) => s.finishedAt)
    .sort((a, b) => (b.finishedAt ?? 0) - (a.finishedAt ?? 0));
}

export function clearFinishedSessions() {
  const all = getAllSessions();
  for (const s of Object.values(all)) if (s.finishedAt) delete all[s.id];
  write(SESSIONS_KEY, all);
}

export function getActiveSession(): Session | undefined {
  const id = read<string | null>(ACTIVE_KEY, null);
  if (!id) return undefined;
  const s = getSession(id);
  return s && !s.finishedAt ? s : undefined;
}

export function setActiveSessionId(id: string | null) {
  if (id) write(ACTIVE_KEY, id);
  else localStorage.removeItem(ACTIVE_KEY);
}
