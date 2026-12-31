/**
 * Small, silent gestures for a single pet in its room. Nothing here enters the action
 * queue. A hand on the pet, a care action or a scene change can take over at any time.
 */
import type { Character, Dir, PetRig } from '../pet/rig';
import type { RoomCare } from './visits';
import { WALK_MAX, WALK_MIN } from './world';

type Points = [time: number, amount: number][];
type Part = Element | (Element | null | undefined)[] | null | undefined;
type Move = (p: Pose) => void;
type Habit = { name: string; ms: number; move: Move };
type Pair = readonly [Habit, Habit];

const turn = (degrees: number) => `rotate(${degrees}deg)`;
const lift = (px: number) => `translateY(${-px}px)`;
const glance = (x: number) => `translateX(${x}%)`;

// Every track starts and ends at rest. Use the rig's animation path so the crown,
// sleeve outlines, foreground arms and costume layers follow their proper joints.
class Pose {
  readonly kit;
  readonly el;
  readonly head;
  readonly pupils;
  private readonly tracks: { animation: Animation; unwind?: (time: number) => void }[] = [];

  constructor(rig: PetRig, readonly ms: number, readonly side: Dir, readonly id: string, private readonly lean: number) {
    this.kit = rig.kit();
    this.el = this.kit.el;
    this.head = this.kit.heads();
    this.pupils = this.kit.q.get('pupil');
  }

  move(target: Part, points: Points, transform = turn) {
    if (this.lean < 1 && (target === this.head || target === this.el.figure)) {
      points = points.map(([t, amount]) => [t, amount * this.lean]);
    }
    const keys: Points = [[0, 0], ...points, [1, 0]];
    const frames = keys.map(([offset, amount]) => ({ offset, transform: transform(amount), easing: 'ease-in-out' }));
    for (const part of Array.isArray(target) ? target : [target]) {
      if (!part) continue;
      const animation = this.kit.one(part, frames, { id: this.id, duration: this.ms, composite: 'add' });
      if (!animation) continue;
      // Only an interruption needs a sample. A half-finished wave should relax
      // into the next action, without making a tap wait for the entire gesture.
      const unwind = (time: number) => {
        const i = keys.findIndex(([t]) => t > time);
        if (i < 1) return;
        const [a, from] = keys[i - 1]!, [b, to] = keys[i]!;
        const amount = from + (to - from) * (1 - Math.cos(Math.PI * (time - a) / (b - a))) / 2;
        if (Math.abs(amount) < .001) return;
        this.kit.one(part, [{ transform: transform(amount) }, { transform: transform(0) }],
          { duration: 140, composite: 'add', easing: 'ease-out' });
      };
      this.tracks.push({ animation, unwind });
    }
  }

  // A temporary expression, never a write to the underlying mood. On interruption
  // the incoming action has sole control of the face, with no delayed eye swaps.
  eyes(expression: 'closed' | 'happy' | 'squeeze', start: number, end: number) {
    this.expression(this.kit.q.get('open'), this.kit.q.get(expression), start, end);
  }

  smile(start: number, end: number, mouth: 'smile' | 'yum' = 'smile') {
    const rest = this.el['mouth-idle'], smile = this.el['mouth-' + mouth] ?? this.el['mouth-smile'];
    if (rest && smile) this.expression([rest], [smile], start, end);
  }

  private expression(rest: Element[] | undefined, alt: Element[] | undefined, start: number, end: number) {
    if (!rest?.length || !alt?.length) return;
    for (const open of [true, false]) {
      const show = Number(open), hide = 1 - show;
      // Swap the drawings on the same frame. A crossfade leaves a second
      // eye visible underneath the closed lid for several frames.
      const frames = [{ opacity: show, offset: 0 }, { opacity: show, offset: start },
        { opacity: hide, offset: start }, { opacity: hide, offset: end },
        { opacity: show, offset: end }, { opacity: show, offset: 1 }];
      for (const part of open ? rest : alt) {
        const animation = this.kit.one(part, frames, { id: this.id, duration: this.ms, composite: 'replace' });
        if (animation) this.tracks.push({ animation });
      }
    }
  }

  stop(smooth: boolean) {
    for (const { animation, unwind } of this.tracks) {
      const time = Number(animation.currentTime) / this.ms;
      animation.cancel();
      if (smooth && time > 0 && time < 1) unwind?.(time);
    }
  }
}

