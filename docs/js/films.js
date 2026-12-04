// films.js
// The Films page: one film in the middle of the screen, dots at the bottom to switch.
// Works the same way as the Works page, but the films are Vimeo videos.

import { createInfoPanel } from './lib/info-panel.js';

// ---------- The list of films, in order: one dot each ----------
// To add a film: add it to this list.
// title  = the film's name
// credit = what I did on the film, shown in More info (Role)
// id     = the number at the end of the Vimeo link, e.g. vimeo.com/232998879 → '232998879'
// type, year = shown in the line above the video
// about = shown in More info (one short paragraph)
// featuring = (optional) the people in the film, shown in More info
// TO_COME marks what is not written yet.
const TO_COME = 'To come.';

const FILMS = [
  {
    title: 'Six Pieces in Stargazer Album (Trailer)',
    credit: 'Director · Cinematographer · Editor',
    id: '464024661',
    type: 'Documentary',
    year: '2020',
    about: TO_COME,
  },
  {
    title: 'stretch.',
    credit: 'Director · Cinematographer · Editor',
    id: '232998879',
    type: 'Documentary',
    year: '2017',
    featuring: 'Zhu Zhaokang',
    about: TO_COME,
  },
  {
    title: 'Enjoy Yourself',
    credit: 'Director · Cinematographer · Editor',
    id: '149626800',
    type: 'Documentary',
    year: '2015',
    featuring: "Jin Pin",
    about: TO_COME,
  },
  {
    title: 'The Death of Drag Queen',
    credit: 'Director · Cinematographer · Editor · Designer',
    id: '440061737',
    type: 'Promotional film',
    year: '2020',
    featuring: 'Princess of Chinatown, Mystreya, Kudos',
    about: 'A trailer for Missionary, an independent magazine.',
  },
  {
    title: 'TD_demo',                  // a working title from Vimeo: change to the real one
    credit: 'Practice work',
    id: '1216840891',
    type: 'TouchDesigner studies',
    year: '2026',
    about: 'Practice in TouchDesigner.',
  },
];

const player = document.getElementById('film-player');
const filmName = document.getElementById('film-name');
const filmType = document.getElementById('film-type');
const filmYear = document.getElementById('film-year');
const dots = document.getElementById('film-dots');

// More info: the same look as on the Works page, but here it opens in place, under the title.
// When it opens, the page scrolls just enough to show the whole text (if it needs to).
const info = createInfoPanel({
  moreButton: document.getElementById('more-info'),
  closeButton: document.getElementById('close-info'),
  panel: document.getElementById('info-panel'),
  list: document.getElementById('info-list'),
  onChange: (open) => {
    if (open) {
      document.getElementById('info-panel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  },
});


// =====================================================
// show
// Input: i = which film in FILMS (0 = the first)
// Returns: nothing
// What it does: loads film i into the player (the old one stops),
//   writes its name, type and year above it, fills More info, and marks its dot
// =====================================================
function show(i) {
  const film = FILMS[i];

  // title=0, byline=0, portrait=0: hide Vimeo's own title, name and picture on the video,
  // because the name is already written above it
  player.src = `https://player.vimeo.com/video/${film.id}?title=0&byline=0&portrait=0&autopause=0`;
  player.title = film.title;

  // what you see at a glance, above the video (nothing is shown for what is still TO_COME)
  const shown = (text) => (text === TO_COME ? '' : text);
  filmName.textContent = film.title;
  filmType.textContent = shown(film.type);
  filmYear.textContent = shown(film.year);

  fillInfo(film);

  dots.querySelectorAll('button').forEach((button, j) => {
    if (j === i) {
      button.setAttribute('aria-current', 'true');
    } else {
      button.removeAttribute('aria-current');
    }
  });
}


// =====================================================
// fillInfo
// Input: film = one item of FILMS
// Returns: nothing
// What it does: More info is always there, under the video. It holds
//   Role (what I did on it), Featuring (the people in it, only if there are any) and About.
// =====================================================
function fillInfo(film) {
  info.clear();
  info.addRow('Role', film.credit);
  if (film.featuring) info.addRow('Featuring', film.featuring);
  const about = info.addRow('About');
  const p = document.createElement('p');
  p.textContent = film.about;
  about.append(p);
  info.place();
}


// ---------- Make one dot per film ----------
FILMS.forEach((film, i) => {
  const button = document.createElement('button');
  button.className = 'dot';
  button.setAttribute('aria-label', film.title);
  button.addEventListener('click', () => show(i));
  dots.appendChild(button);
});

show(0);
