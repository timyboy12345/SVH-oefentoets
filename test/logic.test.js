import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  EXAM, CHAPTERS, parseQuestions, buildExam, pickNext, recordAnswer, boxOf, isMistake, isMastered,
  createSession, isValidSession, scoreSession, chapterProgress, formatTime
} from '../js/logic.js';

const questions = parseQuestions(JSON.parse(readFileSync(new URL('../questions.json', import.meta.url))));
const byId = new Map(questions.map(q => [q.id, q]));
const DAY = 24 * 60 * 60 * 1000;

test('an exam has 40 unique questions spread over all chapters', () => {
  for (let run = 0; run < 50; run++) {
    const exam = buildExam(questions);
    assert.equal(exam.length, EXAM.questions);
    assert.equal(new Set(exam.map(q => q.id)).size, EXAM.questions);
    CHAPTERS.forEach(ch => {
      const expected = (questions.filter(q => q.chapter === ch.id).length / questions.length) * EXAM.questions;
      const actual = exam.filter(q => q.chapter === ch.id).length;
      assert.ok(Math.abs(actual - expected) < 1, `${ch.id}: ${actual} instead of about ${expected}`);
    });
  }
});

test('an exam works with a small question bank', () => {
  assert.equal(buildExam(questions.slice(0, 7)).length, 7);
});

test('the pass mark is 29 of 40 and open questions count as wrong', () => {
  const session = createSession({ mode: 'exam', questions: buildExam(questions) });
  const answerCorrectly = n => session.items.forEach((item, i) => { item.selected = i < n ? item.order.indexOf(0) : null; });
  answerCorrectly(28);
  assert.equal(scoreSession(session, byId).passed, false);
  answerCorrectly(29);
  const score = scoreSession(session, byId);
  assert.equal(score.passed, true);
  assert.equal(score.total, 40);
  assert.equal(score.chapters.reduce((sum, ch) => sum + ch.total, 0), 40);
});

test('practice sessions only score answered questions and have no pass mark', () => {
  const session = createSession({ mode: 'infinite', questions: questions.slice(0, 2) });
  session.items[0].selected = session.items[0].order.indexOf(0);
  const score = scoreSession(session, byId);
  assert.deepEqual([score.correct, score.total, score.passed], [1, 1, null]);
});

test('a question is mastered after two correct answers in a row', () => {
  let st = recordAnswer(undefined, false, 0);
  assert.ok(isMistake(st));
  st = recordAnswer(st, true, 0);
  assert.ok(isMistake(st));
  assert.equal(st.due, DAY);
  st = recordAnswer(st, true, 0);
  assert.ok(isMastered(st) && !isMistake(st));
  assert.deepEqual([st.seen, st.correct, st.wrong], [3, 2, 1]);
  assert.ok(isMistake(recordAnswer(st, false, 0)));
});

test('statistics saved by the previous version still work', () => {
  assert.equal(boxOf({ seen: 5, correct: 5, wrong: 0 }), 2);
  assert.equal(boxOf({ seen: 3, correct: 1, wrong: 2 }), 0);
  assert.ok(isMistake({ seen: 3, correct: 2, wrong: 1 }));
  assert.equal(chapterProgress(questions, { q001: { seen: 2, correct: 1, wrong: 1 } })[0].accuracy, 50);
});

test('smart practice prefers mistakes and does not repeat recent questions', () => {
  const pool = questions.slice(0, 20);
  const stats = Object.fromEntries(pool.map(q => [q.id, { seen: 1, correct: 1, wrong: 0, box: 1, due: Infinity }]));
  stats.q005 = { seen: 1, correct: 0, wrong: 1, box: 0, due: 0 };
  let hits = 0;
  for (let i = 0; i < 2000; i++) if (pickNext(pool, stats, []).id === 'q005') hits++;
  assert.ok(hits > 400, `picked ${hits} times; unweighted would be about 100`);
  const recent = pool.slice(0, 10).map(q => q.id);
  for (let i = 0; i < 200; i++) assert.ok(!recent.includes(pickNext(pool, stats, recent).id));
  assert.equal(pickNext(pool.slice(0, 1), {}, [pool[0].id]).id, pool[0].id);
});

test('damaged or outdated sessions are rejected', () => {
  const session = createSession({ mode: 'chapter', questions: questions.slice(0, 3) });
  const copy = change => { const s = structuredClone(session); change(s); return s; };
  assert.ok(isValidSession(session, byId));
  assert.ok(!isValidSession(null, byId));
  assert.ok(!isValidSession(copy(s => { s.items[0].id = 'weg'; }), byId));
  assert.ok(!isValidSession(copy(s => { s.index = 9; }), byId));
  assert.ok(!isValidSession(copy(s => { s.items[0].order = [0, 0, 1]; }), byId));
});

test('formatTime', () => {
  assert.equal(formatTime(40 * 60 * 1000), '40:00');
  assert.equal(formatTime(61_000), '01:01');
  assert.equal(formatTime(-5), '00:00');
});
