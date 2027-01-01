// Pure quiz logic: no DOM and no storage, so it can be tested with Node.

// Source: svh.nl (computerexamen Sociale Hygiëne): 40 questions, 40 minutes, at least 29 correct.
export const EXAM = { questions: 40, minutes: 40, passMark: 29 };

export const CHAPTERS = [
  { id: 'H1', name: 'Sociale Hygiëne, Doelgroepen & Wetgeving' },
  { id: 'H2', name: 'Omgaan met gasten & Communicatie' },
  { id: 'H3', name: 'Regelhandhaving, Deurbeleid & Samenwerking' },
  { id: 'H4', name: 'Risicogedrag (A1/A2/B1/B2/C/D)' },
  { id: 'H5', name: 'De 5 Gespreksmodellen' },
  { id: 'H6', name: 'Alcohol, BAG & Wetgeving' },
  { id: 'H7', name: 'Drugs, Opiumwet, AHOJ-GI & Lachgas' },
  { id: 'H8', name: 'Tabak, E-sigaret & Rookverbod' },
  { id: 'H9', name: 'Gokken, WOK & Kansspelautomaten' },
  { id: 'H10', name: 'Inrichting, Veiligheid, BHV & Brand' }
];

// Spaced repetition: days until a question is due again, per Leitner box.
const DAY = 24 * 60 * 60 * 1000;
const BOX_DAYS = [0, 1, 3, 7, 14, 30];
// From this box on (right twice in a row) a question counts as mastered.
const MASTERED_BOX = 2;
const NO_REPEAT = 10;

