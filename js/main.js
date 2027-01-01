import { $, state } from './ui.js';
import { startRouter } from './router.js';
import { loadSession, loadStats, saveSession } from './storage.js';
import { isValidSession, parseQuestions } from './logic.js';
import { setupHome, showQuestionsError } from './home.js';
import { setupQuiz } from './quiz.js';
import { setupResults } from './results.js';
import { setupStudy } from './study.js';
import { setupPWA } from './pwa.js';

async function load(path, type = 'json') {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response[type]();
}

async function loadQuestions() {
  state.questions = parseQuestions(await load('./questions.json'));
  state.byId = new Map(state.questions.map(q => [q.id, q]));
  const session = loadSession();
  if (isValidSession(session, state.byId)) state.session = session;
  else if (session) saveSession(null);
}

async function start() {
  setupPWA();
  state.stats = loadStats();
  const questions = loadQuestions().then(() => null, err => err);
  const [theory, flashcards, ...views] = await Promise.all([
    load('./data/theory.json'),
    load('./data/flashcards.json'),
    ...['home', 'quiz', 'results', 'study'].map(name => load(`./views/${name}.html`, 'text'))
  ]);
  const questionsError = await questions;

  $('viewContainer').innerHTML = views.join('\n');
  setupHome();
  setupQuiz();
  setupResults();
  setupStudy({ theory, flashcards });
  startRouter();
  if (questionsError) {
    console.error(questionsError);
    showQuestionsError(questionsError);
  }
}

start().catch(err => {
  console.error(err);
  $('viewContainer').textContent = `De app kon niet worden geladen (${err.message}). Controleer je internetverbinding en vernieuw de pagina.`;
});
