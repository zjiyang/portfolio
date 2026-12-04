# Portfolio

Visual work made with code, and some of my earlier films.

**Live site:** https://zjiyang.github.io/portfolio/

## About

I'm back in school as a Computer Science student at the University of British Columbia in Vancouver, with a background in film production and television journalism. This is where I make visual work with code, and share my earlier work.

## Statement

Every few days I start a new sketch. I write it, run it, change a number, and watch what happens on screen. These sketches began as recreations and practice, with no fixed theme.

For me, making visual work is how writing code stays joyful. I want to hold on to that, and this site helps me keep going. I care about what an image tells people, and how a small change makes them feel, from film to interactive programming design. That is where I feel a line of code comes alive.

What I want to see is often very subtle. To get there, I need to truly understand what each line of code does, so I can change the small details that matter to me.

## The site

- **Works** is the home page. Each work fills the whole screen and invites visitors to drag it, type into it, or click it. Right now there are two, Ticker and Faces.
- **Sketches** is where I practise, collected on a calendar. Each sketch stays as it was that day.
- **Films** holds some of my earlier film work, played from Vimeo.
- **About** is a short introduction to me and to the site.

A work may grow out of a few days of sketches. Under More info, you can trace how it was made, from the first sketch to the finished work.

## How it is built

- **No build step.** Plain HTML, CSS and JavaScript, with p5.js for the visual work (WebGL for 3D).
- **Works run on one stage.** The Works page keeps one work on screen at a time, in p5 instance mode. Switching works removes the old one completely, with its own styles and controls.
- **Sketches run in iframes.** One sketch can't break another or the rest of the page.
- **One list drives the calendar.** `calendar.js` lists which days have a sketch, so adding a day means adding one line.
- **Shared parts live in `js/lib/`.** The More info panel, the site colours and the motion functions are written once and used on every page.
- **Every change goes through a pull request.** Each change is made on its own branch and merged into `main`. GitHub Pages publishes the site from the `docs/` folder.
- **Built with AI as a coding partner.** The daily sketches are written by hand. For the site itself, I worked with AI on the structure and the harder parts of the code, and learned a lot from it.

## Project structure

```
docs/
├── index.html          Works (home page)
├── works/              one folder per work: sketch.js, about.html, optional style.css
├── sketches/           one folder per day: sketch.js, note.html, optional reference images
├── films/              Films page
├── about/              About page
├── css/                shared and page styles
└── js/
    ├── works.js        the Works stage and its list of works
    ├── calendar.js     the list of sketches and the calendar
    ├── films.js        the Films page and its list of films
    └── lib/            shared parts: More info panel, colours, motion
```

## What's next

- Grow more sketches into works
- Write the About text for each film

## Author

Jiyang Zhang · [github.com/zjiyang](https://github.com/zjiyang)
