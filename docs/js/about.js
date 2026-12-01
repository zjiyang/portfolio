// about.js
// A small touch on the About page: the text lines up under the word "About" in the nav,
// so the nav and the page under it read as one piece.


// =====================================================
// lineUpUnderAbout
// Input: nothing (reads where the "About" link is in the nav)
// Returns: nothing
// What it does: measures how far "About" in the nav is from the left edge of the page,
//   and gives that number to the CSS as --about-x. about.css moves the text right by that much
//   (only on wide screens; on narrow ones the text keeps the full width).
// =====================================================
function lineUpUnderAbout() {
  const link = document.querySelector('.site-nav a[aria-current]');
  const main = document.querySelector('.about');
  // the main box's left edge doesn't move when its padding changes, so this is safe to repeat
  const x = link.getBoundingClientRect().left - main.getBoundingClientRect().left;
  document.documentElement.style.setProperty('--about-x', `${x}px`);
}

lineUpUnderAbout();
document.fonts.ready.then(lineUpUnderAbout);   // the nav's width can change once the font is ready
window.addEventListener('resize', lineUpUnderAbout);
