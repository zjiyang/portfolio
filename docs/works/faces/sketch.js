// Faces
// Grown from the sketch of 2026-11-15.
// In that sketch a new random face appeared twice a second and was gone the next moment.
// Here every face is kept, and the faces react to the visitor.
//
// The story, step by step:
//   1. Grow: faces appear one by one, slowly at first, then faster and faster.
//      Each one sits in the free spot closest to the middle, so a crowd grows from the center out.
//      The faces can already be clicked (the mouse turns into a hand):
//      one click and the rest of the crowd appears at full speed.
//   2. Spotlight: click any face. Black closes in from the edges of the screen, like an old
//      film's iris, until only that face is left. Then it is shocked.
//   3. Click it again: the black opens out, and everyone else still has the face they had.
//      A smile spreads from the edges inward. After a short wait, the chosen face smiles last.
//   4. Waves: from now on, each click starts a wave from that face, nearest faces first:
//      shocked (mouth an O, eyes wide, a little jump) → smiling → shocked → smiling → ...
//   5. After MAX_CLICKS clicks, one more click shows MESSAGE in the middle instead.
//
// Size rule (the same as Ticker): things keep their size; a bigger window shows more space.
//   Every face is the same size on screen, whatever the window.
//   Make the window bigger: new faces (calm, as they were made) fill the new space.
//   Make it smaller: the faces stay where they are; the window just shows less of them.
//
// Written in p5 instance mode: every p5 function starts with "p."

import { BLACK, WHITE } from '../../js/lib/colors.js';

// ---------- Crowd ----------
const FACE_PX = 100;     // how big an average face is on screen, in pixels (the same on any window)
const AVG_FACE = 620;    // the average face width / height in the 880 design (faces are 489 to 800)
const GAP_PX = 3;        // the smallest space between two faces, in screen pixels
const LINE_BOOST = 2.1;  // lines are this many times thicker than the shrunk 11-15 drawing,
                         // because thin lines look too light when a face is this small
const EDGE_PX = 8;       // the space between the crowd and the window's edges, in pixels

// ---------- Placing a face ----------
const SPOT_TRIES = 400;  // how many random spots to test for one face
const FACE_TRIES = 20;   // if a face fits nowhere, try this many new (maybe smaller) faces before stopping

// ---------- Timing: slow at first, then faster and faster ----------
const EVERY = 500;       // the first faces come every 500 ms = 2 a second, like 2026-11-15
const SLOW_COUNT = 6;    // this many faces come at that slow pace
const SPEED_UP = 0.88;   // after that, each wait is 88% of the one before
const MIN_EVERY = 30;    // the shortest wait, in ms (shorter than one frame: several faces per frame)
const MAX_PER_FRAME = 4; // at most this many new faces in one frame, so big screens don't stutter

// ---------- Pop: how a new face appears (a gentle one) ----------
const POP_TIME = 0.25;   // seconds
const POP_FROM = 0.85;   // the face starts at 85% of its size
const POP_OVER = 0.6;    // how far it goes past full size before settling (0 = not at all)

// ---------- Clicks ----------
const MAX_CLICKS = 10;   // clicks on faces (spotlight and waves); the next click shows the message
const MESSAGE = 'This crowd has had enough.';   // reload the page for a new crowd

// ---------- Spotlight (in seconds) ----------
const IRIS_CLOSE = 0.6;        // for the black to close in around the face
const IRIS_OPEN = 0.8;         // for the black to open out again
const LAST_SMILE_WAIT = 0.6;   // after everyone else smiles, before the chosen face smiles too

// ---------- Waves (in seconds) ----------
const WAVE_TIME = 2.5;   // how long a wave takes to reach the farthest face
const JUMP_TIME = 0.25;  // how long one face's jump lasts
const SHOCK_JUMP = 0.08; // shocked: the face gets 8% bigger at the top of its jump
const SMILE_JUMP = 0.04; // smiling: a softer jump

// ---------- Shocked face: eyes and mouth turn round, keeping this face's own size ----------
const SHOCK_EYE_ROUND = 0.9;    // shocked eyes are at least this tall for their width (1 = a circle)
const SHOCK_MOUTH_ROUND = 0.8;  // the shocked mouth is at least this tall for its width
const SHOCK_MOUTH_MAX = 120;    // the widest shocked mouth (880 units), so a big mouth is not huge

