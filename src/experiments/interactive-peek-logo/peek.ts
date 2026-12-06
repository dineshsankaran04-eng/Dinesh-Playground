/* DK peek logo: choreography and interaction.
   Ported from the standalone file with the choreography unchanged. Two playground changes:
   - the logo is a button, so clicking greets but never navigates or scrolls the page;
   - the bubble's width is capped by the demo canvas (the `boundary`), not the viewport.

   One small state machine per logo:  idle -> opening -> peeking -> talking -> closing -> idle
   - Mouse (hover-capable, fine pointer): hover intent ~100 ms opens it; leaving closes it after ~150 ms.
   - Keyboard: focus opens it like hover, blur closes it.
   - Touch / pen: a tap opens it and he speaks; it closes by itself after a short hold.
   Every phase is a set of Web Animations, so a change of mind mid-way reverses the running set from where it is.
   With reduced motion the logo switches between its closed and open states with no movement. */

import { track } from '../../lib/analytics';

const T = { intent: 100, leave: 150, talkBeat: 140, touchHold: 3400 };
const E = {
  tear: 'cubic-bezier(.76,0,.24,1)',
  out: 'cubic-bezier(.22,1,.36,1)',
  slip: 'cubic-bezier(.5,0,.9,.4)',
  back: 'cubic-bezier(.34,1.56,.64,1)',
  close: 'cubic-bezier(.55,0,.8,.25)',
  land: 'cubic-bezier(.2,.9,.3,1)',
};
// the tear as a 10-point outline: four points along the top edge, the tip (twice), four along the bottom.
const P = (pts: [number, number][]) => `polygon(${pts.map(([x, y]) => `${x}% ${y}%`).join(',')})`;
const CLOSED = P([[0, 44], [20, 45], [40, 46], [49, 46.5], [56, 49], [55.7, 49.3], [49, 51], [40, 52.5], [20, 54.5], [0, 57]]);
const TENSE = P([[0, 41.6], [20, 42.4], [40, 43.6], [50, 44.6], [60.5, 48.4], [60.2, 49.6], [50, 53.2], [40, 54.6], [20, 56.8], [0, 59.6]]);
const RIP = P([[0, 15], [20, 11], [40, 20], [63, 27], [89, 40], [89, 57], [63, 64], [40, 70], [20, 75], [0, 80]]);
const SHUT = P([[0, 26], [20, 23], [40, 29], [61, 34], [80, 44], [79.7, 53], [61, 57], [40, 60], [20, 62], [0, 64]]);
const OPEN = P([[0, 0], [20, 0], [40, 0], [66, 0], [100, 28], [100, 72], [66, 100], [40, 100], [20, 100], [0, 100]]);
const FACE_HIDDEN = 'translate3d(0,8%,0) scale(.985)';

type State = 'idle' | 'opening' | 'peeking' | 'talking' | 'closing';

export interface PeekApi {
  open(): void;
  close(): void;
  reset(): void;
  readonly state: State;
  destroy(): void;
}

let uid = 0;

