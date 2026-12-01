// works.js
// The Works page is a stage: one work fills the whole screen at a time.
// The dots at the bottom switch between works; the name of the work sits above them.
// "More info" (bottom left) opens the text about the work: a list of facts and a short text.
//
// Every work lives in works/<name>/sketch.js and exports one function: function (p) { ... }
// That is the only thing this file needs to know about a work.

import ticker from '../works/ticker/sketch.js';
import faces from '../works/faces/sketch.js';
import comingSoon from '../works/coming-soon/sketch.js';
import { createRecorder } from './lib/recorder.js';
import { createInfoPanel } from './lib/info-panel.js';


// ---------- The list of works, in order: one dot each ----------
// To add a work: make works/<name>/sketch.js, import it above,
// and add it to this list. Keep "Coming soon" last.
// slug: a short name for the address, so a work can be shared on its own (e.g. …/#faces).
// type, year: shown in More info.
// grownFrom: the days of the sketches the work grew from; each one links to that day.
// about: true when the work has a text in works/<slug>/about.html.
//   Only works with a text show "More info".
const WORKS = [
  {
    title: 'Ticker',
    slug: 'ticker',        // the address of this work: …/portfolio/#ticker
    sketch: ticker,
    type: 'Interactive, p5.js',
    year: 2026,
    grownFrom: ['2026-11-19', '2026-11-21', '2026-11-22'],
    about: true,
  },
  {
    title: 'Faces',
    slug: 'faces',
    sketch: faces,
    type: 'Interactive, p5.js',
    year: 2026,
    grownFrom: ['2026-11-15', '2026-11-24'],
    about: true,
  },
  {
    title: 'Coming soon',
    slug: 'coming-soon',
    sketch: comingSoon,
    placeholder: true,     // not a real work: no name above the dots
  },
];


const stage = document.getElementById('stage');
const dots = document.getElementById('work-dots');
const workName = document.getElementById('work-name');

let piece = null;   // the p5 instance that is running now
let current = 0;    // which work is showing (its number in WORKS)


// =====================================================
// show
// Input: i = which work in WORKS (0 = the first)
// Returns: nothing
// What it does:
//   1. stops and removes the work that is running (its canvas and input box go too)
//   2. starts work i on the stage
//   3. marks its dot, writes its name above the dots, and fills More info
// =====================================================
function show(i) {
  recorder.stop();    // switching works ends a recording (the video downloads)
  if (piece) {
    piece.remove();
  }
  current = i;
  const work = WORKS[i];
  history.replaceState(null, '', `#${work.slug}`);   // the address ends with #faces, so it can be shared

  // p5 reads the window size only once, when the page opens, and a new work starts from that.
  // If the window changed since then, the new work would be the old size, so tell p5 the size now.
  p5.prototype.windowWidth = window.innerWidth;
  p5.prototype.windowHeight = window.innerHeight;
  piece = new p5(work.sketch, stage);

  dots.querySelectorAll('button').forEach((button, j) => {
    if (j === i) {
      button.setAttribute('aria-current', 'true');
    } else {
      button.removeAttribute('aria-current');
    }
  });

  showName(work);
  fillInfo(work);
}


// =====================================================
// showName
// Input: work = one item of WORKS
// Returns: nothing
// What it does: writes the work's name above the dots (nothing for Coming soon)
// =====================================================
function showName(work) {
  workName.textContent = work.placeholder ? '' : work.title;
}


// ---------- More info ----------
// The text that comes up from the bottom; shared with the Films page (js/lib/info-panel.js).
// On Works, the whole scene moves up with it (see .info-open .scene in works.css).

const info = createInfoPanel({
  moreButton: document.getElementById('more-info'),
  closeButton: document.getElementById('close-info'),
  panel: document.getElementById('info-panel'),
  list: document.getElementById('info-list'),
  shield: document.getElementById('info-shield'),
  inertWhenOpen: [dots, stage],    // the dots, the work and Ticker's input box rest while it is open
});

const aboutCache = {};    // the texts already loaded, by slug, so each one is loaded only once