// ---------- The 880 design ----------
// Each face is designed on an 880 × 880 canvas (the size of the original sketch).
// Face positions are in these 880 units, measured from the middle of the screen.
// SCALE turns 880 units into screen pixels, so an average face is FACE_PX pixels big.
const SIZE = 880;
const SCALE = FACE_PX / AVG_FACE;


// =====================================================
// faces
// Input: p = one p5 instance (p5 passes it in)
// Returns: nothing
// What it does: gives p its setup and draw, and listens for clicks on the faces
// =====================================================
export default function faces(p) {
  // This work owns its stylesheet. Remove it when p5 removes the work.
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('style.css', import.meta.url).href;
  document.head.appendChild(style);

  const remove = p.remove.bind(p);
  p.remove = () => {
    style.remove();
    remove();
  };

  // every face placed so far: { face, x, y, bornAt, fromMood, toMood, changeAt }
  //   the face shows fromMood until changeAt (seconds), then toMood
  const crowd = [];
  let layout = null;           // where faces may go: { limitX, limitY, gap } (see makeLayout)
  let lastMs = 0;              // when the last face was placed
  let full = true;             // true when no more faces fit (false while there is room to grow)
  let rush = false;            // true after the visitor clicks while the crowd is growing: grow at full speed
  let clicks = 0;              // how many times the visitor has clicked a face (not while growing)
  let spot = null;             // the spotlight: { item, startAt, mode: 'in' or 'out' }, or null

  // what the piece is doing now:
  //   'growing'  the first crowd is being made
  //   'waiting'  waiting for a click on a face
  //   'wave'     something is moving: the black or a wave (clicks wait until it is done)
  //   'rest'     the clicks are used up; the message is showing
  let stage = 'growing';
  let nextMood = 'shocked';    // what the next click turns the faces into

  p.setup = () => {
    const canvas = p.createCanvas(p.windowWidth, p.windowHeight);
    canvas.mousePressed(onClick);     // only clicks on the canvas (not on the nav, dots or buttons)
    layout = makeLayout(p);
    full = false;
  };

  // The window changed size.
  // Bigger: the crowd's area grows, so keep adding faces into the new space.
  // Smaller: nothing moves; just draw again.
  p.windowResized = () => {
    p.resizeCanvas(p.windowWidth, p.windowHeight);
    if (growLayout(p, layout)) {
      full = false;
      p.loop();
    }
    drawCrowd();
  };

  // show a hand when the mouse is over a face that can be clicked
  p.mouseMoved = () => {
    const canClick = (stage === 'waiting' || (stage === 'growing' && !rush)) && faceAt(p.mouseX, p.mouseY);
    // (in the spotlight, faceAt only finds the chosen face)
    p.cursor(canClick ? p.HAND : p.ARROW);
  };


  // seconds since the piece started
  const now = () => p.millis() / 1000;


  // =====================================================
  // draw
  // Input: nothing
  // Returns: nothing
  // What it does, every frame:
  //   1. if there is room and no wave is spreading, add a face when it is time
  //   2. draw the crowd
  //   3. when nothing is moving any more, stop drawing until the next click or resize
  // =====================================================
  p.draw = () => {
    // add every face that is due by now (when the waits are shorter than a frame, several per frame)
    // after a click while growing, every wait is the shortest one
    const wait = () => (rush ? MIN_EVERY : waitBefore(crowd.length));

    if (p.millis() - lastMs > 1000) lastMs = p.millis() - wait();   // after a long pause, don't rush to catch up
    let added = 0;
    while (!full && stage !== 'wave' && added < MAX_PER_FRAME && p.millis() - lastMs >= wait()) {
      lastMs += wait();
      addFace();
      added += 1;
    }

    const { waveDone, popping } = drawCrowd();

    if (stage === 'wave' && waveDone) {
      if (!spot) {
        nextMood = nextMood === 'shocked' ? 'smile' : 'shocked';   // a wave ended: take turns
      } else if (spot.mode === 'out') {
        spot = null;                  // the spotlight is over: everyone smiles, so the next wave is a shock
        nextMood = 'shocked';
      }
      // (spot.mode 'in' ended: the black is closed; wait for the click on the chosen face)
      stage = 'waiting';
    }
    if (stage === 'growing' && full && !popping) {
      stage = 'waiting';
    }

    // nothing left to move: stop drawing (saves the computer's work)
    if (stage !== 'wave' && full && !popping) {
      p.noLoop();
    }
  };


  // =====================================================
  // addFace
  // Input: nothing
  // Returns: nothing
  // What it does: tries a few new random faces; the first one that fits joins the crowd.
  //   A new face is always 'calm' (as it was made), even if the others are shocked or smiling.
  //   If none fits, the crowd is full.
  // =====================================================
  function addFace() {
    for (let t = 0; t < FACE_TRIES; t++) {
      const face = randomFace(p);
      const place = findSpot(p, layout, face, crowd);
      if (place) {
        crowd.push({
          face, x: place.x, y: place.y,
          bornAt: now(),
          fromMood: 'calm', toMood: 'calm', changeAt: -Infinity,
        });
        return;
      }
    }
    full = true;
  }


  // =====================================================
  // drawCrowd
  // Input: nothing
  // Returns: { waveDone, popping }
  //   waveDone: every face has changed and finished its jump
  //   popping:  some face is still popping in
  // What it does: draws every face in its mood at this moment,
  //   with a jump right after it changes, and a gentle pop when it is new
  // =====================================================
  function drawCrowd() {
    const s = now();
    p.background(WHITE);

    let waveDone = true;
    let popping = false;
    crowd.forEach((item) => {
      const t = s - item.changeAt;                    // seconds since this face changed (below 0 = not yet)
      const mood = t >= 0 ? item.toMood : item.fromMood;
      const size = item.toMood === 'shocked' ? SHOCK_JUMP : SMILE_JUMP;
      if (t < JUMP_TIME) waveDone = false;

      const age = s - item.bornAt;                    // seconds since this face arrived
      if (age < POP_TIME) popping = true;

      drawItem(p, item, { mood, jump: jumpAt(t, size) * popAt(age) });
    });

    if (spot) {
      drawIris(irisAt(s));
      const ends = spot.startAt + (spot.mode === 'in' ? IRIS_CLOSE : IRIS_OPEN);
      if (s < ends) waveDone = false;                 // the black is still moving
    }
    return { waveDone, popping };
  }


  // =====================================================
  // irisAt
  // Input: s = seconds now
  // Returns: how open the black is: 1 = fully open (all faces show), 0 = closed around the chosen face
  // =====================================================
  function irisAt(s) {
    if (spot.mode === 'in') {
      return 1 - smooth((s - spot.startAt) / IRIS_CLOSE);
    }
    return smooth((s - spot.startAt) / IRIS_OPEN);
  }


  // =====================================================
  // drawIris
  // Input: k = how open the black is (0 to 1)
  // Returns: nothing
  // What it does: covers the whole screen with black, except an oval hole around the chosen face.
  //   k = 0: the hole just fits the face; k = 1: the hole is bigger than the screen (no black)
  // =====================================================
  function drawIris(k) {
    if (k >= 1) return;
    const { a, b } = halfSize(spot.item.face);
    const cx = p.width / 2 + spot.item.x * SCALE;      // the face's center on screen
    const cy = p.height / 2 + spot.item.y * SCALE;
    // the hole when closed: the face outline, 1 pixel smaller, so the black overlaps the black line
    // a little (edges in exactly the same place leave a thin light ring from anti-aliasing)
    const rx = a * SCALE - 1;
    const ry = b * SCALE - 1;

    // how much bigger the hole must get to uncover the farthest corner of the screen
    const corner = Math.max(
      Math.hypot(cx, cy), Math.hypot(p.width - cx, cy),
      Math.hypot(cx, p.height - cy), Math.hypot(p.width - cx, p.height - cy));
    const grow = p.lerp(1, corner / Math.min(rx, ry), k);

    // the screen as a rectangle, with the oval cut out of it ("evenodd": the overlap is left empty)
    const ctx = p.drawingContext;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, p.width, p.height);
    ctx.ellipse(cx, cy, rx * grow, ry * grow, 0, 0, Math.PI * 2);
    ctx.fillStyle = BLACK;
    ctx.fill('evenodd');
    ctx.restore();
  }


  // =====================================================
  // startSpotlight
  // Input: item = the face that was clicked
  // Returns: nothing
  // What it does: the black starts to close in around the face;
  //   the face is shocked once the black has closed
  // =====================================================
  function startSpotlight(item) {
    spot = { item, startAt: now(), mode: 'in' };
    item.fromMood = item.toMood;
    item.toMood = 'shocked';
    item.changeAt = now() + IRIS_CLOSE;
  }


  // =====================================================
  // endSpotlight
  // Input: nothing
  // Returns: nothing
  // What it does:
  //   1. the black opens out (IRIS_OPEN seconds); the others show the faces they had
  //   2. then a smile spreads from the farthest faces inward (WAVE_TIME seconds)
  //   3. a short wait (LAST_SMILE_WAIT), then the chosen face, still shocked, is the last to smile
  // =====================================================
  function endSpotlight() {
    const first = spot.item;
    const howFar = distanceFrom(first);
    const smileFrom = now() + IRIS_OPEN;             // the smiles start once the black has opened

    spot.mode = 'out';
    spot.startAt = now();
    crowd.forEach((item) => {
      item.fromMood = item.toMood;                   // keep the face it has until its turn
      item.toMood = 'smile';
      if (item === first) {
        item.changeAt = smileFrom + WAVE_TIME + LAST_SMILE_WAIT;   // the last one, after a short wait
      } else {
        item.changeAt = smileFrom + (1 - howFar(item)) * WAVE_TIME;   // farthest first
      }
    });
  }


  // =====================================================
  // showMessage
  // Input: nothing
  // Returns: nothing
  // What it does: puts MESSAGE in a box in the middle of the screen.
  //   The piece makes the box itself, so it goes away when the visitor switches works.
  // =====================================================
  function showMessage() {
    const box = p.createDiv(MESSAGE);
    box.addClass('faces-message');    // styled in this work's style.css
    requestAnimationFrame(() => box.addClass('is-shown'));   // next frame: fade in
  }


  // =====================================================
  // onClick
  // Input: nothing (uses where the mouse is)
  // Returns: nothing
  // What it does, by stage:
  //   growing: the first click on a face makes the rest of the crowd appear fast
  //   waiting: a click on a face starts the next step of the story
  //            (spotlight in → spotlight out → waves); after MAX_CLICKS, the message
  //   anything else: the click does nothing
  // =====================================================
  function onClick() {
    // while growing: a click on a face only makes the rest of the crowd appear fast
    // (it is not one of the MAX_CLICKS waves)
    if (stage === 'growing') {
      if (!rush && faceAt(p.mouseX, p.mouseY)) {
        rush = true;
        lastMs = p.millis() - MIN_EVERY;   // start right away
        p.cursor(p.ARROW);
      }
      return;
    }

    if (stage !== 'waiting') return;
    const clicked = faceAt(p.mouseX, p.mouseY);
    if (!clicked) return;

    if (clicks >= MAX_CLICKS) {
      stage = 'rest';
      p.cursor(p.ARROW);
      showMessage();
      return;
    }

    clicks += 1;

    if (spot) {
      endSpotlight();                 // the black is closed: the chosen face was clicked again
    } else if (clicked.toMood === 'calm') {
      startSpotlight(clicked);        // the first click: the faces are still as they were made
    } else {
      startWave(clicked, nextMood);
    }

    stage = 'wave';
    p.cursor(p.ARROW);
    p.loop();                         // start moving again
  }


  // =====================================================
  // startWave
  // Input: first = the clicked face; mood = 'shocked' or 'smile'
  // Returns: nothing
  // What it does: every face will change from the mood it has now to the new mood:
  //   the clicked face right away, the others later the farther they are from it
  // =====================================================
  function startWave(first, mood) {
    const howFar = distanceFrom(first);
    crowd.forEach((item) => {
      item.fromMood = item.toMood;
      item.toMood = mood;
      item.changeAt = now() + howFar(item) * WAVE_TIME;
    });
  }


  // =====================================================
  // distanceFrom
  // Input: first = one face in the crowd
  // Returns: a function: give it a face, it gives back how far that face is from first,
  //   from 0 (first itself) to 1 (the farthest face in the crowd)
  // What it does: used by the waves, so nearer faces change sooner (or later)
  // =====================================================
  function distanceFrom(first) {
    const distance = (item) => Math.hypot(item.x - first.x, item.y - first.y);
    const farthest = Math.max(...crowd.map(distance)) || 1;
    return (item) => distance(item) / farthest;
  }


  // =====================================================
  // faceAt
  // Input: mx, my = a point on the screen (e.g. the mouse)
  // Returns: the face under that point, or null
  // What it does: turns the point into 880 units, then checks each face's ellipse
  // =====================================================
  function faceAt(mx, my) {
    const x = (mx - p.width / 2) / SCALE;
    const y = (my - p.height / 2) / SCALE;
    const faces = spot ? [spot.item] : crowd;     // in the spotlight, only the chosen face is there
    return faces.find((item) => {
      const { a, b } = halfSize(item.face);
      const dx = (x - item.x) / a;
      const dy = (y - item.y) / b;
      return dx * dx + dy * dy <= 1;
    }) || null;
  }
}