const cat: Pair = [
  { name: 'knead', ms: 2380, move(p) {
    // The weight goes onto the opposite paw a little before each lift.
    p.move(p.head, [[.14, -5], [.28, 4], [.43, -5], [.58, 4], [.73, -4], [.87, 2]]);
    p.move(p.el.legL, [[.16, 1], [.29, 0], [.46, .95], [.59, 0], [.74, .68], [.86, 0]], v => lift(v * 10) + turn(8 * v));
    p.move(p.el.legR, [[.15, 0], [.31, 1], [.44, 0], [.61, .94], [.74, 0], [.86, .48]], v => lift(v * 10) + turn(-8 * v));
    p.move(p.el.tail, [[.27, -18], [.58, 5], [.78, -10]]);
    p.eyes('happy', .13, .84);
  } },
  { name: 'listen', ms: 1920, move(p) {
    const s = p.side;
    p.move(p.pupils, [[.09, 14*s], [.46, 14*s], [.57, -9*s], [.77, -9*s]], glance);
    p.move(s > 0 ? p.el.earR : p.el.earL, [[.07, -17*s], [.13, 6*s], [.18, -9*s], [.29, 0]]);
    p.move(p.head, [[.08, 0], [.27, 13*s], [.45, 11*s], [.64, -7*s], [.81, -6*s]]);
    p.move(p.el.tail, [[.16, 0], [.33, -25], [.48, -18], [.65, -27], [.83, -21]]);
    p.move(s > 0 ? p.el.legR : p.el.legL, [[.22, 0], [.42, -25*s], [.6, -22*s], [.76, 0]]);
  } },
];

const frog: Pair = [
  { name: 'double-take', ms: 1720, move(p) {
    // The robe stays planted. Eyes lead the head, then snap straight back.
    p.move(p.pupils, [[.09, 13], [.24, 13], [.32, -10], [.45, -10], [.51, 15], [.83, 15]], glance);
    p.move(p.head, [[.16, 10], [.27, 8], [.4, -5], [.47, -5], [.59, 16], [.68, 12], [.81, 12]]);
    p.move([p.el.eyeL, p.el.eyeR], [[.45, 0], [.55, 1], [.63, .8], [.76, .8]], v => `scale(${1 + v * .16})`);
    p.move(p.el.legL, [[.47, 0], [.6, 19], [.8, 8]]);
  } },
  { name: 'side-eye', ms: 2230, move(p) {
    p.move(p.pupils, [[.1, -15], [.59, -15], [.72, 7], [.89, 7]], glance);
    p.move(p.head, [[.1, 0], [.3, -13], [.61, -13], [.76, 5]]);
    p.move(p.el.legL, [[.15, 0], [.35, -33], [.55, -30], [.72, 3], [.86, 0]]);
    p.eyes('squeeze', .57, .73);
  } },
];

const sahur: Pair = [
  { name: 'keep-time', ms: 2220, move(p) {
    // One rigid log. He counts on his free arm. The bat never strikes the floor.
    p.move(p.head, [[.14, -5], [.29, 4], [.44, -4], [.59, 4], [.74, -5], [.88, 2]]);
    p.move(p.el.legL, [[.14, 11], [.29, 6], [.44, 12], [.59, 6], [.74, 13], [.88, 4]]);
    p.move(p.el.legR, [[.15, -24], [.3, -5], [.45, -28], [.6, -6], [.75, -30], [.9, -5]]);
    p.move(p.el.foreR, [[.2, -45], [.32, -9], [.5, -49], [.62, -8], [.8, -57], [.93, -4]]);
  } },
  { name: 'inspect-bat', ms: 2040, move(p) {
    p.move(p.pupils, [[.11, 1], [.67, 1]], v => `translate(${-13*v}%,${10*v}%)`);
    p.move(p.el.legL, [[.12, 0], [.34, 17], [.48, 14], [.6, 18], [.82, 3]]);
    p.move(p.head, [[.18, 0], [.36, -7], [.63, -7], [.83, 2]]);
    p.move(p.el.legR, [[.32, -18], [.66, -15], [.85, 2]]);
    p.eyes('closed', .71, .88);
  } },
];