export function shuffle(list, random = Math.random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function parseQuestions(raw) {
  if (!Array.isArray(raw)) throw new Error('questions.json moet een JSON-array zijn.');
  const questions = raw
    .filter(q => q && q.id != null && q.question && Array.isArray(q.answers) && q.answers.length > 1)
    .map(q => ({
      id: String(q.id),
      chapter: String(q.chapter || 'H1').trim().toUpperCase(),
      question: String(q.question),
      answers: q.answers.map(String), // answers[0] is the correct one
      explanation: q.explanation ? String(q.explanation) : ''
    }));
  if (questions.length === 0) throw new Error('Er zijn geen geldige vragen gevonden in questions.json.');
  return questions;
}

// ---------- Statistics ----------

// Records saved before spaced repetition existed have no box; estimate one.
export function boxOf(stat) {
  if (!stat || !stat.seen) return 0;
  if (Number.isInteger(stat.box)) return stat.box;
  if (!stat.correct) return 0;
  if (!stat.wrong) return Math.min(stat.correct, MASTERED_BOX);
  return stat.correct > stat.wrong ? 1 : 0;
}

export function recordAnswer(stat, isCorrect, now = Date.now()) {
  const prev = stat || {};
  const box = isCorrect ? Math.min(boxOf(prev) + 1, BOX_DAYS.length - 1) : 0;
  return {
    seen: (prev.seen || 0) + 1,
    correct: (prev.correct || 0) + (isCorrect ? 1 : 0),
    wrong: (prev.wrong || 0) + (isCorrect ? 0 : 1),
    box,
    due: now + BOX_DAYS[box] * DAY
  };
}

export const isMastered = stat => boxOf(stat) >= MASTERED_BOX;
export const isMistake = stat => Boolean(stat && stat.wrong > 0) && !isMastered(stat);

export function chapterProgress(questions, stats) {
  return CHAPTERS.map(ch => {
    const own = questions.filter(q => q.chapter === ch.id);
    let correct = 0;
    let answered = 0;
    own.forEach(q => {
      const st = stats[q.id];
      if (!st) return;
      correct += st.correct || 0;
      answered += (st.correct || 0) + (st.wrong || 0);
    });
    return {
      ...ch,
      total: own.length,
      mastered: own.filter(q => isMastered(stats[q.id])).length,
      accuracy: answered ? Math.round((correct / answered) * 100) : null
    };
  });
}

// ---------- Selecting questions ----------

// Spreads the exam over the chapters in proportion to the size of each chapter.
export function buildExam(questions, size = EXAM.questions, random = Math.random) {
  const groups = new Map();
  shuffle(questions, random).forEach(q => {
    if (!groups.has(q.chapter)) groups.set(q.chapter, []);
    groups.get(q.chapter).push(q);
  });
  const count = Math.min(size, questions.length);
  const quotas = shuffle([...groups.values()], random).map(list => {
    const exact = (list.length / questions.length) * count;
    return { list, take: Math.floor(exact), rest: exact % 1 };
  });
  let missing = count - quotas.reduce((sum, q) => sum + q.take, 0);
  quotas.sort((a, b) => b.rest - a.rest).forEach(q => {
    if (missing > 0 && q.take < q.list.length) {
      q.take++;
      missing--;
    }
  });
  return shuffle(quotas.flatMap(q => q.list.slice(0, q.take)), random);
}

function weight(stat, now) {
  if (!stat || !stat.seen) return 5;
  if ((stat.due || 0) > now) return 1;
  return isMistake(stat) ? 8 : 4;
}

export function pickNext(questions, stats, recentIds, { smart = true, now = Date.now(), random = Math.random } = {}) {
  const skip = Math.min(NO_REPEAT, questions.length - 1);
  const recent = new Set(skip > 0 ? recentIds.slice(-skip) : []);
  const pool = questions.filter(q => !recent.has(q.id));
  const weights = pool.map(q => (smart ? weight(stats[q.id], now) : 1));
  let r = random() * weights.reduce((a, b) => a + b, 0);
  const i = weights.findIndex(w => (r -= w) < 0);
  return pool[i === -1 ? pool.length - 1 : i];
}

// ---------- Session ----------
// A session is plain JSON so it survives a refresh:
// { mode, chapterId, feedback, items: [{ id, order, selected }], index, startedAt, deadline, finishedAt }
// `order` holds indexes into question.answers as shown on screen; `selected` is a position in `order`.

export function createItem(question, random = Math.random) {
  return { id: question.id, order: shuffle(question.answers.map((_, i) => i), random), selected: null };
}

export const correctPosition = item => item.order.indexOf(0);
export const isItemCorrect = item => item.selected !== null && item.order[item.selected] === 0;

export function createSession({ mode, chapterId = null, feedback = true, questions, now = Date.now(), random = Math.random }) {
  return {
    mode,
    chapterId,
    feedback,
    items: questions.map(q => createItem(q, random)),
    index: 0,
    startedAt: now,
    deadline: mode === 'exam' ? now + EXAM.minutes * 60 * 1000 : null,
    finishedAt: null
  };
}

// Rejects sessions that no longer match the question bank.
export function isValidSession(session, byId) {
  return Boolean(
    session &&
    Array.isArray(session.items) &&
    session.items.length > 0 &&
    Number.isInteger(session.index) &&
    session.items[session.index] &&
    session.items.every(item => {
      const q = item && byId.get(item.id);
      return q && Array.isArray(item.order) &&
        item.order.length === q.answers.length &&
        q.answers.every((_, i) => item.order.includes(i)) &&
        (item.selected === null || (Number.isInteger(item.selected) && item.selected >= 0 && item.selected < item.order.length));
    })
  );
}

export function scoreSession(session, byId) {
  // Unanswered questions count as wrong in an exam; elsewhere they were simply not reached.
  const items = session.mode === 'exam' ? session.items : session.items.filter(i => i.selected !== null);
  const total = items.length;
  const correct = items.filter(isItemCorrect).length;
  const chapters = CHAPTERS.map(ch => {
    const own = items.filter(i => byId.get(i.id).chapter === ch.id);
    return { ...ch, total: own.length, correct: own.filter(isItemCorrect).length };
  }).filter(ch => ch.total > 0);
  // Scale the pass mark in case the question bank holds fewer than 40 questions.
  const passMark = Math.ceil((EXAM.passMark / EXAM.questions) * total);
  return {
    items,
    total,
    correct,
    chapters,
    passMark,
    pct: total ? Math.round((correct / total) * 100) : 0,
    passed: session.mode === 'exam' ? correct >= passMark : null
  };
}

export function formatTime(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