// =====================================================
// fillInfo
// Input: work = one item of WORKS
// Returns: nothing
// What it does:
//   - a work without a text: hides More info (and closes it if it was open)
//   - a work with a text: writes Name / Type / Year / Grown from / About,
//     where About is loaded from works/<slug>/about.html
// =====================================================
async function fillInfo(work) {
  info.setAvailable(Boolean(work.about));
  if (!work.about) return;

  info.clear();
  info.addRow('Name', work.title);
  info.addRow('Type', work.type);
  info.addRow('Year', String(work.year));

  // One day:    "Sketches on 2026-11-15"
  // More days:  "Sketches on 2026-11-19, continued on 2026-11-21 and 2026-11-22"
  // so it reads as one process that goes on, and the first day is the place to start
  const grown = info.addRow('Grown from', 'Sketches on ');
  work.grownFrom.forEach((date, i) => {
    const last = work.grownFrom.length - 1;
    if (i === 1) grown.append(', continued on ');
    else if (i > 1 && i === last) grown.append(' and ');
    else if (i > 1) grown.append(', ');
    const link = document.createElement('a');
    link.href = `sketches/#${date}`;          // opens the Sketches page on that day
    link.textContent = date;
    grown.append(link);
  });

  const about = info.addRow('About');
  if (!aboutCache[work.slug]) {
    const url = new URL(`../works/${work.slug}/about.html`, import.meta.url);
    aboutCache[work.slug] = await fetch(url).then((response) => response.text());
  }
  if (WORKS[current] !== work) return;        // another work was chosen while this one loaded
  about.innerHTML = aboutCache[work.slug];

  info.place();                                // the text changed size: measure it again
}


// ---------- Record button ----------
const recordButton = document.getElementById('record');
const recordLayers = document.querySelectorAll('.record');   // the button and the text layer under it
let recordStart = 0;      // when recording started (ms)
let timer = null;         // updates the clock while recording

const recorder = createRecorder({
  getCanvas: () => stage.querySelector('canvas'),
  getName: () => WORKS[current].title,
  onChange: updateRecordButton,
});

// =====================================================
// setRecordLabel
// Input: text = the words to show after the red dot
// Returns: nothing
// What it does: writes the same words in both layers, so they stay exactly on top of each other
// =====================================================
function setRecordLabel(text) {
  recordLayers.forEach((layer) => {
    layer.querySelector('.rec-label').textContent = text;
  });
}

// seconds → "00:12"
function clock(ms) {
  const sec = Math.floor(ms / 1000);
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

const IDLE_LABEL = 'Record video';
let labelTimeout = null;   // brings the label back to IDLE_LABEL after "Saved" or "Can't record here"

// =====================================================
// updateRecordButton
// Input: state = "recording", "stopped" or "failed"
// Returns: nothing
// What it does:
//   recording → a blinking red dot and "00:12  Stop", counting up
//               (the red dot only shows while recording, so no one thinks the site is always recording)
//   stopped   → "Saved" for 2 seconds (the video has downloaded), then "Record video"
//   failed    → "Can't record here" for 3 seconds, then "Record video"
// =====================================================
function updateRecordButton(state) {
  const on = state === 'recording';
  recordLayers.forEach((layer) => layer.classList.toggle('is-recording', on));

  clearInterval(timer);
  clearTimeout(labelTimeout);

  if (on) {
    recordStart = Date.now();
    const tick = () => setRecordLabel(`${clock(Date.now() - recordStart)}  Stop`);
    tick();
    timer = setInterval(tick, 250);
  } else if (state === 'failed') {
    setRecordLabel("Can't record here");
    labelTimeout = setTimeout(() => setRecordLabel(IDLE_LABEL), 3000);
  } else {
    setRecordLabel('Saved');
    labelTimeout = setTimeout(() => setRecordLabel(IDLE_LABEL), 2000);
  }
}

recordButton.addEventListener('click', () => {
  recorder.toggle();
});


// ---------- Make one dot per work ----------
WORKS.forEach((work, i) => {
  const button = document.createElement('button');
  button.className = 'dot';
  button.setAttribute('aria-label', work.title);
  button.addEventListener('click', () => show(i));

  // with the mouse on a dot, the name above the dots shows that dot's work for a moment
  button.addEventListener('mouseenter', () => showName(work));
  button.addEventListener('mouseleave', () => showName(WORKS[current]));
  button.addEventListener('focus', () => showName(work));
  button.addEventListener('blur', () => showName(WORKS[current]));
  dots.appendChild(button);
});

// =====================================================
// workFromAddress
// Input: nothing (reads the end of the address, e.g. #faces)
// Returns: the number of that work in WORKS, or 0 (the first work) if there is none
// =====================================================
function workFromAddress() {
  const slug = location.hash.slice(1);            // "#faces" → "faces"
  const i = WORKS.findIndex((work) => work.slug === slug);
  return i === -1 ? 0 : i;
}

// open the work named in the address; if someone changes the #name by hand, follow it
show(workFromAddress());
window.addEventListener('hashchange', () => {
  const i = workFromAddress();
  if (i !== current) show(i);
});
