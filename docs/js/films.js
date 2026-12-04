// films.js
// The Films page: one film in the middle of the screen, dots at the bottom to switch.
// Works the same way as the Works page, but the films are Vimeo videos.

// ---------- The list of films, in order: one dot each ----------
// To add a film: add it to this list.
// title  = the film's name
// credit = (optional) what I did on the film, shown under the video (Role)
// id     = the number at the end of the Vimeo link, e.g. vimeo.com/232998879 → '232998879'
// type, year = shown in the line above the video
// about = shown under the video (one short paragraph)
// featuring = (optional) the people in the film, shown under the video
// TO_COME marks what is not written yet.
const TO_COME = 'To come.';

const FILMS = [
  {
    title: 'Six Pieces in Stargazer Album (Trailer)',
    credit: 'Director · Cinematographer · Editor',
    id: '464024661',
    type: 'Documentary',
    year: '2020',
    about: 'A trailer for my thesis film for the MFA in Film Production at Concordia University, supervised by Marielle Nitoslawska. The film was selected for and premiered at RIDM, the Montreal International Documentary Festival.',
  },
  {
    title: 'stretch.',
    credit: 'Director · Cinematographer · Editor',
    id: '232998879',
    type: 'Documentary',
    year: '2017',
    featuring: 'Zhu Zhaokang (1990–2022)',
    about: 'A slice of life of my close friend Zhu Zhaokang, filmed at his home in Beijing after his first heart surgery. He lived with Marfan syndrome. This film later became the inspiration for Appearance, Issue 2 of Missionary, the independent magazine he and I made together. The issue looks at how illness and scars shape the way we are seen.',
  },
  {
    title: 'Enjoy Yourself',
    credit: 'Director · Cinematographer · Editor',
    id: '149626800',
    type: 'Documentary',
    year: '2015',
    featuring: "Jin Pin",
    about: 'In 2014, I volunteered at a non-profit organization for people with intellectual disabilities. Every week, volunteers led a drawing class, a time for them to enjoy drawing and expressing themselves. After about half a year, I made this film. It records the last class of the year, in December. The theme that day was the road. The film follows Jin Pin, in class and at home.',
  },
  {
    title: 'The Death of Drag Queen',
    credit: 'Director · Cinematographer · Editor · Designer',
    id: '440061737',
    type: 'Promotional film',
    year: '2020',
    featuring: 'Princess of Chinatown, Mystreya, Kudos',
    about: 'A trailer for The Death of Drag Queen, a feature in Issue 2 of Missionary, an independent queer art magazine I co-founded. The issue was about appearance. The feature follows three drag queens, and how appearance shapes their lives within the queer community. I planned the shoot and the interviews, then filmed and edited the trailer.',
  },
  {
    title: 'TD_demo',                  // a working title from Vimeo: change to the real one
    id: '1216840891',
    type: 'TouchDesigner studies',
    year: '2026',
    about: 'Practice work in TouchDesigner. It turns the pixels of a video into particles.',
  },
];

const player = document.getElementById('film-player');
const filmName = document.getElementById('film-name');
const filmType = document.getElementById('film-type');
const filmYear = document.getElementById('film-year');
const dots = document.getElementById('film-dots');

// the list under the video: Role, Featuring and About (always shown)
const infoList = document.getElementById('info-list');


// =====================================================
// show
// Input: i = which film in FILMS (0 = the first)
// Returns: nothing
// What it does: loads film i into the player (the old one stops),
//   writes its name, type and year above it, fills the text under it, and marks its dot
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
// What it does: writes the text under the video, in place of the last film's text:
//   Role (what I did on it, only if written), Featuring (the people in it, only if there are any)
//   and About (only if it is written, not TO_COME)
// =====================================================
function fillInfo(film) {
  infoList.replaceChildren();                 // empty the list
  if (film.credit) addRow('Role', film.credit);
  if (film.featuring) addRow('Featuring', film.featuring);
  if (film.about && film.about !== TO_COME) addRow('About', film.about);
}


// =====================================================
// addRow
// Input: label = the word on the left (Role, Featuring, About)
//        text  = the words on the right
// Returns: nothing
// What it does: adds one line to the list under the video
// =====================================================
function addRow(label, text) {
  const dt = document.createElement('dt');
  dt.textContent = label;
  const dd = document.createElement('dd');
  const p = document.createElement('p');
  p.textContent = text;
  dd.append(p);
  infoList.append(dt, dd);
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
