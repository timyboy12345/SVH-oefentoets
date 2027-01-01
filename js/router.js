import { $, state } from './ui.js';

const VIEWS = { home: 'viewHome', quiz: 'viewQuiz', results: 'viewResults', study: 'viewStudy' };
const onShow = {};
let current = null;

export const currentView = () => current;
export const registerView = (name, render) => { onShow[name] = render; };

// The quiz and results views only make sense with a matching session.
function resolve(name) {
  const { session } = state;
  if (name === 'quiz' && session) return session.finishedAt ? 'results' : 'quiz';
  if (name === 'results' && session) return session.finishedAt ? 'results' : 'quiz';
  return name === 'study' ? 'study' : 'home';
}

export function navigate(requested, { replace = false } = {}) {
  const name = resolve(requested);
  if (location.hash !== `#${name}`) {
    history[replace ? 'replaceState' : 'pushState'](null, '', `#${name}`);
  }
  show(name);
}

function show(name) {
  current = name;
  Object.entries(VIEWS).forEach(([key, id]) => $(id).classList.toggle('hidden', key !== name));
  onShow[name]?.();
  window.scrollTo({ top: 0 });
}

export function startRouter() {
  const fromHash = () => navigate(location.hash.slice(1) || 'home', { replace: true });
  window.addEventListener('popstate', fromHash);
  fromHash();
}
