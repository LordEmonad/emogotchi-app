// Run against a local six-pet production preview with CHROME_PATH and BASE set.
// All chain responses are simulated. No wallet, balance, transaction or network access required.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import { decodeFunctionData, encodeAbiParameters, encodeFunctionResult, multicall3Abi, toFunctionSelector } from 'viem';

const base = new URL(process.env.BASE ?? 'http://127.0.0.1:5281').origin;
assert.ok(['localhost', '127.0.0.1'].includes(new URL(base).hostname));
const browser = await puppeteer.launch({ headless: true, executablePath: process.env.CHROME_PATH });
const account = '0x0000000000000000000000000000000000000001';
const errors = [];

function answer(data) {
  // A successful, empty catalogue or ranking is different from a dropped connection.
  const selector = data.slice(0, 10);
  if (selector === toFunctionSelector('aggregate3((address,bool,bytes)[])')) {
    const { args } = decodeFunctionData({ abi: multicall3Abi, data });
    const result = args[0].map(({ callData }) => ({ success: true, returnData: answer(callData) }));
    return encodeFunctionResult({ abi: multicall3Abi, functionName: 'aggregate3', result });
  }
  if (selector === toFunctionSelector('crownList()')) {
    return encodeAbiParameters(['uint256[]', 'uint256[]', 'uint256[]', 'bool[]'].map(type => ({ type })), [[], [], [], []]);
  }
  const values = { 'root()': 1, 'claimEnd()': 2200000000, 'claimCap()': 123, 'claimsLeft()': 123 };
  const value = Object.entries(values).find(([sig]) => toFunctionSelector(sig) === selector)?.[1] ?? 0;
  return encodeAbiParameters([{ type: 'uint256' }], [BigInt(value)]);
}

async function check(path, run, injected = false) {
  const page = await browser.newPage();
  const control = { offline: true, missingList: false };
  try {
    await page.setBypassServiceWorker(true);
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    page.on('pageerror', e => errors.push(path + ' ' + e.message));
    if (injected) await page.evaluateOnNewDocument(address => {
      localStorage.setItem('emogotchi.wallet', 'injected');
      window.ethereum = {
        async request({ method }) {
          if (method === 'eth_accounts') return [address];
          if (method === 'eth_chainId') return '0x8f';
          throw new Error('Unsupported test method ' + method);
        },
        on() {}, removeListener() {},
      };
    }, account);
    await page.setRequestInterception(true);
    page.on('request', request => {
      const url = new URL(request.url());
      if (['blob:', 'data:'].includes(url.protocol)) return request.continue();
      if (url.origin === base) {
        if (url.pathname.startsWith('/claim/p/')) return request.respond({ status: control.missingList ? 503 : 200, contentType: 'application/json', body: '{}' });
        if (url.pathname.startsWith('/api/')) return request.respond({ status: 503, body: '{}' });
        return request.continue();
      }
      if (control.offline || !/^rpc[0-9]*\.monad\.xyz$/.test(url.hostname)) return request.abort();
      const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
      if (request.method() === 'OPTIONS') return request.respond({ status: 204, headers });
      const rpc = JSON.parse(request.postData());
      if (rpc.method !== 'eth_call') return request.abort();
      const result = answer(rpc.params[0].data);
      return request.respond({ status: 200, headers, contentType: 'application/json', body: JSON.stringify({ jsonrpc: '2.0', id: rpc.id, result }) });
    });
    await page.goto(base + path, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('main');
    await run(page, control);
    await widths(page);
    console.log('PASS', path, injected ? 'with simulated account' : '');
  } catch (e) {
    console.error(path, (await page.evaluate(() => document.body.innerText)).slice(0, 360));
    throw e;
  } finally { await page.close(); }
}

async function widths(page) {
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
    await page.setViewport({ width, height: 844, isMobile: true, hasTouch: true });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    if (await page.$('.empty-card')) {
      assert.ok(await page.$eval('.empty-card', el => {
        const room = el.closest('.empty-room').getBoundingClientRect();
        const box = el.getBoundingClientRect();
        return box.top >= room.top && box.bottom <= room.bottom;
      }), 'empty wallet clipped at ' + width);
    }
    const measured = await page.evaluate(() => document.documentElement.scrollWidth);
    assert.equal(measured, width, 'overflow at ' + width + 'px');
    if (await page.$('.room-layout')) {
      const layout = await page.evaluate(() => {
        const stage = document.querySelector('.room-layout .shell').getBoundingClientRect();
        const panel = document.querySelector('.room-panel').getBoundingClientRect();
        const labelsFit = [...document.querySelectorAll('.room-actions .action, .room-identity, .name-edit')].every(el =>
          el.clientWidth >= el.scrollWidth - 1);
        const meters = [...document.querySelectorAll('.room-meters .meter')];
        const buttons = [...document.querySelectorAll('.room-actions .action')];
        const aligned = buttons.every((button, i) => {
          const a = button.getBoundingClientRect(), b = meters[i].getBoundingClientRect();
          return Math.abs((a.left + a.right) - (b.left + b.right)) <= 2;
        });
        return { sideBySide: stage.right <= panel.left, labelsFit, aligned };
      });
      assert.deepEqual(layout, { sideBySide: width >= 900, labelsFit: true, aligned: true }, 'room at ' + width);
    }
  }
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
}
// Every pet should accept a tap during either of its first gestures. The
// nuzzle interrupts the gesture, then each pet acknowledges it in its own way.
async function checkTouch(page, pet) {
  const response = { cat: 'knead', frok: 'side-eye', sahur: 'keep-time', thiccums: 'flipper-flutter',
    r3tards: 'awkward-wave', emonad: 'hand-on-heart' }[pet];
  await page.waitForFunction(() => document.getAnimations().some(a => a.id.startsWith('habit-')), { timeout: 7000 });
  await page.tap('.catbody');
  await page.waitForFunction(() => !document.getAnimations().some(a => a.id.startsWith('habit-')), { timeout: 800 });
  await page.waitForSelector(pet === 'cat' ? '.mood-purring' : '.mood-nuzzling', { timeout: 1000 });
  await page.waitForFunction(id => document.getAnimations().some(a => a.id === id), { timeout: 6500 }, 'habit-' + response);
  assert.ok(await page.$('.room-actions .action[data-prop=bowl]:not(:disabled)'), 'gesture blocked care');
}