const seal: Pair = [
  { name: 'flipper-flutter', ms: 1760, move(p) {
    // His existing soft-body simulation carries the flipper beats through to the fin.
    p.move(p.el.legR, [[.12, 3], [.24, -49], [.35, -12], [.47, -42], [.59, -10], [.71, -32], [.86, 2]]);
    p.move(p.el.legL, [[.16, 0], [.28, 33], [.39, 8], [.5, 29], [.62, 6], [.74, 24], [.89, 0]]);
    p.move(p.el.figure, [[.13, -.8], [.26, 1], [.38, -.4], [.49, .9], [.61, -.3], [.73, .6], [.9, -.1]],
      v => `scale(${1 - .021*v},${1 + .045*v})`);
    p.eyes('happy', .18, .84);
  } },
  { name: 'tail-check', ms: 2480, move(p) {
    p.move(p.el.figure, [[.28, -6], [.48, -5], [.66, -7], [.86, 1]]);
    p.move(p.head, [[.12, -4], [.31, -7], [.57, -7], [.73, -4]]);
    p.move(p.el.legR, [[.35, -26], [.7, -30], [.89, 0]]);
    p.move(p.kit.root.querySelector('#fin'), [[.16, 0], [.25, 20], [.36, -4], [.49, 16], [.61, -3], [.74, 9]]);
  } },
];

const stick: Pair = [
  { name: 'shrug', ms: 1880, move(p) {
    // Hands lag each other, then both drop while the face holds its question.
    p.move(p.el.legL, [[.12, -9], [.28, 74], [.37, 66], [.63, 67], [.77, -8], [.88, 3]]);
    p.move(p.el.legR, [[.18, 6], [.35, -48], [.44, -40], [.67, -44], [.8, 6], [.9, -2]]);
    p.move(p.head, [[.15, -4], [.37, 14], [.7, 12], [.83, 12]]);
    p.move(p.pupils, [[.15, -12], [.44, -12], [.54, 13], [.79, 13]], glance);
  } },
  { name: 'awkward-wave', ms: 2050, move(p) {
    p.move(p.el.legR, [[.12, 7], [.28, -76], [.38, -36], [.48, -72], [.58, -39], [.68, -68], [.86, 9]]);
    p.move(p.el.legL, [[.25, 8], [.64, 6], [.85, -3]]);
    p.move(p.head, [[.15, -13], [.57, -16], [.78, -9], [.91, 3]]);
  } },
];

const emonad: Pair = [
  { name: 'headbang', ms: 2270, move(p) {
    p.move(p.head, [[.11, -6], [.23, 13], [.4, -10], [.52, 15], [.69, -9], [.82, 11]],
      v => turn(v) + lift(-Math.abs(v) * .14));
    p.move(p.el.fringe, [[.15, 4], [.28, -11], [.45, 8], [.57, -12], [.74, 8], [.87, -8]]);
    p.move(p.el.legL, [[.26, 11], [.43, -2], [.56, 13], [.7, -1], [.86, 9]]);
    p.move(p.el.legR, [[.24, -12], [.4, 3], [.53, -13], [.68, 3], [.83, -10]]);
    p.eyes('closed', .1, .87);
  } },
  { name: 'hand-on-heart', ms: 2360, move(p) {
    // Fold at the elbow. The hand comes to rest over his heart.
    p.move(p.el.legR, [[.12, -9], [.33, -28], [.65, -26], [.86, -9]]);
    p.move(p.el.foreR, [[.1, 0], [.33, 154], [.44, 149], [.6, 152], [.69, 147], [.88, 7]]);
    p.move(p.head, [[.17, -5], [.37, 9], [.6, 11], [.75, 6], [.91, -3]]);
    p.move(p.el.legL, [[.31, 8], [.68, 3], [.85, 9]]);
    p.eyes('happy', .32, .7);
  } },
];

const habits: Partial<Record<Character, Pair>> = {
  cat, frog, sahur,
  ...(__THICCUMS__ ? { thiccums: seal } : {}),
  ...(__R3TARDS__ ? { r3tards: stick } : {}),
  ...(__EMONAD__ ? { emonad } : {}),
};

const sleepy: Habit = { name: 'nod-off', ms: 2700, move(p) {
  p.move(p.head, [[.38, 6], [.59, 7], [.69, -2], [.81, 2]], v => turn(v) + lift(-Math.max(0,v)*.28));
  p.move(p.el.earR, [[.44, 13], [.62, 11], [.82, -4]]);
  p.eyes('closed', .21, .68);
} };
const watch: Habit = { name: 'watch', ms: 1940, move(p) {
  p.move(p.pupils, [[.12, 1], [.6, 1], [.73, -.25]], v => `translate(${v*p.side*11}%,${v*9}%)`);
  p.move(p.head, [[.12, 0], [.35, p.side*5], [.68, p.side*5]]);
} };

