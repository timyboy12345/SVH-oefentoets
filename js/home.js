import { $, el, toggle, state } from './ui.js';
import { navigate, registerView } from './router.js';
import { saveStats } from './storage.js';
import { tally } from './tally.js';
import { CHAPTERS, EXAM, chapterProgress, isMistake } from './logic.js';
import { sessionLabel, startQuiz } from './quiz.js';

function renderHome() {
  const { session, stats, questions, byId } = state;

  const open = session && !session.finishedAt;
  toggle('resumeCard', Boolean(open));
  if (open) {
    const answered = session.items.filter(i => i.selected !== null).length;
    $('resumeText').textContent = `${sessionLabel(session)}: ${answered} ${answered === 1 ? 'vraag' : 'vragen'} beantwoord${session.deadline ? '. De examentijd loopt door.' : '.'}`;
  }

  // Ignore statistics of questions that are no longer in the question bank.
  const known = Object.keys(stats).filter(id => byId.has(id)).map(id => stats[id]);
  const sum = key => known.reduce((total, st) => total + (st[key] || 0), 0);
  const correct = sum('correct');
  const wrong = sum('wrong');
  $('statSeen').textContent = `${known.filter(st => st.seen > 0).length} / ${questions.length}`;
  $('statCorrect').textContent = correct;
  $('statWrong').textContent = wrong;
  $('statAccuracy').textContent = `${correct + wrong ? Math.round((correct / (correct + wrong)) * 100) : 0}%`;

  const mistakes = questions.filter(q => isMistake(stats[q.id])).length;
  $('btnStartMistakes').disabled = mistakes === 0;
  $('btnStartMistakes').textContent = mistakes ? `Oefen mijn fouten (${mistakes})` : 'Nog geen fouten om te oefenen';

  $('chapterProgressList').replaceChildren(...chapterProgress(questions, stats).map(ch => {
    const pct = ch.total ? (ch.mastered / ch.total) * 100 : 0;
    const row = el('li');
    const btn = el('button', 'w-full text-left py-3 grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_8rem_11rem] items-center gap-x-4 gap-y-1.5 hover:bg-blue-50');
    btn.type = 'button';
    const track = el('span', 'order-last sm:order-none col-span-2 sm:col-span-1 block h-1.5 bg-blue-100');
    const bar = el('span', 'block h-full bg-blue-600');
    bar.style.width = `${pct}%`;
    track.append(bar);
    btn.append(
      el('span', 'text-base font-semibold text-slate-900', `${ch.id}: ${ch.name}`),
      track,
      el('span', 'text-sm text-slate-600 text-right', `${ch.mastered}/${ch.total} beheerst${ch.accuracy === null ? '' : `, ${ch.accuracy}% goed`}`)
    );
    btn.addEventListener('click', () => startQuiz('chapter', ch.id));
    row.append(btn);
    return row;
  }));
}

export function setupHome() {
  CHAPTERS.forEach(ch => $('selectChapter').append(new Option(`${ch.id}: ${ch.name}`, ch.id)));
  $('passTally').append(tally(EXAM.passMark, EXAM.questions));
  registerView('home', renderHome);

  $('btnHomeLogo').addEventListener('click', () => navigate('home'));
  $('btnResume').addEventListener('click', () => navigate('quiz'));
  $('btnStartExam').addEventListener('click', () => startQuiz('exam'));
  $('btnStartInfinite').addEventListener('click', () => startQuiz('infinite'));
  $('btnStartChapter').addEventListener('click', () => startQuiz('chapter', $('selectChapter').value));
  $('btnStartMistakes').addEventListener('click', () => startQuiz('mistakes'));
  $('btnStartStudy').addEventListener('click', () => navigate('study'));

  $('btnAskReset').addEventListener('click', () => {
    toggle('resetConfirmBar', true);
    $('btnCancelReset').focus();
  });
  const closeReset = () => {
    toggle('resetConfirmBar', false);
    $('btnAskReset').focus();
  };
  $('btnCancelReset').addEventListener('click', closeReset);
  $('btnConfirmReset').addEventListener('click', () => {
    state.stats = {};
    saveStats(state.stats);
    renderHome();
    closeReset();
  });
}

// Shown when the question bank cannot be loaded; the study mode keeps working.
export function showQuestionsError(err) {
  $('questionsStatus').textContent = `De vragen konden niet worden geladen (${err.message}). Controleer je internetverbinding en probeer het opnieuw.`;
  toggle('questionsStatus', true);
  ['btnStartExam', 'btnStartInfinite', 'btnStartChapter', 'btnStartMistakes'].forEach(id => {
    $(id).disabled = true;
    $(id).textContent = 'Niet beschikbaar';
  });
}
