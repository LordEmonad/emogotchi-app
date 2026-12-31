// Run with Node 22.6+ and --experimental-strip-types. The browser tests
// in check-returns.mjs exercise real taps and visibility changes.
import assert from 'node:assert/strict';
import { watchVisits } from '../apps/web/src/scene/visits.ts';

const store = new Map();
globalThis.localStorage = {
  getItem: key => store.get(key) ?? null,
  setItem: (key, value) => store.set(key, value),
};
globalThis.document = Object.assign(new EventTarget(), { hidden: false });
globalThis.window = new EventTarget();
let now = 1_000_000;
Date.now = () => now;
const key = '1.owner.cat:2';
const read = (room = key) => JSON.parse(store.get('emogotchi.visit.' + room));
const open = (room = key) => watchVisits(room, () => {});
const visit = (room, action, elapsed = 6) => {
  now += elapsed * 60_000;
  const session = open(room);
  session.caredFor(action);
  session.dispose();
  return read(room);
};

for (const action of ['feed', 'play', 'wash', 'pet']) {
  const room = key + '.' + action;
  assert.equal(visit(room, action).usual, undefined);
  assert.equal(visit(room, action, 4).usual, undefined);
  assert.equal(visit(room, action, 5).usual, action);
  const other = action === 'feed' ? 'pet' : 'feed';
  assert.equal(visit(room, other).usual, action);
  assert.equal(visit(room, other).usual, other);
}
console.log('PASS all four routines, five minute boundary, one exception and a new routine');

const tab = open();
const secondTab = open();
tab.touch(-1);
tab.caredFor('play');
secondTab.caredFor('play');
assert.equal(read().usual, undefined);
secondTab.caredFor('wash');
secondTab.dispose();
tab.dispose();
assert.equal(read().first, 'play');
assert.equal(read().side, -1);
assert.equal(visit(key, 'play').usual, 'play');
assert.equal(visit('1.another.cat:2', 'play').usual, undefined);
assert.equal(visit('1.owner.cat:3', 'play').usual, undefined);
assert.equal(visit('2.owner.cat:2', 'play').usual, undefined);
assert.equal(visit('1.owner.frog:2', 'play').usual, undefined);
assert.equal(visit('demo.cat', 'play').usual, undefined);
console.log('PASS second tab, side, owner, pet, network, collection and demo isolation');

store.set('emogotchi.visit.' + key, '{');
assert.equal(visit(key, 'pet').usual, undefined);
store.set('emogotchi.visit.' + key, JSON.stringify({ seen: now, first: '__proto__', usual: 'other', side: 42 }));
const recovered = visit(key, 'wash');
assert.deepEqual(recovered, { seen: now, first: 'wash', counted: true });
now += 6 * 60_000;
const hidden = open();
document.hidden = true;
document.dispatchEvent(new Event('visibilitychange'));
hidden.caredFor('wash');
hidden.dispose();
assert.equal(read().counted, false);
assert.equal(read().usual, undefined);
console.log('PASS stale or corrupt storage and background actions');
