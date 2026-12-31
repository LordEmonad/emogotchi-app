import type { Dir } from '../pet/rig';

// A bounded memory per room. No action log or interaction counts.
// Never infer an absence from a page load, focus event or disconnected wallet.
const MINUTE = 60_000;
const RETURN_AFTER = 5 * MINUTE;
const LONG_RETURN = 60 * MINUTE;
export type RoomCare = 'feed' | 'wash' | 'play' | 'pet';
type Visit = { seen: number; side?: Dir; first?: RoomCare; usual?: RoomCare; counted?: boolean };

function careKind(value: unknown): RoomCare | undefined {
  return value === 'feed' || value === 'wash' || value === 'play' || value === 'pet' ? value : undefined;
}

function read(key: string): Visit | undefined {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (v && Number.isFinite(v.seen) && v.seen > 0) {
      return {
        seen: v.seen, side: v.side === 1 || v.side === -1 ? v.side : undefined,
        first: careKind(v.first), usual: careKind(v.usual), counted: v.counted === true,
      };
    }
  } catch { /* Storage is optional. A hidden tab can still remember a visit. */ }
}

/** Only mounted for an owner's own pet, or a separate, simulated demo pet. */
export function watchVisits(room: string, greet: (side: Dir | undefined, long: boolean, usual?: RoomCare) => void) {
  const key = 'emogotchi.visit.' + room;
  let memory: Visit | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;
  let pending: ReturnType<typeof setTimeout> | undefined;

  function latest() {
    const saved = read(key);
    return saved && (!memory || saved.seen >= memory.seen) ? saved : memory;
  }
  function remember(change: Partial<Visit> = {}) {
    memory = { ...latest(), ...change, seen: Date.now() };
    try { localStorage.setItem(key, JSON.stringify(memory)); } catch { /* private browsing */ }
  }
  function enter() {
    if (document.hidden || timer !== undefined) return;
    const previous = latest();
    const away = previous ? Date.now() - previous.seen : 0;
    remember(away >= RETURN_AFTER ? { counted: false } : {});
    // A second open tab should see that we're already here. This also covers
    // mobile browsers that discard a page without a final pagehide.
    timer = setInterval(() => remember(), MINUTE);
    if (away >= RETURN_AFTER) {
      pending = setTimeout(() => {
        if (!document.hidden) greet(previous?.side, away >= LONG_RETURN, previous?.usual);
      }, 350);
    }
  }
  function leave() {
    if (timer === undefined) return;
    clearTimeout(pending);
    clearInterval(timer);
    timer = undefined;
    remember();
  }
  function visibility() { if (document.hidden) leave(); else enter(); }
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', leave);
  window.addEventListener('pageshow', enter);
  enter();
  return {
    touch(side: Dir) { clearTimeout(pending); remember({ side }); },
    // Learn the first care action across two visits. Extra taps, actions
    // later in the same session and page reloads do not reinforce it.
    caredFor(action: RoomCare) {
      if (timer === undefined || document.hidden) return;
      const visit = latest();
      if (visit?.counted) return;
      remember({ first: action, counted: true, usual: visit?.first === action ? action : visit?.usual });
    },
    dispose() {
      leave();
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', leave);
      window.removeEventListener('pageshow', enter);
    },
  };
}
