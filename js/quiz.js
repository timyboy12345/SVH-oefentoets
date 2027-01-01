import { $, el, toggle, announce, state } from './ui.js';
import { navigate, currentView, registerView } from './router.js';
import { saveSession, saveStats } from './storage.js';
import {
  buildExam, correctPosition, createItem, createSession, formatTime,
  isItemCorrect, isMistake, pickNext, recordAnswer, shuffle
} from './logic.js';

const letter = i => String.fromCharCode(65 + i);
const currentItem = () => state.session.items[state.session.index];
const isBlindExam = () => state.session.mode === 'exam' && !state.session.feedback;

function pickInfinite(items = []) {
  return pickNext(state.questions, state.stats, items.map(i => i.id), { smart: $('chkSmartMode').checked });
}

export function startQuiz(mode, chapterId = null) {
  let questions;
  if (mode === 'exam') questions = buildExam(state.questions);
  else if (mode === 'chapter') questions = shuffle(state.questions.filter(q => q.chapter === chapterId));
  else if (mode === 'mistakes') questions = shuffle(state.questions.filter(q => isMistake(state.stats[q.id])));
  else questions = [pickInfinite()];
  if (questions.length === 0) {
    navigate('home');
    return;
  }

  state.session = createSession({
    mode,
    chapterId,
    questions,
    feedback: mode !== 'exam' || $('chkExamFeedback').checked
  });
  saveSession(state.session);
  navigate('quiz');
}

export function sessionLabel({ mode, chapterId }) {
  if (mode === 'exam') return 'Proefexamen';
  if (mode === 'chapter') return `Hoofdstuk ${chapterId}`;
  return mode === 'mistakes' ? 'Mijn fouten' : 'Oneindige modus';
}

function record(item) {
  state.stats[item.id] = recordAnswer(state.stats[item.id], isItemCorrect(item));
}

function renderQuiz() {
  const { session } = state;
  const item = currentItem();
  const q = state.byId.get(item.id);
  const total = session.items.length;
  const answered = session.items.filter(i => i.selected !== null).length;
  const infinite = session.mode === 'infinite';
  const blind = isBlindExam();

  $('quizModeLabel').textContent = sessionLabel(session);
  $('quizProgressText').textContent = infinite ? `Vraag ${session.index + 1}` : `Vraag ${session.index + 1} van ${total}`;
  $('quizScoreText').textContent = blind
    ? `${answered} beantwoord`
    : `Score: ${session.items.filter(isItemCorrect).length} goed`;
  $('quizProgressBar').style.width = infinite ? '100%' : `${((blind ? answered : session.index + 1) / total) * 100}%`;
  toggle('quizTimer', session.deadline !== null);

  $('qChapterBadge').textContent = q.chapter;
  const st = state.stats[q.id];
  $('qStatsBadge').textContent = st
    ? `Gezien: ${st.seen}× • Goed: ${st.correct}× • Fout: ${st.wrong}×`
    : 'Nieuwe vraag';
  toggle('qStatsBadge', !blind);
  $('qText').textContent = q.question;

  const showAnswer = session.feedback && item.selected !== null;
  const correct = correctPosition(item);
  $('qOptions').replaceChildren(...item.order.map((answerIndex, i) => {
    const btn = el('button', 'option-btn p-3.5 flex items-start gap-3 text-sm sm:text-[15px] text-xs-tight');
    btn.type = 'button';
    btn.append(
      el('span', 'opt-letter inline-flex items-center justify-center w-6 h-6 rounded-lg border border-slate-300 bg-blue-50 font-bold text-xs text-slate-900 shrink-0 mt-0.5', letter(i)),
      el('span', 'flex-1 leading-snug pt-0.5', q.answers[answerIndex])
    );
    if (blind) btn.setAttribute('aria-pressed', String(item.selected === i));
    if (showAnswer) {
      btn.disabled = true;
      btn.classList.add(i === correct ? 'opt-correct' : i === item.selected ? 'opt-wrong' : 'opt-muted');
    }
    btn.addEventListener('click', () => answer(i));
    return btn;
  }));

  renderFeedback(q, item, showAnswer);
  renderControls(blind, showAnswer);
}

function renderFeedback(q, item, visible) {
  toggle('qFeedback', visible);
  if (!visible) return;
  const ok = isItemCorrect(item);
  const right = letter(correctPosition(item));
  $('qFeedback').className = `rounded-xl border-2 p-4 space-y-2.5 bg-white ${ok ? 'border-blue-600' : 'border-slate-900'}`;
  $('qFeedbackTitle').className = `text-sm font-bold ${ok ? 'text-blue-700' : 'text-slate-900'}`;
  $('qFeedbackTitle').textContent = ok
    ? `✓ Juist — Optie ${right} is het goede antwoord`
    : `✗ Onjuist — Je koos ${letter(item.selected)}, het juiste antwoord is ${right}`;
  $('qExplanation').textContent = q.explanation;
  toggle('qExplanationBox', Boolean(q.explanation));
}