// =====================================================
// waitBefore
// Input: n = how many faces are already in the crowd
// Returns: how many ms to wait before the next face
// What it does: the first SLOW_COUNT faces wait EVERY ms;
//   after that each wait is SPEED_UP times the one before, down to MIN_EVERY
// =====================================================
function waitBefore(n) {
  if (n < SLOW_COUNT) return EVERY;
  return Math.max(MIN_EVERY, EVERY * SPEED_UP ** (n - SLOW_COUNT + 1));
}


// =====================================================
// popAt
// Input: t = seconds since the face arrived
// Returns: the face's size: POP_FROM at the start, a touch above 1 near the end, then 1
// What it does: an "ease out back" curve made gentle: grows quickly from POP_FROM,
//   goes a little past full size (POP_OVER), and settles back
// =====================================================
function popAt(t) {
  if (t >= POP_TIME) return 1;
  if (t < 0) return POP_FROM;
  const x = t / POP_TIME - 1;                        // -1 at the start, 0 at the end
  const k = 1 + (POP_OVER + 1) * x ** 3 + POP_OVER * x ** 2;   // 0 → a bit above 1 → 1
  return POP_FROM + (1 - POP_FROM) * k;
}


// smooth 0 → 1 (slow, fast, slow); below 0 stays 0, above 1 stays 1
function smooth(t) {
  t = Math.min(Math.max(t, 0), 1);
  return t * t * (3 - 2 * t);
}


