import { $, el, toggle, setPressed, announce } from './ui.js';
import { navigate } from './router.js';
import { CHAPTERS } from './logic.js';

let theory = [];
let flashcards = [];
let index = 0;
let flipped = false;

function renderTheory() {
  const query = $('studySearch').value.toLowerCase().trim();
  const chapter = $('studyChapterFilter').value;
  const cards = theory.filter(c =>
    (chapter === 'ALL' || c.chapter === chapter) &&
    [c.title, ...c.sections.flatMap(s => [s.heading, ...s.items])].join(' ').toLowerCase().includes(query)
  );
  if (cards.length === 0) {
    $('theoryCards').replaceChildren(el('div', 'card p-5 text-sm text-slate-700 text-center', 'Geen theoriekaarten gevonden voor deze zoekopdracht.'));
    return;
  }
  $('theoryCards').replaceChildren(...cards.map(c => {
    const card = el('article', 'card p-5 card-pad space-y-3.5');
    card.append(
      el('span', 'inline-block text-[11px] font-bold uppercase tracking-wide text-white bg-slate-900 px-2.5 py-0.5 rounded-full', c.chapter),
      el('h3', 'text-base font-bold text-slate-900', c.title)
    );
    c.sections.forEach(s => {
      const list = el('ul', 'space-y-1.5 text-sm text-slate-800 leading-relaxed text-xs-tight list-disc pl-5 marker:text-blue-600');
      list.append(...s.items.map(item => el('li', '', item)));
      const section = el('div', 'space-y-1.5');
      section.append(el('h4', 'text-xs font-bold uppercase tracking-wide text-blue-800 border-b border-blue-100 pb-1', s.heading), list);
      card.append(section);
    });
    return card;
  }));
}

function setFlipped(value) {
  flipped = value;
  $('flashcardInner').classList.toggle('is-flipped', value);
  // Hide the side that faces away from screen readers.
  $('fcFrontFace').setAttribute('aria-hidden', String(value));
  $('fcBackFace').setAttribute('aria-hidden', String(!value));
}

function renderFlashcard() {
  const fc = flashcards[index];
  if (!fc) return;
  $('fcCounter').textContent = `Kaart ${index + 1} van ${flashcards.length}`;
  $('fcTag').textContent = fc.tag;
  $('fcFront').textContent = fc.q;
  $('fcBack').textContent = fc.a;
  setFlipped(false);
}

function move(step) {
  index = (index + step + flashcards.length) % flashcards.length;
  renderFlashcard();
  announce(`${$('fcCounter').textContent}: ${flashcards[index].q}`);
}

function showTab(cards) {
  toggle('studyTheoryPane', !cards);
  toggle('studyFlashcardsPane', cards);
  setPressed('tabTheory', !cards);
  setPressed('tabFlashcards', cards);
}

export function setupStudy(data) {
  ({ theory, flashcards } = data);
  CHAPTERS.forEach(ch => $('studyChapterFilter').append(new Option(`${ch.id}: ${ch.name}`, ch.id)));
  $('studySearch').addEventListener('input', renderTheory);
  $('studyChapterFilter').addEventListener('change', renderTheory);
  $('btnQuitStudy').addEventListener('click', () => navigate('home'));
  $('tabTheory').addEventListener('click', () => showTab(false));
  $('tabFlashcards').addEventListener('click', () => showTab(true));
  $('flashcardBox').addEventListener('click', () => {
    setFlipped(!flipped);
    announce(flipped ? flashcards[index].a : flashcards[index].q);
  });
  $('btnFcPrev').addEventListener('click', () => move(-1));
  $('btnFcNext').addEventListener('click', () => move(1));
  renderTheory();
  renderFlashcard();
}
