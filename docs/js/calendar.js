// When a new sketch is ready, make its folder (sketches/<month>/<date>/, e.g. sketches/2026-12/2026-12-04/) and add its date here.
// Only days with a sketch are listed; the calendar draws every day of the month by itself.
// In the brackets, list the image files in that day's references folder, or leave it empty []
const sketches = {
    '2026-11-01': [],
    '2026-11-07': [],
    '2026-11-08': [],
    '2026-11-09': ['IMG_9740.JPG'],
    '2026-11-10': [],
    '2026-11-11': [],
    '2026-11-12': [],
    '2026-11-13': [],
    '2026-11-14': [],
    '2026-11-15': [],
    '2026-11-17': [],
    '2026-11-19': [],
    '2026-11-21': [],
    '2026-11-22': [],
    '2026-11-24': [],
    '2026-12-04': [],
    '2026-12-18': [],
};
const dates = Object.keys(sketches);

// The calendar shows one month at a time.
// The months go from the month of the first sketch to this month (today's date),
// so a new month appears by itself on its first day.
const today = new Date();
const first = dates.length > 0 ? dates[0] : todayString();
const months = [];
let y = Number(first.slice(0, 4));
let m = Number(first.slice(5, 7));
while (y < today.getFullYear() || (y === today.getFullYear() && m <= today.getMonth() + 1)) {
  months.push({ year: y, month: m });
  m++;
  if (m > 12) { m = 1; y++; }
}

const calendar = document.getElementById('calendar');
const viewer = document.getElementById('viewer');
const big = document.getElementById('big');
const side = document.getElementById('side');
const index = document.getElementById('index');
const note = document.getElementById('note');
const yearList = document.getElementById('years');
const monthList = document.getElementById('months');

let shown = -1;            // which month is on screen (its place in months)
let activeDate = null;     // the day whose sketch is playing

// "2026-12-05" for today
function todayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// The place in months of the month a date belongs to ("2026-11-19" → the November one)
function monthOf(date) {
  const yy = Number(date.slice(0, 4));
  const mm = Number(date.slice(5, 7));
  return months.findIndex(x => x.year === yy && x.month === mm);
}

// The index on the right: three columns, like the nav.
//   2026   NOV   01
//          DEC   02
//                ...
// Years and months are buttons; the one on screen is bold (aria-current, like the nav).
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_FULL_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

function drawPickers() {
  const shownYear = months[shown].year;

  // the years: clicking a year shows its last month
  yearList.innerHTML = '';
  const years = [...new Set(months.map(x => x.year))];
  years.forEach(year => {
    const btn = document.createElement('button');
    btn.textContent = year;
    if (year === shownYear) btn.setAttribute('aria-current', 'true');
    btn.onclick = () => drawMonth(months.map(x => x.year).lastIndexOf(year));
    yearList.appendChild(btn);
  });

  // the months of this year
  monthList.innerHTML = '';
  months.forEach(({ year, month }, i) => {
    if (year !== shownYear) return;
    const btn = document.createElement('button');
    btn.textContent = MONTH_NAMES[month - 1];
    btn.setAttribute('aria-label', MONTH_FULL_NAMES[month - 1]);   // screen readers say "November"
    if (i === shown) btn.setAttribute('aria-current', 'true');
    btn.onclick = () => drawMonth(i);
    monthList.appendChild(btn);
  });
}

// Draw one month: the years, the months, and its days (01, 02, ...).
function drawMonth(i) {
  shown = i;
  const { year, month } = months[i];
  drawPickers();

  calendar.innerHTML = '';
  const daysInMonth = new Date(year, month, 0).getDate();

  for (let d = 1; d <= daysInMonth; d++) {
    const date = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const btn = document.createElement('button');
    btn.textContent = String(d).padStart(2, '0');   // 1 → "01", so the numbers line up
    btn.className = 'day';
    btn.dataset.date = date;        // so a day's button can be found by its date

    if (dates.includes(date)) {
      btn.classList.add('has-sketch');
      btn.onclick = () => show(date);
    }
    if (date === activeDate) btn.classList.add('active');
    calendar.appendChild(btn);
  }
}

// Where a day's files live: each month has its own folder ("2026-11-19" → "2026-11/2026-11-19")
function folderOf(date) {
  return `${date.slice(0, 7)}/${date}`;
}