async function assertNoHabits(page, duration) {
  const started = await page.evaluate(async ms => {
    const end = performance.now() + ms;
    while (performance.now() < end) {
      if (document.getAnimations().some(a => a.id.startsWith('habit-'))) return true;
      await new Promise(r => setTimeout(r, 100));
    }
    return false;
  }, duration);
  assert.equal(started, false, 'a quiet room started a gesture');
}

const textAppears = (page, text) => page.waitForFunction(value => document.body.textContent.includes(value), { timeout: 10000 }, text);

try {
  await check('/', async page => {
    const buttons = await page.$$('.home-switch button');
    assert.equal(buttons.length, 6);
    const links = ['/claim', '/mint', '/tung', '/thiccums', '/r3tardgotchi', '/emonadgotchi'];
    for (const [i, button] of buttons.entries()) {
      await button.click();
      await page.waitForFunction(href => document.querySelector('.home-terms a')?.getAttribute('href') === href, {}, links[i]);
      assert.equal(await button.evaluate(b => b.getAttribute('aria-pressed')), 'true');
      assert.ok(await button.evaluate(b => b.querySelector('img').naturalWidth > 0));
    }
    assert.ok(await page.$eval('.cta-row a', a => a.getBoundingClientRect().bottom <= innerHeight));
    await page.click('a[href="#how"]');
    await page.waitForFunction(() => location.hash === '#how');
  });
  await check('/faq', async page => {
    await page.$$eval('details', details => details.forEach(d => { d.open = true; }));
    await textAppears(page, '1,000 MON plus gas');
    await textAppears(page, 'gas only for free-mint pets');
    await textAppears(page, '38 hours and 24 minutes');
  });
  await check('/?view=nopet', async page => {
    assert.deepEqual(await page.$$eval('.empty-actions a', as => as.map(a => a.getAttribute('href'))), ['/adopt', '/claim']);
    await widths(page);
    await page.click('.empty-card .link');
    await page.waitForSelector('.room-demo');
  });
  await check('/?demo&pet=emonad', async page => {
    await checkTouch(page, 'emonad');
    await page.waitForSelector('.name-btn');
    await page.click('.name-btn');
    await page.type('.name-input', '猫'.repeat(11));
    await page.waitForSelector('#name-limit');
    assert.ok(await page.$eval('.name-ok', el => el.disabled));
    await widths(page);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.activeElement?.matches('.name-btn'));
    await page.keyboard.press('Enter');
    await page.waitForSelector('.name-input');
    await page.type('.name-input', 'W'.repeat(32));
    await page.click('.name-ok');
    await textAppears(page, 'W'.repeat(32));
  });
  for (const pet of ['sahur', 'thiccums', 'r3tards']) {
    await check('/?demo&pet=' + pet, async page => {
      await page.waitForSelector('.room-demo');
      await checkTouch(page, pet);
      assert.equal(await page.$$eval('.room-actions .action', els => els.length), 4);
      assert.equal(await page.$$eval('.stunt-row', els => els.length), pet === 'r3tards' ? 0 : 1);
    });
  }
  for (const pet of ['cat', 'frok']) {
    await check('/?demo&pet=' + pet, async page => {
      await page.waitForSelector('.room-demo');
      await checkTouch(page, pet);
      const feed = await page.waitForSelector('.action:not(:disabled)');
      assert.equal(await feed.$eval('.action-label', el => el.textContent), 'Feed');
      assert.equal(await feed.$eval('.cost', el => el.textContent), pet === 'cat' ? '1 MON' : 'gas only');
      await feed.click();
      await page.waitForSelector('.room-actions .action[aria-busy=true]');
      assert.ok(await page.evaluate(() => !document.getAnimations().some(a => a.id.startsWith('habit-'))));
      await page.waitForFunction(() => Array.from(document.querySelectorAll('.record-stat')).some(stat =>
        stat.querySelector('small')?.textContent === 'feeds' && stat.querySelector('b')?.textContent === '1'
      ), { timeout: 35000 });
      const food = await page.$eval('.meter[data-prop=bowl]', el => [
        el.querySelector('.meter-head b').textContent, el.querySelector('[role=meter]').getAttribute('aria-valuenow'),
      ]);
      assert.equal(food[0], food[1]);
      assert.ok(Number(food[0]) >= 99);
    });
    await check('/?demo&view=dead&pet=' + pet, async page => {
      await page.waitForSelector('.revive-btn');
      const price = await page.$eval('.revive-btn', button => button.textContent);
      assert.match(price, pet === 'cat' ? /1,?000 MON/ : /gas only/);
    });
  }
  await check('/?demo', async page => {
    await page.waitForSelector('.catbody .pet #head');
    // Advance the demo clock to low but nonzero food and energy. The meters
    // continue ticking, so a timer reset on every tick would never fire.
    await page.evaluate(() => {
      const now = performance.now.bind(performance);
      performance.now = () => now() + 268000;
    });
    await page.waitForFunction(() => document.getAnimations().some(a => a.id === 'habit-nod-off'), { timeout: 7000 });
    await page.waitForSelector('.mood-hungry', { timeout: 23000 });
    await page.waitForSelector('.mood-yawning', { timeout: 20000 });
    assert.ok(await page.$('.action[data-prop=moon]:not(:disabled)'), 'yawning blocked sleep');
    await page.tap('.action[data-prop=moon]');
    await page.waitForSelector('.action[data-prop=sun]:not(:disabled)');
    await assertNoHabits(page, 8500);
    await page.tap('.action[data-prop=sun]');
    await page.waitForSelector('.action[data-prop=moon]:not(:disabled)');
  });
  await check('/?demo&pet=emonad', async page => {
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.catbody .pet #head');
    await assertNoHabits(page, 3500);
  });
  await check('/inversebrah/pet/123', async (page, control) => {
    await page.waitForSelector('.view-loading .empty-actions button', { timeout: 15000 });
    await textAppears(page, 'inversebrah #123');
    control.offline = false;
    await page.click('.empty-actions button');
    await page.waitForSelector('.empty-actions button:not(:disabled)');
    await textAppears(page, 'Couldn’t load inversebrah #123');
    assert.equal(await page.$('.action, .view-nopet, .room-demo'), null);
  });
  for (const [path, ready] of [
    ['/leaderboard', 'wears the crown yet'], ['/pets', 'No pets in this collection yet'],
    ['/claim', '123 left'], ['/adopt', '123 left'], ['/shop', 'Nothing in the shop yet'],
    ['/shop/emo', 'Coming soon'], ['/shop/habibi', 'Coming soon'], ['/shop/jewish', 'Coming soon'],
  ]) {
    await check(path, async (page, control) => {
      await page.waitForSelector('.read-issue button', { timeout: 12000 });
      const content = await page.evaluate(() => document.body.textContent);
      assert.doesNotMatch(content, /Coming soon|Request body|rpc\d*\.monad|0 cats so far/i);
      await widths(page);
      control.offline = false;
      await page.click('.read-issue button');
      await textAppears(page, ready);
      assert.equal(await page.$('.read-issue'), null);
    });
  }
  await check('/claim', async (page, control) => {
    control.offline = false;
    control.missingList = true;
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.claim-check input');
    await page.waitForSelector('.read-issue button');
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), /not on the list/i);
    await page.type('.claim-check input', account);
    await page.click('.claim-check button');
    await textAppears(page, 'Couldn’t check this wallet');
    control.missingList = false;
    await page.click('.read-issue button');
    await textAppears(page, 'Not on the list');
    await page.click('.claim-check button');
    await textAppears(page, 'is not on the list');
  }, true);
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