function renderControls(blind, showAnswer) {
  const { session } = state;
  const last = session.mode !== 'infinite' && session.index === session.items.length - 1;

  toggle('btnPrevQuestion', blind);
  $('btnPrevQuestion').disabled = session.index === 0;
  toggle('btnNextQuestion', blind ? !last : showAnswer);
  $('btnNextQuestion').textContent = last ? 'Bekijk resultaat →' : 'Volgende vraag →';
  toggle('btnFinishInfinite', session.mode === 'infinite' && session.items.some(i => i.selected !== null));
  toggle('submitConfirmBar', false);
  toggle('examNav', blind);
  if (!blind) return;

  $('examNavGrid').replaceChildren(...session.items.map((item, i) => {
    const done = item.selected !== null;
    const btn = el('button', `nav-dot${done ? ' is-answered' : ''}`, String(i + 1));
    btn.type = 'button';
    btn.setAttribute('aria-label', `Vraag ${i + 1}, ${done ? 'beantwoord' : 'nog open'}`);
    if (i === session.index) btn.setAttribute('aria-current', 'true');
    btn.addEventListener('click', () => goTo(i));
    return btn;
  }));
}

function answer(position) {
  const { session } = state;
  const item = currentItem();
  if (session.feedback && item.selected !== null) return;
  item.selected = position;
  if (session.feedback) {
    record(item);
    saveStats(state.stats);
  }
  saveSession(session);
  renderQuiz();

  // Re-rendering replaces the buttons, so put the keyboard focus back in a useful place.
  if (session.feedback) {
    $('btnNextQuestion').focus({ preventScroll: true });
    announce(`${$('qFeedbackTitle').textContent}. ${$('qExplanation').textContent}`);
  } else {
    $('qOptions').children[position].focus({ preventScroll: true });
  }
}

function goTo(index) {
  state.session.index = index;
  saveSession(state.session);
  renderQuiz();
  window.scrollTo({ top: 0 });
  $('qText').focus({ preventScroll: true });
}

function next() {
  const { session } = state;
  if (session.mode === 'infinite') session.items.push(createItem(pickInfinite(session.items)));
  if (session.index < session.items.length - 1) goTo(session.index + 1);
  else finish();
}

function finish() {
  const { session } = state;
  if (!session || session.finishedAt) return;
  session.finishedAt = Math.min(Date.now(), session.deadline ?? Infinity);
  // Without direct feedback answers can still change, so they only count once handed in.
  if (isBlindExam()) {
    session.items.filter(i => i.selected !== null).forEach(record);
    saveStats(state.stats);
  }
  saveSession(session);
  navigate('results', { replace: currentView() === 'quiz' });
}

function requestSubmit() {
  const open = state.session.items.filter(i => i.selected === null).length;
  $('submitConfirmText').textContent = open
    ? `Je hebt nog ${open} ${open === 1 ? 'vraag' : 'vragen'} niet beantwoord. Open vragen tellen als fout. Toch inleveren?`
    : 'Weet je zeker dat je het examen wilt inleveren?';
  toggle('submitConfirmBar', true);
  $('btnConfirmSubmit').focus();
}

function tick() {
  const { session } = state;
  if (!session || session.finishedAt || session.deadline === null) return;
  const left = session.deadline - Date.now();
  if (left <= 0) {
    finish();
    announce('De tijd is om. Je examen is ingeleverd.');
    return;
  }
  $('quizTimer').textContent = formatTime(left);
}

export function setupQuiz() {
  registerView('quiz', () => {
    tick();
    // An exam whose time ran out while the app was closed is handed in by tick().
    if (state.session.finishedAt) return;
    renderQuiz();
    $('qText').focus({ preventScroll: true });
  });
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', tick);

  $('btnQuitQuiz').addEventListener('click', () => navigate('home'));
  $('btnPrevQuestion').addEventListener('click', () => goTo(state.session.index - 1));
  $('btnNextQuestion').addEventListener('click', next);
  $('btnFinishInfinite').addEventListener('click', finish);
  $('btnSubmitExam').addEventListener('click', requestSubmit);
  $('btnConfirmSubmit').addEventListener('click', finish);
  $('btnCancelSubmit').addEventListener('click', () => {
    toggle('submitConfirmBar', false);
    $('btnSubmitExam').focus();
  });
}