// =====================================================
// jumpAt
// Input: t = seconds since the face changed; size = how big the jump is (e.g. 0.08)
// Returns: the face's size: 1 = normal, a bit above 1 during the jump
// What it does: up and back down in JUMP_TIME seconds, like a little start
// =====================================================
function jumpAt(t, size) {
  if (t < 0 || t >= JUMP_TIME) return 1;
  return 1 + size * Math.sin(Math.PI * t / JUMP_TIME);
}


// =====================================================
// makeLayout
// Input: p = the p5 instance
// Returns: { limitX, limitY, gap }, in 880 units:
//   limitX, limitY: how far from the middle a face's edge may go
//   gap: the smallest space between two faces
// What it does: the crowd's area is the whole window, minus EDGE_PX at each edge
// =====================================================
function makeLayout(p) {
  return {
    limitX: (p.width / 2 - EDGE_PX) / SCALE,
    limitY: (p.height / 2 - EDGE_PX) / SCALE,
    gap: GAP_PX / SCALE,
  };
}


// =====================================================
// growLayout
// Input: p = the p5 instance (after the window changed size); layout = from makeLayout
// Returns: true if the crowd's area got bigger (so there is new space to fill)
// What it does: the area only ever grows; on a smaller window the faces stay where they are
//   and the window just shows less of them
// =====================================================
function growLayout(p, layout) {
  const bigger = makeLayout(p);
  if (bigger.limitX <= layout.limitX + 1 && bigger.limitY <= layout.limitY + 1) return false;
  layout.limitX = Math.max(layout.limitX, bigger.limitX);
  layout.limitY = Math.max(layout.limitY, bigger.limitY);
  return true;
}


