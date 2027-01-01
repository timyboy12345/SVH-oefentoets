import { $, el, toggle, setPressed, state } from './ui.js';
import { navigate, registerView } from './router.js';
import { tally } from './tally.js';
import { correctPosition, isItemCorrect, scoreSession } from './logic.js';
import { sessionLabel, startQuiz } from './quiz.js';

const letter = i => String.fromCharCode(65 + i);
let onlyWrong = false;

function resultText(session, score) {
  if (session.mode !== 'exam') return 'Bekijk hieronder je antwoorden met uitleg.';
  const timeUp = session.finishedAt >= session.deadline ? 'De tijd was om. ' : '';
  return timeUp + (score.passed
    ? `Goed gedaan! Je hebt de examennorm van ${score.passMark} goede antwoorden gehaald.`
    : `Voor een voldoende heb je ${score.passMark} goede antwoorden nodig. Bekijk hieronder de uitleg bij de vragen.`);
}

function renderResults() {
  const { session } = state;
  const score = scoreSession(session, state.byId);

  $('resStatusBadge').textContent = score.passed === null
    ? `${sessionLabel(session)} afgerond`
    : score.passed ? '✓ Geslaagd' : '✗ Niet geslaagd';
  $('resStatusBadge').className = `text-lg font-bold ${score.passed === false ? 'text-slate-900' : 'text-blue-700'}`;
  $('resScoreHeadline').textContent = `${score.correct} / ${score.total} goed (${score.pct}%)`;
  $('resSubtext').textContent = resultText(session, score);
  $('btnRetake').textContent = session.mode === 'exam' ? 'Nieuw proefexamen' : 'Opnieuw oefenen';

  toggle('resCoaster', session.mode === 'exam');
  if (session.mode === 'exam') {
    $('resTally').replaceChildren(tally(score.correct, score.total));
    $('resTallyText').textContent = `${score.correct} van de ${score.total}`;
  }

  toggle('resChapters', score.chapters.length > 1);
  $('resChapterList').replaceChildren(...score.chapters.map(ch => {
    const row = el('li', 'flex items-center justify-between gap-3 py-2');
    const btn = el('button', 'btn-secondary text-sm px-3 py-1.5 shrink-0', 'Oefenen');
    btn.type = 'button';
    btn.setAttribute('aria-label', `Hoofdstuk ${ch.id} oefenen`);
    btn.addEventListener('click', () => startQuiz('chapter', ch.id));
    row.append(
      el('span', 'flex-1 text-base text-slate-800', `${ch.id}: ${ch.name}`),
      el('span', 'text-base font-bold text-slate-900 whitespace-nowrap', `${ch.correct} / ${ch.total}`),
      btn
    );
    return row;
  }));

  renderList(score.items);
}

function renderList(allItems) {
  setPressed('btnFilterAll', !onlyWrong);
  setPressed('btnFilterWrong', onlyWrong);
  const items = onlyWrong ? allItems.filter(i => !isItemCorrect(i)) : allItems;
  if (items.length === 0) {
    $('resultsList').replaceChildren(el('p', 'text-base text-slate-700 text-center py-4', 'Geen foute antwoorden gevonden.'));
    return;
  }
  $('resultsList').replaceChildren(...items.map(renderItem));
}

function renderItem(item) {
  const q = state.byId.get(item.id);
  const ok = isItemCorrect(item);
  const describe = pos => `${letter(pos)} (${q.answers[item.order[pos]]})`;

  const box = el('div', `p-4 rounded space-y-2 ${ok ? 'border border-blue-400 bg-blue-50' : 'border-2 border-slate-900 bg-white'}`);
  const header = el('div', 'flex items-center justify-between gap-2 text-sm font-bold');
  header.append(
    el('span', 'text-blue-800', q.chapter),
    el('span', ok ? 'text-blue-700' : 'text-slate-900', ok ? '✓ Juist' : item.selected === null ? '✗ Niet beantwoord' : '✗ Onjuist')
  );
  box.append(header, el('div', 'text-base font-semibold text-slate-900', q.question));
  if (!ok && item.selected !== null) {
    box.append(el('div', 'text-sm text-slate-700', `Jouw antwoord: ${describe(item.selected)}`));
  }
  box.append(el('div', 'text-sm text-slate-700', `Juist antwoord: ${describe(correctPosition(item))}`));
  if (q.explanation) {
    const exp = el('div', `text-sm p-2.5 rounded ${ok ? 'bg-white border border-blue-200 text-slate-800' : 'bg-slate-900 text-white'}`);
    exp.append(el('strong', '', 'Uitleg: '), q.explanation);
    box.append(exp);
  }
  return box;
}

export function setupResults() {
  registerView('results', () => {
    onlyWrong = false;
    renderResults();
    $('resScoreHeadline').focus({ preventScroll: true });
  });
  const filter = value => () => {
    onlyWrong = value;
    renderList(scoreSession(state.session, state.byId).items);
  };
  $('btnFilterAll').addEventListener('click', filter(false));
  $('btnFilterWrong').addEventListener('click', filter(true));
  $('btnBackHomeFromRes').addEventListener('click', () => navigate('home'));
  $('btnRetake').addEventListener('click', () => startQuiz(state.session.mode, state.session.chapterId));
}