// Play a day's sketch. If the day is in another month, turn the calendar to that month first.
function show(date) {
  activeDate = date;
  history.replaceState(null, '', `#${date}`);   // the address ends with #2026-11-19, so a day can be linked to
  if (observer) observer.disconnect();         // stop measuring the old page: while it unloads it measures 0 and the frame would collapse
  viewer.src = `${folderOf(date)}/index.html`;
  const i = monthOf(date);
  if (i !== shown) {
    drawMonth(i);
  } else {
    document.querySelectorAll('.day').forEach(b => b.classList.toggle('active', b.dataset.date === date));
  }
  showRefs(date);
  showNote(date);
  alignNote();
}

// Three columns only: the note starts on the same line as its day in the index,
// so "24" and "Face, Smile" sit side by side, like an entry in an archive.
// (With two columns or on a phone the index lies down, so the note starts at the top.)
const threeColumns = window.matchMedia('(min-width: 1256px)');   // the same width as in sketches.css

function alignNote() {
  if (!threeColumns.matches || !activeDate || calendar.children.length < 2) {
    side.style.marginTop = '';
    return;
  }
  // Work out the line from the day's number, so it also works while another month is on screen:
  // where the first day starts + (day - 1) × the height of one line.
  const day = Number(activeDate.slice(8, 10));                       // "2026-11-24" → 24
  const first = calendar.children[0].getBoundingClientRect();
  const lineHeight = calendar.children[1].getBoundingClientRect().top - first.top;
  const top = first.top - index.getBoundingClientRect().top + (day - 1) * lineHeight;
  side.style.marginTop = (top + 1) + 'px';    // + 1: a day has 1px of room above its number
}

threeColumns.addEventListener('change', alignNote);   // the window got wider or narrower than 1256px
// The iframe's height follows the content of the sketch page
// Only a canvas → stays square; a slider under the canvas → grows taller
let observer = null;
viewer.addEventListener('load', () => {
  if (observer) observer.disconnect();
  const doc = viewer.contentDocument;
  const body = doc.body;
  // A canvas is an inline element by default, which leaves a small gap below it; make it block to remove the gap
  const style = doc.createElement('style');
  style.textContent = 'canvas { display: block; }';
  doc.head.appendChild(style);
  // never lower than wide: the sketch is square, so the frame never collapses and jumps back
  const fit = () => {
    viewer.style.height = Math.max(body.scrollHeight, viewer.clientWidth) + 'px';
  };
  observer = new ResizeObserver(fit);   // measure again whenever the content height changes
  observer.observe(body);
  fit();
});

// Show this day's note under the calendar
// The note lives in <date>/note.html; if the file is missing, show nothing
let currentDate = null;
function showNote(date) {
  currentDate = date;
  note.innerHTML = '';
  fetch(`${folderOf(date)}/note.html`)
    .then(res => (res.ok ? res.text() : ''))
    .then(html => {
      if (date !== currentDate) return;    // if you click fast, don't show the previous day's note
      note.innerHTML = html;
    })
    .catch(() => {});
}

// Show this day's reference images under the calendar
// If there are several, click the image to see the next one
function showRefs(date) {
  big.innerHTML = '';
  const files = sketches[date];
  if (files.length === 0) return;

  let n = 0;
  const img = document.createElement('img');
  img.src = `${folderOf(date)}/references/${files[n]}`;
  big.appendChild(img);

  if (files.length > 1) {
    img.style.cursor = 'pointer';
    img.onclick = () => {
      n = (n + 1) % files.length;   // after the last one, go back to the first
      img.src = `${folderOf(date)}/references/${files[n]}`;
    };
  }
}

// When the page opens:
// if the address ends with a day that has a sketch (e.g. sketches/#2026-11-19), show that day;
// otherwise show the latest sketch, in its month.
// With no sketch at all, just show this month.
if (dates.length > 0) {
  const asked = location.hash.slice(1);         // "#2026-11-19" → "2026-11-19"
  show(dates.includes(asked) ? asked : dates[dates.length - 1]);
} else {
  drawMonth(months.length - 1);
}
// From now on, the note slides to its new line instead of jumping (css: #side.slide)
requestAnimationFrame(() => side.classList.add('slide'));

// A link to another day on this page (e.g. "2026-11-19 in Sketches" in a note) changes the address:
// show that day, even when it is in another month
window.addEventListener('hashchange', () => {
  const date = location.hash.slice(1);
  if (dates.includes(date) && date !== activeDate) show(date);
});