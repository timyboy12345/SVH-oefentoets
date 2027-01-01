import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHAPTERS } from '../js/logic.js';

const json = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url)));
const questions = json('questions.json');
const chapterIds = CHAPTERS.map(ch => ch.id);

test('every question is complete and unique', () => {
  const unique = key => assert.equal(new Set(questions.map(q => q[key])).size, questions.length, `duplicate ${key}`);
  unique('id');
  unique('question');
  questions.forEach(q => {
    assert.ok(chapterIds.includes(q.chapter.toUpperCase()), `${q.id}: unknown chapter ${q.chapter}`);
    assert.equal(q.answers.length, 3, `${q.id}: needs 3 answers`);
    assert.equal(new Set(q.answers).size, 3, `${q.id}: duplicate answers`);
    [q.question, q.explanation, ...q.answers].forEach(text => {
      assert.ok(typeof text === 'string' && text.trim() === text && text, `${q.id}: empty or untrimmed text`);
    });
  });
});

test('explanations do not refer to the position of an answer, because answers are shuffled', () => {
  questions.forEach(q => {
    assert.doesNotMatch(q.explanation, /\b(eerste|tweede|derde|laatste) (optie|antwoord)|\b[Oo]ptie [ABC]\b/, q.id);
  });
});

// Guessing scores 33%. This guards against questions you can answer without reading them.
test('the length of an answer does not give away the correct one', () => {
  const score = pick => questions.reduce((sum, q) => {
    const lengths = q.answers.map(a => a.length);
    const target = pick(...lengths);
    return sum + (lengths[0] === target ? 1 / lengths.filter(l => l === target).length : 0);
  }, 0) / questions.length;
  const longest = score(Math.max);
  const shortest = score(Math.min);
  assert.ok(longest < 0.42, `always picking the longest answer scores ${Math.round(longest * 100)}%`);
  assert.ok(shortest < 0.42, `always picking the shortest answer scores ${Math.round(shortest * 100)}%`);
});

test('theory and flashcards are complete', () => {
  const theory = json('data/theory.json');
  chapterIds.forEach(id => assert.ok(theory.some(c => c.chapter === id), `no theory for ${id}`));
  theory.forEach(c => c.sections.forEach(s => assert.ok(s.heading && s.items.length, c.title)));
  json('data/flashcards.json').forEach(f => assert.ok(f.tag && f.q && f.a));
});