// =====================================================
// radiusAt
// Input: a, b = half width and half height of an ellipse; angle = a direction (radians)
// Returns: how far the ellipse's edge is from its center in that direction
// What it does: the ellipse formula; used to check if two faces touch
// =====================================================
function radiusAt(a, b, angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return (a * b) / Math.sqrt((b * c) ** 2 + (a * s) ** 2);
}


// half width and half height of a face's outline, plus half the outline's thickness
function halfSize(face) {
  return { a: face.faceW / 2 + 5 * LINE_BOOST, b: face.faceH / 2 + 5 * LINE_BOOST };
}


// =====================================================
// fits
// Input: layout = from makeLayout; face = a new face; x, y = where to put it; crowd = faces already placed
// Returns: true if the face can go there
// What it does:
//   1. the face must stay inside the screen edges
//   2. for each face already placed: the distance between the two centers must be
//      bigger than both edges in that direction, plus a small gap
// =====================================================
function fits(layout, face, x, y, crowd) {
  const { limitX, limitY, gap } = layout;
  const { a, b } = halfSize(face);
  if (Math.abs(x) + a > limitX || Math.abs(y) + b > limitY) return false;

  for (const other of crowd) {
    const dx = other.x - x;
    const dy = other.y - y;
    const angle = Math.atan2(dy, dx);
    const o = halfSize(other.face);
    const need = radiusAt(a, b, angle) + radiusAt(o.a, o.b, angle) + gap;
    if (dx * dx + dy * dy < need * need) return false;
  }
  return true;
}