export function initPeek(logo: HTMLElement, boundary?: HTMLElement): PeekApi | null {
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const HOVER = matchMedia('(hover: hover) and (pointer: fine)');

  const tearIn = logo.querySelector<HTMLElement>('.tear-in'),
    img = logo.querySelector<HTMLImageElement>('img'),
    slit = logo.querySelector<SVGSVGElement>('.slit'),
    dk = logo.querySelector<SVGSVGElement>('.dk'),
    bubble = logo.querySelector<HTMLElement>('.bubble');
  if (!tearIn || !img || !slit || !dk || !bubble) return null;

  // unique filter id per instance, so several logos on one page never share or clash
  const filt = dk.querySelector('filter');
  if (filt) {
    const id = `${(filt.id || 'inkEdge').replace(/-\d+$/, '')}-${++uid}`;
    filt.id = id;
    dk.style.filter = `url(#${id})`;
  }
  img.draggable = false;

  const ac = new AbortController();
  const on = <K extends keyof HTMLElementEventMap>(
    t: HTMLElement,
    ev: K,
    fn: (e: HTMLElementEventMap[K]) => void,
  ) => t.addEventListener(ev, fn, { signal: ac.signal });

  let state: State = 'idle',
    group: Animation[] = [],
    goal: 'open' | 'closed' = 'closed',
    gen = 0,
    bub: Animation | null = null,
    bubGoal = false,
    hovered = false,
    focused = false,
    touchHeld = false,
    lastPointer = 'mouse';
  const outAnims = new WeakSet<Animation>(); // bubble animations that are the "swallow" exit
  const timers: Record<string, number> = {};
  const later = (k: string, ms: number, fn: () => void) => {
    clearTimeout(timers[k]);
    timers[k] = window.setTimeout(fn, ms);
  };
  const clear = (...ks: string[]) => ks.forEach((k) => clearTimeout(timers[k]));
  const set = (s: State) => {
    state = s;
    logo.dataset.state = s;
  };
  logo.classList.add('is-live');
  set('idle');

  const anim = (el: Element, kf: Keyframe[], o: KeyframeAnimationOptions) =>
    el.animate(kf, { fill: 'both', ...o });
  const wantsOpen = () => hovered || focused || touchHeld;

  /* ---------- the tear ---------- */
  function openSet() {
    return [
      // 0-130 ms tension, 130-360 ms the tear rips (top edge leads, bottom lags), 360-600 ms it settles open
      anim(tearIn!, [
        { clipPath: CLOSED, easing: 'cubic-bezier(.4,0,.6,1)' },
        { clipPath: TENSE, offset: 0.22, easing: E.tear },
        { clipPath: RIP, offset: 0.6, easing: E.out },
        { clipPath: OPEN },
      ], { duration: 600 }),
      // the closed slit stretches under the tension, then gives way as the real tear opens behind it
      anim(slit!, [
        { transform: 'none', opacity: 1, easing: 'cubic-bezier(.3,0,.5,1)' },
        { transform: 'scale(1.02,1.7)', opacity: 1, offset: 0.5, easing: 'linear' },
        { transform: 'scale(1.05,2.6)', opacity: 0 },
      ], { duration: 260 }),
      // DK slips down behind the slit, leaning a hair as it goes
      anim(dk!, [
        { transform: 'none', easing: E.slip },
        { transform: 'translateY(110%) rotate(-4deg)' },
      ], { duration: 250, delay: 20 }),
      // his face comes up from behind the edges and settles with the smallest overshoot
      anim(img!, [
        { transform: FACE_HIDDEN, easing: E.out },
        { transform: 'translateY(-1.2%) scale(1.006)', offset: 0.62, easing: 'ease-in-out' },
        { transform: 'none' },
      ], { duration: 380, delay: 300 }),
    ];
  }
  function closeSet(lead: number) {
    // he retreats first, the edges come back together (bottom edge first this time), the slit settles,
    // and DK pops back up with a small overshoot
    return [
      anim(img!, [
        { transform: 'none', easing: E.close },
        { transform: FACE_HIDDEN },
      ], { duration: 200, delay: lead }),
      anim(tearIn!, [
        { clipPath: OPEN, easing: E.close },
        { clipPath: SHUT, offset: 0.55, easing: E.land },
        { clipPath: CLOSED },
      ], { duration: 300, delay: lead + 40 }),
      anim(slit!, [
        { transform: 'scale(1.04,2.2)', opacity: 0, easing: 'ease-out' },
        { transform: 'scale(1,.86)', opacity: 1, offset: 0.55, easing: 'ease-in-out' },
        { transform: 'none', opacity: 1 },
      ], { duration: 220, delay: lead + 230 }),
      anim(dk!, [
        { transform: 'translateY(110%) rotate(-4deg)', easing: E.back },
        { transform: 'none' },
      ], { duration: 380, delay: lead + 260 }),
    ];
  }
  // reverse the running set in place (works whichever way it is currently playing)
  const flip = (speed: number) =>
    group.forEach((a) => (a.playbackRate = -Math.sign(a.playbackRate || 1) * speed));
  function cancelGroup() {
    group.forEach((a) => a.cancel());
    group = [];
  }
  // wait for the whole set to finish in whichever direction it ends up playing, then rest in `goal`
  function settle() {
    const g = ++gen;
    // read `finished` only once each animation is ready, so a set that was just reversed is not seen as done
    Promise.all(group.map((a) => a.ready.then(() => a.finished))).then(
      () => {
        if (g !== gen) return;
        if (goal === 'open') {
          logo.setAttribute('data-open', '');
          cancelGroup();
          set('peeking');
          if (wantsOpen() || bubGoal) later('talk', RM.matches ? 0 : T.talkBeat, talk);
        } else {
          logo.removeAttribute('data-open');
          cancelGroup();
          set('idle');
        }
      },
      () => {}, // cancelled: a newer set has taken over
    );
  }
  function open() {
    clear('close');
    if (state === 'opening' || state === 'peeking' || state === 'talking') return;
    goal = 'open';
    if (RM.matches) {
      cancelGroup();
      logo.setAttribute('data-open', '');
      set('peeking');
      talk();
      return;
    }
    if (state === 'closing' && group.length) {
      flip(1.25); // change of mind: play the retreat back out from where it is
    } else {
      cancelGroup();
      group = openSet();
    }
    set('opening');
    settle();
  }
  function close() {
    clear('talk', 'close');
    if (state === 'idle' || state === 'closing') return;
    goal = 'closed';
    const hadBubble = state === 'talking' || bubGoal;
    hush();
    if (RM.matches) {
      cancelGroup();
      logo.removeAttribute('data-open');
      set('idle');
      return;
    }
    if (state === 'opening' && group.length) {
      flip(1.6); // left before it finished opening: fold back from here
    } else {
      cancelGroup();
      logo.removeAttribute('data-open');
      group = closeSet(hadBubble ? 120 : 0); // let the bubble get swallowed first
    }
    set('closing');
    settle();
  }

  /* ---------- the speech bubble ---------- */
  function fitBubble() {
    // cap the width at the space left between the bubble's left edge and the canvas' right edge
    const r = logo.getBoundingClientRect(),
      u = r.height,
      left = r.right + u * 0.3,
      right = boundary ? boundary.getBoundingClientRect().right : document.documentElement.clientWidth,
      room = Math.floor(right - left - 16);
    logo.style.setProperty('--bub-max', `${Math.max(0, room)}px`);
  }
  function talk() {
    if (state !== 'peeking' || !wantsOpen()) return;
    bubGoal = true;
    fitBubble();
    logo.setAttribute('data-talk', '');
    set('talking');
    track('peek_hi'); // someone found the easter egg
    if (RM.matches) return;
    if (bub && !outAnims.has(bub) && bub.playState === 'running') {
      bub.playbackRate = 1; // was being swallowed mid-entrance: carry on out instead
      return;
    }
    if (bub) bub.cancel();
    // out of his mouth, up over the tip of the tear, a little bigger than life, then settle
    bub = bubble!.animate(
      [
        { opacity: 0, transform: 'translate(calc(var(--u)*-2.1),calc(-50% + var(--u)*.15)) scale(.08) rotate(-14deg)', easing: E.out },
        { opacity: 1, offset: 0.18 },
        { transform: 'translate(calc(var(--u)*-.7),calc(-50% - var(--u)*.55)) scale(.62) rotate(-7deg)', offset: 0.45 },
        { transform: 'translate(calc(var(--u)*.12),calc(-50% + var(--u)*.06)) scale(1.04) rotate(1.5deg)', offset: 0.72 },
        { transform: 'translate(calc(var(--u)*-.03),calc(-50% - var(--u)*.02)) scale(.99) rotate(-.4deg)', offset: 0.88 },
        { opacity: 1, transform: 'translateY(-50%)' },
      ],
      { duration: 640, easing: 'linear', fill: 'backwards' },
    );
  }
  function hush() {
    bubGoal = false;
    clear('talk');
    if (!logo.hasAttribute('data-talk')) return;
    const done = () => {
      logo.removeAttribute('data-talk');
      bub = null;
    };
    if (RM.matches) {
      if (bub) bub.cancel();
      done();
      return;
    }
    const b = bub;
    if (b && !outAnims.has(b) && b.playState === 'running') {
      b.playbackRate = -2.2; // swallowed mid-sentence: back the way it came
      b.ready
        .then(() => b.finished)
        .then(
          () => {
            if (bub === b && !bubGoal) {
              b.cancel();
              done();
            }
          },
          () => {},
        );
      return;
    }
    if (b) b.cancel();
    // and back into the tear, quickly
    const o = bubble!.animate(
      [
        { opacity: 1, transform: 'translateY(-50%)', easing: E.close },
        { opacity: 1, transform: 'translate(calc(var(--u)*-.55),calc(-50% - var(--u)*.4)) scale(.6) rotate(-6deg)', offset: 0.45 },
        { opacity: 0, transform: 'translate(calc(var(--u)*-2.1),calc(-50% + var(--u)*.15)) scale(.06) rotate(-14deg)' },
      ],
      { duration: 220, fill: 'forwards' },
    );
    bub = o;
    outAnims.add(o);
    o.finished.then(
      () => {
        if (bub === o && !bubGoal) {
          o.cancel();
          done();
        }
      },
      () => {},
    );
  }

  /* ---------- input ---------- */
  const fine = (e: PointerEvent) => e.pointerType === 'mouse' && HOVER.matches;
  on(logo, 'pointerdown', (e) => (lastPointer = e.pointerType || 'mouse'));
  on(logo, 'pointerenter', (e) => {
    if (!fine(e)) return;
    hovered = true;
    clear('close', 'touch');
    if (state === 'idle' || state === 'closing') later('open', T.intent, open);
  });
  on(logo, 'pointerleave', (e) => {
    if (!fine(e)) return;
    hovered = false;
    clear('open');
    if (!focused && !touchHeld) later('close', T.leave, close);
  });
  on(logo, 'focus', () => {
    if (!logo.matches(':focus-visible')) return; // mouse/touch focus is handled by pointer input
    focused = true;
    clear('close');
    open();
  });
  on(logo, 'blur', () => {
    if (!focused) return;
    focused = false;
    if (!hovered && !touchHeld) later('close', T.leave, close);
  });
  on(logo, 'click', (e) => {
    // the greeting: open now (no hover intent on a deliberate click) and let him speak
    const touch = e.detail > 0 && lastPointer !== 'mouse';
    if (touch || !HOVER.matches) {
      touchHeld = true;
      later('touch', T.touchHold, () => {
        touchHeld = false;
        if (!hovered && !focused) close();
      });
    }
    clear('open');
    bubGoal = true;
    if (state === 'peeking') talk();
    else open();
    lastPointer = 'mouse';
  });
  // back/forward cache: always come back closed
  const onPageShow = (e: PageTransitionEvent) => e.persisted && reset();
  window.addEventListener('pageshow', onPageShow, { signal: ac.signal });
  const onMotion = () => reset();
  RM.addEventListener('change', onMotion);

  function reset() {
    Object.keys(timers).forEach((k) => clearTimeout(timers[k]));
    gen++;
    cancelGroup();
    if (bub) bub.cancel();
    bub = null;
    bubGoal = hovered = focused = touchHeld = false;
    logo.removeAttribute('data-open');
    logo.removeAttribute('data-talk');
    set('idle');
  }

  return {
    open,
    close,
    reset,
    get state() {
      return state;
    },
    destroy() {
      reset();
      ac.abort();
      RM.removeEventListener('change', onMotion);
      logo.classList.remove('is-live');
      delete logo.dataset.state;
    },
  };
}
