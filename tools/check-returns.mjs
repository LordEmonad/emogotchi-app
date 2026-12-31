// Against the six-pet production preview. All traffic stays on localhost.
// Run with CHROME_PATH and optionally BASE as in check-first-visit.mjs.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const base = new URL(process.env.BASE ?? 'http://127.0.0.1:5281').origin;
assert.ok(['localhost', '127.0.0.1'].includes(new URL(base).hostname));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH, headless: true, args: ['--mute-audio'] });
const key = 'emogotchi.visit.demo.cat';
const errors = [];
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  page.on('pageerror', e => errors.push(e.message));
  await page.setBypassServiceWorker(true);
  await page.setRequestInterception(true);
  page.on('request', req => req.url().startsWith(base + '/') || /^(blob|data):/.test(req.url()) ? req.continue() : req.abort());
  const open = async (query = '?demo&pet=cat') => {
    await page.goto(base + '/' + query, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.catbody .pet #head');
  };
  const absent = async (minutes, k = key) => page.evaluate((k, ms) => {
    const entry = JSON.parse(localStorage.getItem(k));
    if (!entry?.seen) throw Error('missing visit: ' + k);
    localStorage.setItem(k, JSON.stringify({ ...entry, seen: Date.now() - ms }));
  }, k, minutes * 60000);
  const greeted = async id => {
    await page.waitForFunction(id => document.getAnimations().some(a => a.id === id), { timeout: 3000 }, id);
    assert.equal(await page.$$eval('.greeting', es => es.length), 1);
    assert.ok(await page.$('.room-actions .action[data-prop=bowl]:not(:disabled)'));
  };
  const noGreeting = async () => {
    await wait(850);
    assert.equal(await page.$('.greeting'), null);
  };
  await open();
  await noGreeting();
  const box = await page.$eval('.catbody', e => e.getBoundingClientRect().toJSON());
  const tap = fraction => page.touchscreen.tap(Math.round(box.x + box.width * fraction), Math.round(box.y + box.height * .55));
  await tap(.33);
  await page.waitForSelector('.mood-purring');
  assert.equal(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).side, key), -1);
  await open();
  await noGreeting();
  console.log('PASS no false hello on first visit or reload, left touch saved');
  // Move only the room's wall clock forward. Care meters use performance.now.
  const advance = minutes => page.evaluate(minutes => {
    const now = Date.now;
    Date.now = () => now() + minutes * 60000;
  }, minutes);
  const other = await browser.newPage();
  const away = async minutes => {
    await other.bringToFront();
    await page.waitForFunction(() => document.hidden, { polling: 50, timeout: 2500 });
    await advance(minutes);
    await page.bringToFront();
  };
  await away(1); await noGreeting();
  await away(8); await greeted('habit-hello');
  assert.ok(await page.$eval('.greeting', e => e.offsetLeft < 300));
  await tap(.67);
  await page.waitForSelector('.mood-purring', { timeout: 900 });
  assert.equal(await page.$('.greeting'), null);
  assert.equal(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).side, key), 1);
  await page.waitForSelector('.action[data-prop=bowl]:not(:disabled)');
  await away(90); await greeted('habit-welcome-home');
  assert.ok(await page.$eval('.greeting', e => e.offsetLeft > 300));
  await page.tap('.action[data-prop=moon]');
  await page.waitForSelector('.action[data-prop=sun]:not(:disabled)');
  await away(90); await noGreeting();
  await tap(.67);
  await wait(500);
  assert.ok(await page.$('.mood-sleeping'));
  assert.equal(await page.$eval('.pet #zzz', e => getComputedStyle(e).opacity), '1');
  console.log('PASS short switch, brief and long absences, both cheeks, interrupt, sleeping nuzzle');

  await open('?demo&pet=frok'); await noGreeting();
  // Replace the timestamp after leaving the first room. It should survive a full page load.
  await absent(90); await open(); await greeted('habit-welcome-home');
  await open('?demo&pet=frok'); await noGreeting();
  await absent(90); await open('?view=landing'); await page.waitForSelector('.home-switch'); await noGreeting();
  await open('?demo&pet=frok'); await absent(90);
  await open('?demo&pet=cat&view=dead'); await noGreeting();
  console.log('PASS persisted return, independent rooms, landing and ghost exclusions');

  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await open('?demo&pet=frok'); await absent(90); await open();
  await greeted('recognition-heart');
  assert.ok(await page.evaluate(() => document.getAnimations().filter(a => a.id === 'recognition-heart')
    .every(a => a.effect.getKeyframes().every(k => !('transform' in k)))));
  assert.ok(await page.evaluate(() => !document.getAnimations().some(a => a.id.startsWith('habit-'))));
  await wait(2000);
  assert.equal(await page.$('.greeting'), null);
  console.log('PASS reduced motion, heart fades without moving');

  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  // A habit takes two different visits. Petting twice and refreshing do not
  // speed it up. On the next return we should be able to interrupt either beat.
  const emo = '?demo&pet=emonad';
  const emoKey = 'emogotchi.visit.demo.emonad';
  const learned = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), emoKey);
  const stroke = async () => {
    await page.tap('.catbody');
    await page.waitForSelector('.mood-nuzzling', { timeout: 1100 });
    await page.waitForSelector('.action[data-prop=bowl]:not(:disabled)');
  };
  await open(emo);
  await stroke();
  assert.equal((await learned()).first, 'pet');
  await stroke();
  await open(emo); await noGreeting();
  await stroke();
  assert.equal((await learned()).usual, undefined);
  await away(6); await greeted('habit-hello');
  await stroke();
  assert.equal((await learned()).usual, 'pet');
  await away(70); await greeted('habit-welcome-home');
  await page.waitForFunction(() => document.getAnimations().some(a => a.id === 'habit-offer-cheek'), { timeout: 5000 });
  assert.ok(await page.$('.action[data-prop=bowl]:not(:disabled)'));
  assert.equal((await learned()).counted, false);
  await stroke();
  assert.ok(await page.evaluate(() => !document.getAnimations().some(a => a.id === 'habit-offer-cheek')));
  console.log('PASS learns across separate visits, ignores repeat taps and reloads, interruptible cheek offer');

  await page.evaluateOnNewDocument(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new DOMException('No storage', 'SecurityError'); },
  }));
  await open(); await noGreeting();
  await away(80); await greeted('habit-welcome-home');
  console.log('PASS private storage fallback');
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