// Notice the person, hesitate for a beat, then lean toward the hand that
// last petted this animal. A quick check-in ends here. A longer absence gets
// a full greeting, unless a quiet welcome would better fit the pet's mood.
function reunion(who: Character, long: boolean, quiet: boolean): Habit {
  const big = long && !quiet;
  const name = quiet ? 'soft-hello' : big ? 'welcome-home' : 'hello';
  return { name, ms: big ? 3050 : 2130, move(p) {
    const s = p.side;
    const tilt = who === 'sahur' || who === 'thiccums' ? 4 : 9;
    p.move(p.pupils, [[.08, 13*s], [.26, 11*s], [.42, 4*s], [.78, 3*s]], glance);
    p.move(p.head, [[.08, 0], [.19, -.44], [.32, 1], [.49, .76], [.66, big ? 1.23 : .95], [.8, .72]],
      v => turn(s * tilt * v) + lift(v < 0 ? -v * 4 : -v * 1.4));
    if (quiet) {
      p.eyes('closed', .34, .62);
      return;
    }
    if (who === 'cat') {
      p.move(s > 0 ? p.el.earR : p.el.earL, [[.07, -20*s], [.15, 6*s], [.22, 0]]);
      p.move(p.el.tail, [[.14, 3], [.28, -25], [.45, -11], [.6, -24], [.78, -12]]);
      if (big) p.move(s > 0 ? p.el.legR : p.el.legL, [[.24, 0], [.37, 1], [.55, .7], [.66, 1], [.84, 0]],
        v => lift(v * 11) + turn(-s * v * 31));
    } else if (who === 'frog') {
      p.move([p.el.eyeL, p.el.eyeR], [[.1, .9], [.22, 1], [.35, 0]], v => `scale(${1 + .13*v})`);
      if (big) p.move(p.el.legL, [[.27, 0], [.41, 66], [.5, 44], [.59, 69], [.76, 47], [.91, 0]]);
    } else if (who === 'sahur') {
      p.move(p.el.legR, [[.21, 0], [.38, big ? -49 : -23], [.65, big ? -44 : -18], [.87, 0]]);
      if (big) p.move(p.el.foreR, [[.28, 0], [.4, -81], [.49, -52], [.6, -84], [.72, -62], [.88, 0]]);
    } else if (__THICCUMS__ && who === 'thiccums') {
      p.move(p.el.legR, [[.17, 4], [.33, big ? -80 : -34], [.46, -26], [.58, big ? -72 : -29], [.77, -19]]);
      if (big) p.move(p.el.legL, [[.24, 0], [.38, 35], [.51, 6], [.63, 31], [.82, 0]]);
    } else if (__R3TARDS__ && who === 'r3tards') {
      // Tip away from the waving hand to keep it below the face.
      if (big) p.move(s > 0 ? p.el.legL : p.el.legR, [[.2, -6], [.4, 71], [.5, 36], [.61, 69], [.73, 43], [.89, -4]], v => turn(s*v));
    } else if (__EMONAD__ && who === 'emonad') {
      p.move(p.el.fringe, [[.13, -7*s], [.31, 5*s], [.55, -5*s], [.77, 3*s]]);
      if (big) {
        p.move(p.el.legR, [[.22, 0], [.45, -28], [.72, -26], [.9, -5]]);
        p.move(p.el.foreR, [[.28, 0], [.46, 151], [.64, 146], [.73, 152], [.92, 0]]);
      }
    }
    p.eyes('happy', who === 'frog' ? .53 : .32, .79);
    p.smile(.25, .86);
  } };
}

