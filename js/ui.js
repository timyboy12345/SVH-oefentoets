export const $ = id => document.getElementById(id);

export function el(tag, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== '') node.textContent = text;
  return node;
}

export const toggle = (id, visible) => $(id).classList.toggle('hidden', !visible);
export const setPressed = (id, pressed) => $(id).setAttribute('aria-pressed', String(pressed));

// Reads a message to screen reader users.
export function announce(text) {
  $('liveRegion').textContent = text;
}

// Shared state; filled in main.js once the data is loaded.
export const state = {
  questions: [],
  byId: new Map(),
  stats: {},
  session: null
};
