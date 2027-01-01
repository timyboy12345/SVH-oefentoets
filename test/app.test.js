// Browser tests of the real app, including offline use.
import test, { before, after, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2'
};
const questions = JSON.parse(await readFile(`${ROOT}questions.json`));
const answerOf = new Map(questions.map(q => [q.question, q.answers[0]]));

let server, url, browser, context, page, errors;
let down = false;
const overrides = new Map();

before(async () => {
  server = createServer(async (req, res) => {
    if (down) return req.socket.destroy();
    const path = new URL(req.url, 'http://x').pathname.replace(/\/$/, '/index.html').slice(1);
    try {
      const body = overrides.get(path) ?? await readFile(ROOT + path);
      res.writeHead(200, { 'Content-Type': TYPES[extname(path)] || 'text/plain' }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  url = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  server?.closeAllConnections();
  server?.close();
});
beforeEach(async () => {
  down = false;
  overrides.clear();
  context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await context.route(u => !u.href.startsWith(url), route => route.abort());
  page = await context.newPage();
  errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await open();
});
afterEach(async () => {
  await context.close();
  assert.deepEqual(errors, []);
});

const open = async (hash = '') => {
  await page.goto('about:blank');
  await page.goto(url + hash);
  await page.waitForSelector('#viewHome', { state: 'attached' });
};
const visibleViews = () => page.$$eval('#viewContainer > section', list => list.filter(s => s.offsetParent).map(s => s.id));
const answer = async right => {
  const correct = answerOf.get(await page.textContent('#qText'));
  const texts = await page.$$eval('.option-btn span:last-child', list => list.map(s => s.textContent));
  const i = texts.findIndex(t => (t === correct) === right);
  await page.locator('.option-btn').nth(i).click();
};

test('exam: no feedback, answers can change, and results follow after handing in', async () => {
  await page.click('#btnStartExam');
  assert.deepEqual(await visibleViews(), ['viewQuiz']);
  assert.match(await page.textContent('#quizTimer'), /^(40:00|39:5\d)$/);
  await answer(false);
  assert.equal(await page.isVisible('#qFeedback'), false);
  assert.equal(await page.locator('.opt-correct').count(), 0);
  await answer(true);
  assert.equal(await page.locator('.option-btn[aria-pressed=true]').count(), 1);
  for (let i = 1; i < 30; i++) {
    await page.click('#btnNextQuestion');
    await answer(i < 29);
  }
  await page.click('#btnSubmitExam');
  assert.match(await page.textContent('#submitConfirmText'), /nog 10 vragen/);
  await page.click('#btnConfirmSubmit');
  assert.equal(await page.textContent('#resScoreHeadline'), '29 / 40 goed (73%)');
  assert.match(await page.textContent('#resStatusBadge'), /Geslaagd/);
  assert.equal(await page.locator('#resTally path:not(.is-open)').count(), 29);
  await page.click('#btnFilterWrong');
  assert.equal(await page.locator('#resultsList > div').count(), 11);
  await page.goBack();
  assert.deepEqual(await visibleViews(), ['viewHome']);
  assert.equal(await page.textContent('#statCorrect'), '29');
  assert.equal(await page.textContent('#statWrong'), '1');
});

test('exam: a refresh keeps the question, answer and timer', async () => {
  await page.click('#btnStartExam');
  await answer(true);
  await page.click('#btnNextQuestion');
  const before = await page.textContent('#qText');
  await page.reload();
  await page.waitForSelector('#viewQuiz:not(.hidden)');
  assert.equal(await page.textContent('#qText'), before);
  assert.equal(await page.textContent('#quizScoreText'), '1 beantwoord');
  await page.click('#btnQuitQuiz');
  await page.click('#btnResume');
  assert.equal(await page.textContent('#qText'), before);
});

test('exam: is handed in when the time is up', async () => {
  await page.click('#btnStartExam');
  await answer(true);
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.svh_quiz_session_v1);
    s.deadline = Date.now() - 1000;
    localStorage.svh_quiz_session_v1 = JSON.stringify(s);
  });
  await page.reload();
  await page.waitForSelector('#viewResults:not(.hidden)');
  assert.match(await page.textContent('#resSubtext'), /tijd was om/);
  assert.match(await page.textContent('#resScoreHeadline'), /^1 \/ 40/);
});

test('exam with direct feedback shows the explanation', async () => {
  await page.check('#chkExamFeedback');
  await page.click('#btnStartExam');
  await answer(false);
  assert.match(await page.textContent('#qFeedbackTitle'), /Onjuist/);
  assert.match(await page.textContent('#liveRegion'), /Onjuist/);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'btnNextQuestion');
});