// After the hello, a small echo of the first thing you usually do together.
// The initial rest is intentional. No props, care calls or meter changes.
function anticipation(who: Character, usual: RoomCare): Habit {
  const tilt = who === 'sahur' || who === 'thiccums' ? .5 : 1;
  switch (usual) {
    case 'pet': return { name: 'offer-cheek', ms: 2530, move(p) {
      const s = p.side;
      p.move(p.pupils, [[.14, 0], [.23, 12*s], [.35, 9*s]], glance);
      p.move(p.head, [[.18, 0], [.31, -.25], [.49, 1], [.6, .78], [.71, 1], [.82, .86]],
        v => turn(v * tilt * s * 14) + lift(v * 2));
      p.move(p.el.figure, [[.26, 0], [.5, 2.5*s], [.75, 2*s]]);
      p.move(s > 0 ? p.el.earR : p.el.earL, [[.38, 0], [.5, 19*s], [.64, 7*s], [.72, 15*s]]);
      p.move(p.el.tail, [[.2, 0], [.42, -20], [.55, -9], [.69, -18]]);
      p.eyes('closed', .37, .84);
      p.smile(.33, .87);
    } };
    case 'feed': return { name: 'sniff', ms: 2480, move(p) {
      // Watch the floor, sniff twice, lick the lips.
      p.move(p.pupils, [[.14, 0], [.26, 1], [.57, 1], [.68, .15]],
        v => `translate(${v * p.side * 10}%,${v * 14}%)`);
      p.move(p.head, [[.19, 0], [.33, 1], [.4, .4], [.49, 1.1], [.56, .35], [.65, .82], [.75, -.24], [.85, .1]],
        v => turn(v * tilt * p.side * 9) + lift(-v * 5));
      p.move(p.el.figure, [[.21, 0], [.33, 1], [.42, .5], [.53, 1], [.68, .75], [.79, -.18]],
        v => `scaleY(${1 - .046*v})`);
      p.move(p.el.earL, [[.32, 0], [.39, -17], [.45, 0], [.54, -14], [.61, 0]]);
      if (__EMONAD__ && who === 'emonad') {
        // Emonad eats with both hands. Bring them up under his chin as
        // if waiting to catch the bowl, shortening the forearms toward us.
        for (const s of [-1, 1]) {
          p.move(s > 0 ? p.el.legR : p.el.legL, [[.2, 0], [.4, -23*s], [.62, -19*s], [.78, -24*s]]);
          p.move(s > 0 ? p.el.foreR : p.kit.root.querySelector('#foreL'),
            [[.2, 0], [.32, .55], [.44, 1], [.67, .96], [.78, 1], [.89, .55]],
            v => turn(s * v * 150) + `scaleY(${1 - v * .48 - .5 * Math.sin(v * Math.PI)})`);
        }
      }
      p.eyes('happy', .66, .86);
      p.smile(.63, .86, 'yum');
    } };
    case 'play': return { name: 'play-bow', ms: 2370, move(p) {
      const s = p.side;
      p.move(p.pupils, [[.12, 0], [.21, -10*s], [.29, 14*s], [.56, 14*s]], glance);
      p.move(p.head, [[.17, 0], [.29, -7*s*tilt], [.47, 10*s*tilt], [.58, -4*s*tilt], [.8, 4*s*tilt]]);
      // Stay grounded for the wind-up. A tall hat still needs clearance.
      const hat = who === 'sahur' && p.kit.wearing().has('witch');
      p.move(p.el.figure, [[.22, 0], [.38, 1], [.46, .84], [.59, -1], [.7, .52], [.81, -.28], [.92, .1]],
        v => lift(Math.max(0, -v) * (hat ? 3 : 12)) +
          `scale(${1+.065*v},${1 - Math.max(0,v)*.11})`);
      p.move(p.el.tail, [[.17, 0], [.31, -29], [.4, -13], [.47, -27], [.62, 4], [.78, -12]]);
      if (who === 'cat') p.move(s > 0 ? p.el.legR : p.el.legL, [[.37, 0], [.54, 1], [.63, .86], [.75, 0]],
        v => lift(v * 15) + turn(-s * v * 49));
      else p.move(p.el.legR, [[.28, 0], [.46, 6], [.58, -39], [.74, -8], [.84, -17]]);
      p.eyes('happy', .53, .77);
      p.smile(.44, .82);
    } };
    case 'wash': return { name: 'shake-off', ms: 2280, move(p) {
      p.move(p.head, [[.18, 0], [.31, -7], [.39, 12], [.47, -12], [.55, 11], [.63, -8], [.71, 6], [.82, -3]], v => turn(v * tilt));
      p.move(p.el.figure, [[.24, 0], [.37, -2], [.45, 2], [.53, -2], [.61, 2], [.69, -1]]);
      p.move([p.el.fringe, p.el.earL, p.el.earR], [[.28, 0], [.37, 9], [.44, -14], [.52, 13], [.6, -12], [.68, 8], [.8, -4]]);
      p.move(p.el.legR, [[.19, 0], [.33, -35], [.5, -23], [.65, -33], [.79, 1]]);
      p.eyes('squeeze', .24, .7);
      p.smile(.68, .91);
    } };
  }
}

