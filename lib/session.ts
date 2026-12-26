import { useSyncExternalStore } from "react";

export interface Session {
  token: string;
  user: { id: string; email: string };
}

const STORAGE_KEY = "documind.session";
const listeners = new Set<() => void>();

let expired = false;
// React needs the same object back while nothing has changed.
let cachedRaw: string | null = null;
let cachedSession: Session | null = null;

const notify = () => listeners.forEach((listener) => listener());

export function getSession(): Session | null {
  const raw = window.sessionStorage.getItem(STORAGE_KEY);

  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedSession = raw ? (JSON.parse(raw) as Session) : null;
    } catch {
      cachedSession = null;
    }
  }

  return cachedSession;
}

export function startSession({ token, user }: Session) {
  expired = false;
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
  notify();
}

export function endSession(options: { expired?: boolean } = {}) {
  expired = options.expired ?? false;
  window.sessionStorage.removeItem(STORAGE_KEY);
  notify();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/**
 * The signed-in session, `null` when signed out, or `undefined` while the
 * static page is loading and the browser hasn't been asked yet.
 */
export const useSession = () =>
  useSyncExternalStore<Session | null | undefined>(
    subscribe,
    getSession,
    () => undefined,
  );

/** True when the server ended the last session, rather than the user. */
export const useSessionExpired = () =>
  useSyncExternalStore(
    subscribe,
    () => expired,
    () => false,
  );