// =====================================================
// findSpot
// Input: p = the p5 instance (for random); layout = from makeLayout; face = a new face;
//   crowd = faces already placed
// Returns: { x, y } of the best free spot, or null if there is none
// What it does: the first face goes in the middle. After that,
//   it tests many random spots and keeps the free one closest to the middle,
//   so the new face sits right next to the crowd
// =====================================================
function findSpot(p, layout, face, crowd) {
  if (crowd.length === 0) {
    return fits(layout, face, 0, 0, crowd) ? { x: 0, y: 0 } : null;
  }

  const { limitX, limitY } = layout;

  let best = null;
  let bestDist = Infinity;
  for (let i = 0; i < SPOT_TRIES; i++) {
    const x = p.random(-limitX, limitX);
    const y = p.random(-limitY, limitY);
    const d = x * x + y * y;
    if (d < bestDist && fits(layout, face, x, y, crowd)) {
      best = { x, y };
      bestDist = d;
    }
  }
  return best;
}


// =====================================================
// drawItem
// Input:
//   p = the p5 instance; item = { face, x, y }
//   options (optional): mood = 'calm', 'shocked' or 'smile'; jump = 1 normal, above 1 bigger
// Returns: nothing
// What it does: moves to the middle of the screen, shrinks the 880 design,
//   moves to the face's spot, and draws the face
// =====================================================
function drawItem(p, item, { mood = 'calm', jump = 1 } = {}) {
  p.push();
  p.translate(p.width / 2, p.height / 2);
  p.scale(SCALE);
  p.translate(item.x, item.y);           // the face's center
  p.scale(jump);                         // the jump grows the face around its center
  p.translate(-SIZE / 2, -SIZE / 2);     // drawFace draws around (440, 440)
  drawFace(p, item.face, mood);
  p.pop();
}


// =====================================================
// randomFace (the rules of 2026-11-15)
// Input: p = the p5 instance
// Returns: a new random face, as an object of numbers
// What it does: picks random sizes, then places the eyes, nose and mouth
//   so they always fit inside the face
// =====================================================
function randomFace(p) {
  const faceW = SIZE / p.random(1.1, 1.8);
  const faceH = SIZE / p.random(1.1, 1.8);

  const eyeW = p.random(10, 60);
  const eyeH = p.random(10, 60);
  const noseW = p.random(20, 60);
  const noseH = p.random(20, 50);
  let mouthW = p.random(10, 200);
  const mouthH = p.random(10, 90);
  const mouthMode = p.random(2);

  const eyeNoseGap = p.random(0, 30);
  const noseMouthGap = p.random(30, 80);
  const chin = SIZE / 2 + faceH / 2 - 30;

  const eyeMax = Math.min(SIZE / 2 + faceH * 0.05,
                          chin - mouthH - noseMouthGap - noseH - eyeNoseGap - eyeH / 2);
  const eyeY = p.random(SIZE / 2 - faceH * 0.4, eyeMax);

  let dy = Math.abs(eyeY - SIZE / 2) + eyeH / 2;
  let halfW = faceW / 2 * Math.sqrt(Math.max(0, 1 - (dy / (faceH / 2)) ** 2));
  const eyeDist = p.random(faceW / 9, 2 * (halfW - eyeW / 2 - 10));

  const noseY = eyeY + eyeH / 2 + eyeNoseGap;
  const mouthY = noseY + noseH + noseMouthGap + mouthH / 2;

  dy = Math.abs(mouthY - SIZE / 2) + mouthH / 2;
  halfW = faceW / 2 * Math.sqrt(Math.max(0, 1 - (dy / (faceH / 2)) ** 2));
  mouthW = Math.min(mouthW, 2 * (halfW - 15));

  return { faceW, faceH, eyeY, eyeDist, eyeW, eyeH, noseY, noseW, noseH, mouthY, mouthW, mouthH, mouthMode };
}


