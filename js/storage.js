const STATS_KEY = 'svh_quiz_stats_v1';
const SESSION_KEY = 'svh_quiz_session_v1';

// Storage can be full or blocked (private mode); the app keeps working without it.
function read(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export const loadStats = () => read(STATS_KEY) || {};
export const saveStats = stats => write(STATS_KEY, stats);
export const loadSession = () => read(SESSION_KEY);
export const saveSession = session => write(SESSION_KEY, session);