export class RoomHabits {
  private current: Pose | null = null;
  private previous: Habit | null = null;
  private walked = false;
  private first = true;
  private response: Habit | null = null;
  tired = false;
  hungry = false;

  // Tied to the pet, not the wallet or the current session. A visitor sees
  // the same preferred gesture and pace. Care animations retain their timing.
  private readonly tempo: number;
  private readonly signature: 0 | 1;
  constructor(private readonly rig: PetRig, petId = 1) {
    const pace = (petId * 5 + rig.character.charCodeAt(0)) % 11;
    this.tempo = 1 + (pace - 5) * .022;
    this.signature = petId % 2 ? 0 : 1;
    rig.varyRoomIdle(this.tempo);
  }

  pause() { return Math.round((3200 + Math.random() * 3400) / this.tempo); }

  get playing() { return this.current !== null; }

  stop(smooth = true) {
    if (!this.current) return;
    this.current.stop(smooth);
    this.current = null;
    this.rig.busy = false;
  }

  // A short, familiar response after care. Don't have them immediately turn
  // their back and walk away from the hand that petted them.
  caredFor(petted: boolean) {
    const who = this.rig.character;
    // Side-eye, an awkward wave, a hand on the heart. The others knead,
    // keep time or flutter their flippers when someone pets them.
    const shy = who === 'frog' || who === 'r3tards' || who === 'emonad';
    this.response = habits[who]?.[petted && shy ? 1 : 0] ?? null;
  }

  next(x: number): 'walk' | Habit {
    const pair = habits[this.rig.character];
    const quiet = this.rig.currentMood === 'sad' || this.tired || this.hungry;
    const afterCare = this.response;
    this.response = null;
    if (!this.first && !this.walked && !afterCare && Math.random() < (quiet ? .24 : this.tempo - .46)) {
      this.walked = true;
      return 'walk';
    }
    this.walked = false;
    let choice: Habit;
    if (quiet || !pair) choice = this.tired && this.previous !== sleepy ? sleepy : watch;
    else if (afterCare) choice = afterCare;
    else if (this.first) choice = pair[this.signature];
    else if (this.previous !== watch && Math.random() < .21) choice = watch;
    else if (this.previous === watch) choice = pair[this.signature];
    else choice = this.previous === pair[0] ? pair[1] : pair[0];
    // At the left wall, keep the end of Sahur's bat within the room.
    if (this.rig.character === 'sahur' && x < 150 && (choice === sahur[0] || choice === sahur[1])) choice = watch;
    this.first = false;
    this.previous = choice;
    return choice;
  }

  // Leave space for the outer edge of a tilted hat. A care action can
  // still end right against a wall, so shorten the lean there as well.
  get walkMargin() {
    const who = this.rig.character;
    const witch = this.rig.kit().wearing().has('witch');
    if (who === 'r3tards') return witch ? 60 : 32;
    if (who === 'thiccums') return 36;
    if (who === 'cat' && witch) return 34;
    return 12;
  }

  welcome(side: Dir, long: boolean, x: number) {
    this.response = null;
    this.first = false;
    this.walked = false;
    const quiet = this.tired || this.hungry || this.rig.currentMood === 'sad';
    this.rig.facing(side);
    // The frok turns his whole drawing to face us, including both pupils.
    return this.play(reunion(this.rig.character, long, quiet), this.rig.character === 'frog' ? 1 : side, x);
  }

  anticipate(usual: RoomCare, side: Dir, x: number) {
    return this.play(anticipation(this.rig.character, usual), this.rig.character === 'frog' ? 1 : side, x);
  }

  play(habit: Habit, side: Dir, x: number) {
    this.stop(false);
    const ms = Math.round(habit.ms * (.96 + Math.random() * .08) / this.tempo);
    const gap = Math.min(x - WALK_MIN, WALK_MAX - x);
    const lean = Math.max(.24, Math.min(1, gap / this.walkMargin));
    const pose = new Pose(this.rig, ms, side, 'habit-' + habit.name, lean);
    this.current = pose;
    this.rig.busy = true;
    habit.move(pose);
    return ms;
  }
}