// =====================================================
// drawFace (the drawing of 2026-11-15, plus two moods)
// Input: p = the p5 instance; f = one face; mood = 'calm', 'shocked' or 'smile'
// Returns: nothing
// What it does: draws the face on an 880 × 880 area starting at (0, 0).
//   calm:    the face as it was made
//   shocked: eyes open wide, the mouth opens into an O as wide as its own mouth
//   smile:   eyes curve up like ^ ^, the mouth is a soft smile
// =====================================================
function drawFace(p, f, mood = 'calm') {
  p.stroke(BLACK);
  p.fill(WHITE);

  // face
  p.push();
  p.strokeWeight(10 * LINE_BOOST);
  p.translate(SIZE / 2, SIZE / 2);
  p.ellipse(0, 0, f.faceW, f.faceH);
  p.pop();

  // eyes
  p.push();
  p.translate(SIZE / 2, f.eyeY);
  p.strokeWeight(10 * LINE_BOOST);
  [-f.eyeDist / 2, f.eyeDist / 2].forEach((x) => {
    if (mood === 'shocked') {
      const w = f.eyeW * 1.15;                                   // a little wider
      p.ellipse(x, 0, w, Math.max(f.eyeH * 1.4, w * SHOCK_EYE_ROUND));   // and round, even if the eye was thin
    } else if (mood === 'smile') {
      const w = Math.max(f.eyeW * 1.2, 24);                      // smiling eyes: an upward curve ^
      p.noFill();
      p.arc(x, w * 0.2, w, w * 0.8, p.PI, p.TWO_PI);
      p.fill(WHITE);
    } else {
      p.ellipse(x, 0, f.eyeW, f.eyeH);
    }
  });
  p.pop();

  // nose
  p.push();
  p.fill(BLACK);
  p.translate(SIZE / 2, f.noseY);
  p.strokeWeight(6 * LINE_BOOST);
  p.strokeJoin(p.ROUND);
  p.triangle(0, 0, -f.noseW, f.noseH, 0, f.noseH);
  p.pop();

  // mouth
  p.push();
  p.translate(SIZE / 2, f.mouthY);
  p.strokeWeight(10 * LINE_BOOST);
  if (mood === 'shocked') {
    // an open, round mouth, as wide as this face's own mouth (24 to SHOCK_MOUTH_MAX)
    let w = Math.min(Math.max(f.mouthW, 24), SHOCK_MOUTH_MAX);
    let h = Math.max(f.mouthH, w * SHOCK_MOUTH_ROUND);
    // keep it off the nose and inside the face (the gaps count the lines' thickness too):
    // move it down if it would touch the nose; if there is still not enough room, shrink the whole O
    const top = f.noseY + f.noseH + 25 * LINE_BOOST;      // the highest the mouth may reach
    const bottom = SIZE / 2 + f.faceH / 2 - 15 * LINE_BOOST;   // the lowest (above the chin's line)
    const fit = Math.min(1, (bottom - top) / h);
    w *= fit;
    h *= fit;
    const y = Math.min(Math.max(0, top - f.mouthY + h / 2), bottom - f.mouthY - h / 2);
    p.ellipse(0, y, w, h);
  } else if (mood === 'smile') {
    const w = Math.min(Math.max(f.mouthW, 60), 160);            // a relaxed smile: 60 to 160 wide
    p.noFill();
    p.arc(0, 0, w, w * 0.45, 0, p.PI);
  } else if (f.mouthMode < 1) {
    p.arc(0, 0, f.mouthW, f.mouthH, 0, p.radians(180));         // smile, as made
  } else {
    p.arc(0, 0, f.mouthW, f.mouthH, p.radians(180), p.radians(360));   // frown, as made
  }
  p.pop();
}
