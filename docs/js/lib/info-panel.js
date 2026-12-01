// info-panel.js
// "More info": a text that comes up from the bottom of the screen, shared by the Works and Films pages.
// It is one list (labels on the left, values on the right, see css/info.css),
// opened by "More info" and closed by "Close (×)", by Esc, or by a click on the invisible layer.
//
// Each page makes its own HTML (the buttons, the text, the invisible layer) and passes it in.
// What happens around it is up to the page, through the class "info-open" on <body>:
// Works moves its whole scene up; Films leaves the film where it is.


// =====================================================
// createInfoPanel
// Input: an object with
//   moreButton   the "More info" button
//   closeButton  the "Close (×)" button, inside the text
//   panel        the text that comes up
//   list         the <dl> inside it, where the rows go
//   shield       (optional) the invisible layer: while open, it catches every click and closes the text
//   inertWhenOpen  (optional) things that can't be clicked or reached with Tab while the text is open
//   onChange     (optional) called with true / false after the text opens or closes
// Returns: an object with
//   setOpen(true / false)  opens or closes the text
//   isOpen()               true while it is open
//   setAvailable(yes)      shows or hides "More info" (closing the text when hidden)
//   clear()                empties the list
//   addRow(label, value)   adds one row; returns its <dd>, so more can be added to it
//   place()                measures the text again (call it after the text changes)
// What it does: wires the buttons, Esc, the invisible layer, and keeps --info-h
//   (the height of the text) up to date for the CSS
// =====================================================
export function createInfoPanel({ moreButton, closeButton, panel, list, shield, inertWhenOpen = [], onChange }) {
  let open = false;

  // tells the CSS how tall the text is (--info-h), e.g. so Works can move its scene up by that much
  function place() {
    document.body.style.setProperty('--info-h', `${panel.offsetHeight}px`);
  }

  function setOpen(value) {
    open = value;
    place();
    document.body.classList.toggle('info-open', open);
    panel.inert = !open;                           // closed: its links can't be reached with Tab
    inertWhenOpen.forEach((element) => {
      element.inert = open;
    });
    moreButton.setAttribute('aria-expanded', String(open));
    // keyboard users land on the button that is now on screen
    if (document.activeElement === (open ? moreButton : closeButton)) {
      (open ? closeButton : moreButton).focus({ preventScroll: true });
    }
    if (onChange) onChange(open);
  }

  function setAvailable(yes) {
    moreButton.hidden = !yes;
    if (!yes) setOpen(false);
  }

  function clear() {
    list.textContent = '';
  }

  function addRow(label, value) {
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    if (value !== undefined) dd.append(value);
    list.append(dt, dd);
    return dd;
  }

  moreButton.addEventListener('click', () => setOpen(true));
  closeButton.addEventListener('click', () => setOpen(false));
  if (shield) shield.addEventListener('click', () => setOpen(false));   // a click anywhere else closes it

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && open) setOpen(false);
  });

  window.addEventListener('resize', place);       // a new window size can change the text's height

  // Clicks and drags on the text, More info and the invisible layer should not reach what is under them
  // (p5 listens to the mouse on the whole window, e.g. for dragging Ticker around).
  [panel, moreButton, shield].filter(Boolean).forEach((element) => {
    ['mousedown', 'touchstart', 'pointerdown'].forEach((type) => {
      element.addEventListener(type, (event) => event.stopPropagation());
    });
  });

  return { setOpen, isOpen: () => open, setAvailable, clear, addRow, place };
}
