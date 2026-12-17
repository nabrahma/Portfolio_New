# One night at the cinema: design system for this portfolio

**Brief.** A UX hiring team in a hurry must see real work on the first screen, understand what I did on it, and find a short case study for each project. Visual first, little reading. Lively, but every effect earns its place.

**Story.** The home page runs like a film, each section a reel with a small label: the ident (the nb mark builds itself) and the title card “Design, now showing”, whose one button “Get your ticket” lands on ticket No. 01 → Reel 1 Now showing (one holographic Y2K ticket per case study; clicking tears the stub and the project's colour opens out of the stamp into the case study) → Intermission → Reel 2 B-sides (graphic design as a 3D ring of bevelled cards; T-shirt designs on a shirt) → Reel 3 After hours (3D renders scattered at depths) → Reel 4 Behind the scenes (about) → the footer (contact pond, a pile of shapes, links). One footer, on every page.

**Signature.** Big serif display type that plays (letters rise in, turn italic under the cursor), holographic tickets, and flat graphic shapes (striped circles, checker bands, bursts) in pink, yellow, cyan, orange and lime. Minimal copy: the pictures carry the story; tickets keep the platform, role and reading time a recruiter needs. Brand: the nb mark, warm near-black and the orange accent from nabaskarbrahma.vercel.app.

## Tokens (src/styles/global.css)
- Ground `#111110` (the brand ground), raised `#1a1a18`, `#232322`. Fine grain overlay at 6 %.
- Text `#e9e8e4`, dim `#b3b0a8` (8.7:1), faint `#8d8a84` (5.5:1, the lowest allowed for text).
- Accent for focus, selection and the chosen thing: brand orange `#ff7a45`. Shape palette: pink `#ff7eb6`, yellow `#ffe14d`, cyan `#5bcfe3`, orange `#ff7a45`, lime `#b8f35a`.
- Surfaces get a light bevel, never heavy: `--bevel` (dark cards), `--bevel-light` (tinted cards, prints, tickets), `--well` (an image sunk into a card).
- Line bullets (bullets only, never body text): R UX research pink, I UI yellow, P product cyan, G graphic orange, C code lime.
- Each project has its own card tint and `ink` (dark or light text) in `src/data/projects.ts`.
- Radii: 28 px (cards, panels), 16 px (inner cards), 10 px (small), pills.

## Type
- Display: Instrument Serif (regular + italic), often uppercase, line-height 0.84 to 1.05. Ticket faces: Geist 850 uppercase.
- Body: Geist 17 to 18 px, line-height 1.6, measure about 68ch. Labels: Geist Mono, 11.5 to 12.5 px uppercase, short labels only.

## Layout
- Content max 1320 px. Sections 96 to 200 px apart. Big left-aligned titles; never hero plus three identical cards.
- Home: see Story. Huge negative space between reels (statements get 20 vh of air above and below).
- Case study (src/layouts/CaseStudy.astro): title, one-line claim, links, meta, big cover on the project tint, At a glance (Problem / What I did / Outcome + 3 numbers), then about 5 numbered sections. Body ≤ 850 words, a picture in every section, decisions as `<Decision>` blocks, no tech jargon (code is one short "Built it too" note at most).

## Motion (src/scripts/motion.ts, home.ts)
- Lenis smooth scroll drives GSAP ScrollTrigger. Everything is off with `prefers-reduced-motion`.
- One moment per reel: the ident builds, hero letters rise and the depth field drifts with the pointer, then the first scroll pins it and pushes the camera in (one shared zoom from the centre, so cards never cross; the title splits) while the reel slides up over it; statement words light up as you read; tickets slide in and their foil follows the pointer; the B-sides ring tilts down, pins and turns (and can be grabbed and thrown, with inertia); 3D prints drift in two lanes, one speed per lane, so they never overlap; renders carry no names; the footer's shapes tumble in.
- Page transitions (src/scripts/transition.ts): one curtain. A ticket (or the next-project card) opens it from its stamp in the project's tint with the title as a title card; any other internal link wipes it up with the nb mark. The next page starts covered before first paint and lifts it while its header rises.
- Hidden play (src/scripts/drag.ts): anything with `data-drag` can be picked up and thrown on mouse and trackpad. Nothing says so. Touch scrolling is never trapped.
- UI transitions 150 to 450 ms, ease-out `cubic-bezier(0.23, 1, 0.32, 1)`; no bounce, no looping attention motion on buttons.

## Writing
Plain, specific, short. Name the user, the job and the number. Only claims the project files support; say plainly when something wasn't measured.

## Round 6 notes
- Infotsav tees are the original transparent PNGs printed on a black tee (`src/assets/graphics/tee-*.png`).
- Titles never trap things: pressing a letter that covers a draggable picks up what's under it (`[data-drag-through]`). Drag bounds are set on press, not at load.
- An open picture (home lightbox, 3D viewer) holds the page still: Lenis stops and `html:has(dialog[open])` hides overflow.
- /3d is pictures only: a title, the grid, a viewer with arrows and a count.
