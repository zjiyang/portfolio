// colors.js
// The site's black and white, for the works.
// The colors are set in ONE place: --black and --white in css/base.css.
// This file reads them from there, so changing base.css changes the works too.
//
// BLACK, WHITE: color strings such as '#171717'.
// They work in p5 (p.background(WHITE), p.fill(BLACK))
// and in the canvas's own drawing (ctx.fillStyle = BLACK).

// cssColor
// Input: name = the name of a CSS variable, e.g. '--white'
// Returns: its value as a string, e.g. '#efefef'
// What it does: asks the page for the value the CSS gave that variable
function cssColor(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export const BLACK = cssColor('--black');
export const WHITE = cssColor('--white');