test('a mistake can be practised until it is mastered', async () => {
  await page.selectOption('#selectChapter', 'H8');
  await page.click('#btnStartChapter');
  assert.equal(await page.textContent('#qChapterBadge'), 'H8');
  await answer(false);
  await page.click('#btnQuitQuiz');
  for (let round = 0; round < 2; round++) {
    assert.match(await page.textContent('#btnStartMistakes'), /\(1\)/);
    await page.click('#btnStartMistakes');
    await answer(true);
    await page.click('#btnNextQuestion');
    await page.click('#btnBackHomeFromRes');
  }
  assert.ok(await page.isDisabled('#btnStartMistakes'));
  assert.match(await page.textContent('#chapterProgressList li:nth-child(8)'), /1\/16 beheerst/);
});

test('infinite mode can be finished', async () => {
  await page.click('#btnStartInfinite');
  for (let i = 0; i < 3; i++) {
    await answer(true);
    await page.click('#btnNextQuestion');
  }
  await page.click('#btnFinishInfinite');
  assert.equal(await page.textContent('#resScoreHeadline'), '3 / 3 goed (100%)');
});

test('opening #quiz or #results without a quiz goes home', async () => {
  for (const hash of ['#quiz', '#results', '#onzin']) {
    await open(hash);
    assert.deepEqual(await visibleViews(), ['viewHome']);
  }
  await open('#study');
  assert.deepEqual(await visibleViews(), ['viewStudy']);
});

test('flashcards work with the keyboard', async () => {
  await page.click('#btnStartStudy');
  await page.fill('#studySearch', 'lachgas');
  assert.ok(await page.locator('#theoryCards article').count() > 0);
  await page.click('#tabFlashcards');
  await page.focus('#flashcardBox');
  await page.keyboard.press('Enter');
  assert.equal(await page.getAttribute('#fcBackFace', 'aria-hidden'), 'false');
  await page.click('#btnFcNext');
  assert.equal(await page.getAttribute('#fcBackFace', 'aria-hidden'), 'true');
});

test('the app shows an error and keeps the study mode when questions fail to load', async () => {
  await context.close();
  context = await browser.newContext({ serviceWorkers: 'block' });
  page = await context.newPage();
  overrides.set('questions.json', '{kapot');
  await open();
  assert.ok(await page.isVisible('#questionsStatus'));
  assert.ok(await page.isDisabled('#btnStartExam'));
  await page.click('#btnStartStudy');
  assert.deepEqual(await visibleViews(), ['viewStudy']);
});

test('the app works offline after one visit, including styling', async () => {
  await page.evaluate(() => navigator.serviceWorker.ready);
  down = true;
  await page.reload();
  await page.waitForSelector('#viewHome:not(.hidden)');
  assert.deepEqual(await visibleViews(), ['viewHome']);
  assert.equal(await page.$eval('.app-header', h => getComputedStyle(h).backgroundColor), 'rgb(18, 35, 63)');
  await page.click('#btnStartExam');
  assert.equal(await page.locator('.option-btn').count(), 3);
});

test('returning visitors get a new version without a new cache name', async () => {
  await page.evaluate(() => navigator.serviceWorker.ready);
  const html = await readFile(`${ROOT}index.html`, 'utf8');
  overrides.set('index.html', html.replace('<title>', '<title>NIEUW '));
  await page.reload();
  assert.match(await page.title(), /^NIEUW/);
});

test('the service worker caches every file of the app', async () => {
  const sw = await readFile(`${ROOT}sw.js`, 'utf8');
  for (const dir of ['js', 'views', 'data', 'icons', 'fonts']) {
    for (const file of await readdir(ROOT + dir)) {
      if (!file.startsWith('LICENSE')) assert.ok(sw.includes(`'./${dir}/${file}'`), `${dir}/${file} is missing in sw.js`);
    }
  }
});

test('the manifest is valid', async () => {
  const cdp = await context.newCDPSession(page);
  const manifest = await cdp.send('Page.getAppManifest');
  assert.equal(manifest.url, `${url}manifest.json`);
  assert.deepEqual(manifest.errors, []);
});

test('there is no horizontal scrolling on a small phone', async () => {
  await page.setViewportSize({ width: 320, height: 640 });
  const overflow = () => page.evaluate(() =>
    [...document.querySelectorAll('#viewContainer *')].filter(e => e.offsetParent && e.getBoundingClientRect().right > innerWidth + 1).map(e => e.id || e.className));
  assert.deepEqual(await overflow(), []);
  await page.click('#btnStartExam');
  assert.deepEqual(await overflow(), []);
});
