import type { ImageMetadata } from 'astro';
import presentlyToday from '../assets/work/presently/phone-today.png';
import presentlySubjects from '../assets/work/presently/phone-subjects.png';
import marginWatch from '../assets/work/margin/watch.png';
import marginLibrary from '../assets/work/margin/library.png';
import burrowShot from '../assets/work/burrow/screenshot.png';
import burrowLogo from '../assets/work/burrow/burrow-logo.png';
import forestDesk from '../assets/work/focus-forest/d-01-focus.png';
import forestPhone from '../assets/work/focus-forest/m-01-focus.png';
import thriftMock from '../assets/work/thriftup/07-final-mockup.webp';
import thriftCover from '../assets/work/thriftup/card-thumbnail.webp';
import devLanding from '../assets/work/portfolio-dev/d-01-landing.png';
import gameBooks from '../assets/work/portfolio-game/crop-books.png';
import siteHome from '../assets/work/this-site/home.png';
import rukoCover from '../assets/work/ruko/1-money-out.png';
import berthCover from '../assets/work/berth/screen-2-now-station.png';
import whatIfCover from '../assets/work/what-if/stack-shot-1600x1200.png';
import latheCover from '../assets/work/lathe/01-home.png';

/** The five "lines" a project can run on, like transit bullets. */
export type Line = 'r' | 'i' | 'p' | 'g' | 'c';
export const lineNames: Record<Line, string> = {
  r: 'UX research',
  i: 'UI design',
  p: 'Product thinking',
  g: 'Graphic + visual',
  c: 'Built in code',
};

export interface Shot { src: ImageMetadata; kind: 'phone' | 'wide' | 'tile'; framed?: boolean; alt: string }

export interface Project {
  slug: string;
  title: string;
  oneLiner: string; // one sentence a recruiter reads in two seconds
  kind: string; // platform + type
  role: string;
  year: string;
  runtime?: number; // minutes to read the case study (shown on its ticket)
  lines: Line[];
  tint: string; // the card colour
  ink: 'dark' | 'light'; // text colour on the tint
  spot: string; // a second brand colour, used sparingly on its page
  cover: ImageMetadata; // og image + next-project card
  coverKind: 'phone' | 'wide';
  shots: Shot[]; // what the home card shows (first = main)
  problem: string;
  approach: string;
  outcome: string;
  proof: { n: string; l: string }[];
  live?: string;
  repo?: string;
  figma?: string;
  shipped?: boolean; // designed AND built
  hidden?: boolean; // page stays reachable by URL, left out of every list
  note?: string; // honest caveat shown on its page
}

// Order = reading order on the home page.
export const projects: Project[] = [
  {
    slug: 'presently',
    title: 'Presently',
    oneLiner: 'An attendance app that answers the question students actually ask: “can I skip today?”',
    kind: 'Mobile web app',
    role: 'Solo: research, design, build',
    year: '2026',
    runtime: 4,
    lines: ['r', 'i', 'p', 'c'],
    tint: '#C6F135',
    ink: 'dark',
    spot: '#FF7A9C',
    cover: presentlyToday,
    coverKind: 'phone',
    shots: [
      { src: presentlyToday, kind: 'phone', framed: true, alt: 'Presently’s Today screen: “Can I skip today?” answered on an LED panel, “Yes, you can skip it.”' },
      { src: presentlySubjects, kind: 'phone', framed: true, alt: 'Presently’s Subjects screen: each subject is a card with its own attendance percentage and how many classes can still be skipped.' },
    ],
    problem: 'Indian colleges bar students from exams below 75% attendance in each subject. Students do that maths in their heads, the night before, for every class.',
    approach: 'Five design rounds, each dropped for a stated reason. Every subject is judged on its own and forecast to the end of term, never pooled into one average.',
    outcome: 'A live app that opens on the answer, shows what each skip costs, and keeps working without signal.',
    proof: [{ n: '0 taps', l: 'to the answer: the app opens on it' }, { n: 'Offline', l: 'it keeps working without signal' }],
    shipped: true,
    live: 'https://presently-beta.vercel.app',
    repo: 'https://github.com/nabrahma/Presently',
  },
  {
    slug: 'margin',
    title: 'Margin',
    oneLiner: 'A lecture player for students who learn from two-hour recordings: every note pinned to its second.',
    kind: 'Android app · UX research',
    role: 'Solo: research, UX, UI, prototype',
    year: '2026',
    runtime: 4,
    lines: ['r', 'i', 'p'],
    tint: '#2F4A22',
    ink: 'light',
    spot: '#F2C94C',
    cover: marginWatch,
    coverKind: 'phone',
    shots: [
      { src: marginWatch, kind: 'phone', alt: 'Margin’s lecture screen: the video on top, pins on the lecture’s own timeline, and notes listed with their timestamps.' },
      { src: marginLibrary, kind: 'phone', alt: 'Margin’s library: “Continue where you understood” at the top, then downloaded lectures with their pin counts.' },
    ],
    problem: 'Students who learn from two-hour recorded lectures don’t lose their focus. They lose their place, their notes and their downloads.',
    approach: 'Read 10,657 public reviews and posts, sorted 935 of them by study moment, and tested 7 assumptions before drawing a screen.',
    outcome: 'An offline-first player where every note knows its second. Walkthrough failures went from 9 of 13 steps to 0 of 13.',
    proof: [{ n: '9 → 0', l: 'steps that failed the walkthrough, first round to second' }, { n: 'Offline', l: 'first, because lectures get watched without Wi-Fi' }],
    figma: 'https://www.figma.com/proto/KXXIhmsZL5ACv0Kg7lRzSS/Margin-%E2%80%94-Prototype?node-id=0-1&t=aCqtYL8RhkVNIJbg-1',
  },
  {
    slug: 'burrow',
    title: 'Burrow',
    oneLiner: 'A disk cleaner for Windows that explains every item before you delete it, and can undo every run.',
    kind: 'Windows app',
    role: 'Solo: UX writing, design, build',
    year: '2026',
    runtime: 5,
    lines: ['i', 'p', 'g', 'c'],
    tint: '#3349FF',
    ink: 'light',
    spot: '#FF4FD8',
    cover: burrowShot,
    coverKind: 'wide',
    shots: [
      { src: burrowShot, kind: 'wide', alt: 'Burrow’s main window: a blue header with the space it can free, and a list where every row says what the item is and what deleting it costs.' },
      { src: burrowLogo, kind: 'tile', alt: 'Burrow’s logo: a dotted creature peeking out of a burrow.' },
    ],
    problem: 'Disk cleaners show one big number and one big button. People either trust it blindly or look up every folder path themselves.',
    approach: 'Wrote every row to say what it is, what deleting it costs and exactly what it empties. Made safety the design: nothing ticked for you, and Cancel is always the default.',
    outcome: 'Shipped for Windows. Every run can be undone, and places like Documents are refused outright.',
    proof: [{ n: 'Undo', l: 'on every clean-up' }, { n: 'Nothing', l: 'ticked for you: you choose what goes' }],
    shipped: true,
    live: 'https://github.com/nabrahma/Burrow/releases/latest',
    repo: 'https://github.com/nabrahma/Burrow',
  },
  {
    slug: 'focus-forest',
    title: 'Focus Forest',
    oneLiner: 'A focus timer that grows a pixel-art island. Every day you show up plants a tree.',
    kind: 'Web app · Game design',
    role: 'Solo: product spec, design, pixel art, build',
    year: '2026',
    runtime: 4,
    lines: ['p', 'i', 'g', 'c'],
    tint: '#84EE3E',
    ink: 'dark',
    spot: '#2244F2',
    cover: forestDesk,
    coverKind: 'wide',
    shots: [
      { src: forestDesk, kind: 'wide', alt: 'Focus Forest on desktop: a pixel-art island with a cottage beside a spiral-notebook timer set to 25 minutes.' },
      { src: forestPhone, kind: 'phone', alt: 'Focus Forest on a phone: the island on top, the notebook timer and a “Plant your first seed” button below.' },
    ],
    problem: 'Students who study alone have nothing that shows their effort adding up. Timers count minutes, then forget them.',
    approach: 'Wrote the product rules before any screen: no account to start, growth only for focused time, and rest days that protect a streak.',
    outcome: 'A live app where your island records every day you showed up, and a missed day grows moss instead of a dead tree.',
    proof: [{ n: '5 min', l: 'first session, so the first win comes before any sign-up' }, { n: 'No account', l: 'needed to start' }],
    shipped: true,
    live: 'https://focus-forest-omega.vercel.app',
    repo: 'https://github.com/nabrahma/Focus-Forest',
    note: 'No usage data yet, so this page makes no claims about results.',
  },
  {
    slug: 'thriftup',
    title: 'ThriftUp',
    oneLiner: 'Making second-hand fashion feel first-rate, with a buy-back programme called ModaCash.',
    kind: 'E-commerce website',
    role: 'Solo: research, IA, UI, design system',
    year: '2024',
    runtime: 3,
    lines: ['r', 'i', 'g'],
    tint: '#ECE6DA',
    ink: 'dark',
    spot: '#212126',
    cover: thriftCover,
    coverKind: 'wide',
    shots: [
      { src: thriftCover, kind: 'wide', alt: 'ThriftUp’s home page: “Thrift your way to amazing finds” over a row of models in second-hand outfits.' },
      { src: thriftMock, kind: 'wide', alt: 'ThriftUp on a laptop and a phone.' },
    ],
    problem: 'Buying second-hand clothes online feels risky: you can’t check the condition, the fit or whether it’s real.',
    approach: 'Personas, sketches, information architecture, wireframes and a design system, solo and end to end.',
    outcome: 'A store where every trust worry gets an answer on screen, plus a four-step way to sell clothes back. Won 1st prize.',
    proof: [{ n: '1st prize', l: 'Winter UI/UX Project Competition 2024' }, { n: '4 steps', l: 'to sell clothes back' }],
  },
  {
    slug: 'portfolios',
    title: 'Portfolios',
    oneLiner: 'Two earlier portfolios for two audiences: a calm developer site, and a 3D desk you scroll into.',
    kind: 'Websites',
    role: 'Solo: design, 3D, build',
    year: '2026',
    runtime: 2,
    lines: ['i', 'g', 'c'],
    tint: '#E2531D',
    ink: 'dark',
    spot: '#141210',
    cover: devLanding,
    coverKind: 'wide',
    shots: [
      { src: devLanding, kind: 'wide', alt: 'The developer portfolio: a dark page with a short intro and project cards fanned like a hand of cards.' },
      { src: gameBooks, kind: 'tile', alt: 'From the game portfolio: books on a shelf whose spines are project names.' },
    ],
    problem: 'Engineering recruiters and game studios look for different proof. One generic site served neither well.',
    approach: 'Designed each site around what its audience scans for: a quiet developer site with a jump-anywhere menu, and a playful 3D desk that opens into a working desktop.',
    outcome: 'Both are live. They also taught me what this portfolio does differently: lead with the work, not the effect.',
    proof: [{ n: '2 sites', l: 'for two audiences' }, { n: 'Ctrl K', l: 'jumps anywhere on the developer site' }],
    shipped: true,
    live: 'https://nabaskarbrahma.vercel.app/',
    repo: 'https://github.com/nabrahma/Portfolio_Dev',
  },
  {
    slug: 'this-site',
    title: 'This portfolio',
    oneLiner: 'Redesigning my own portfolio around what a UX hiring team needs to see in the first six seconds.',
    kind: 'Website · Design system',
    role: 'Design lead, with AI agents building',
    year: '2026',
    runtime: 4,
    lines: ['r', 'i', 'g', 'c'],
    tint: '#FFD23F',
    ink: 'dark',
    spot: '#FF5A36',
    cover: siteHome,
    coverKind: 'wide',
    shots: [{ src: siteHome, kind: 'wide', alt: 'The home page of this portfolio: a dark page with a big headline and project cards fanned below it.' }],
    problem: 'My old portfolio was a 3D desktop with a boot screen. It proved I could build, but it hid the design thinking, and it wasn’t getting me interviews.',
    approach: 'Wrote down what a hiring team scans for, then designed four rounds. I set the brief and made every cut; AI coding agents built and reviewed each round.',
    outcome: 'A portfolio told as one night at the cinema: the work on the first screen, and a ticket for every case study.',
    proof: [{ n: '5 rounds', l: 'each reviewed and cut back' }, { n: 'No loader', l: 'the work is on the first screen' }],
    shipped: true,
  },

  // Kept reachable by URL, out of every list.
  {
    slug: 'ruko',
    title: 'Ruko',
    oneLiner: 'A warning people believe, at the second it matters. Scam safety for parents aged 45+.',
    kind: 'Trust & safety · Accessibility',
    role: 'Solo: research, UX, UI',
    year: '2026',
    lines: ['r', 'i', 'p'],
    tint: '#E0EFEC',
    ink: 'dark',
    spot: '#0E5E58',
    cover: rukoCover,
    coverKind: 'phone',
    shots: [{ src: rukoCover, kind: 'phone', alt: 'Ruko’s full-screen warning before a payment.' }],
    problem: 'Scammers rush parents into paying, and generic fraud warnings get tapped away like every other pop-up.',
    approach: '6 interviews with relatives aged 48 to 68 about scams they faced, plus a comparison test of three warning messages.',
    outcome: 'A full-screen stop that names the money and puts family one tap away. 6 of 6 named the warning that says where money goes.',
    proof: [{ n: '6 of 6', l: 'named the warning that says where money goes' }, { n: '0 of 6', l: 'chose the generic fraud warning' }, { n: '5 of 6', l: 'named the warning that offers a person' }],
    figma: 'https://www.figma.com/proto/EYXopPlVVx481tO6oSbNkf/Ruko-%E2%80%94-Prototype?node-id=0-1&t=yVqXq0JyNGNksHK0-1',
    hidden: true,
  },
  {
    slug: 'lathe',
    title: 'Lathe',
    oneLiner: 'Convert, compress and read files on your own machine. Offline, free, no upload, no account.',
    kind: 'Desktop app',
    role: 'Solo: design, build',
    year: '2026',
    lines: ['i', 'p', 'c'],
    tint: '#FFE500',
    ink: 'dark',
    spot: '#FFE500',
    cover: latheCover,
    coverKind: 'wide',
    shots: [{ src: latheCover, kind: 'wide', alt: 'Lathe’s home screen: file tasks as cards.' }],
    problem: 'Online converters make you upload documents with your name, address or ID number to a stranger’s server.',
    approach: 'Designed a desktop app with 27 tasks as cards instead of a format matrix, and at most three options per task.',
    outcome: 'Shipped v1.0 for Windows, macOS and Linux: it works with the network unplugged.',
    proof: [{ n: '27', l: 'tasks as cards, not a format matrix' }, { n: '3', l: 'options per task at most' }, { n: '0', l: 'uploads' }],
    shipped: true,
    repo: 'https://github.com/nabrahma/Lathe',
    live: 'https://github.com/nabrahma/Lathe/releases/latest',
    hidden: true,
  },
  {
    slug: 'what-if',
    title: 'What if…?',
    oneLiner: 'Three tiny prototypes, one gesture each, tuned until they feel physical.',
    kind: 'Motion · Interaction design',
    role: 'Solo',
    year: '2026',
    lines: ['i'],
    tint: '#ECEBE7',
    ink: 'dark',
    spot: '#FF5A36',
    cover: whatIfCover,
    coverKind: 'wide',
    shots: [{ src: whatIfCover, kind: 'wide', alt: 'The Stack prototype.' }],
    problem: 'Everyday apps feel flat: wallets list cards, mood trackers ask for words, water trackers only count.',
    approach: 'Three concepts, one gesture each, built as native Figma transitions on tuned springs.',
    outcome: 'Three playable prototypes: a card stack, a mood check-in and a water tank.',
    proof: [{ n: '3', l: 'one-gesture prototypes' }, { n: '46', l: 'reactions in Stack' }, { n: '140 ms', l: 'squash on the card flip' }],
    hidden: true,
  },
  {
    slug: 'berth',
    title: 'Berth',
    oneLiner: 'The one answer a train traveller needs right now: where to stand, and when to wake.',
    kind: 'Research synthesis · Mobile',
    role: 'Solo',
    year: '2026',
    lines: ['r', 'i'],
    tint: '#DDE5F5',
    ink: 'dark',
    spot: '#1E3A8A',
    cover: berthCover,
    coverKind: 'phone',
    shots: [{ src: berthCover, kind: 'phone', alt: 'Berth’s station screen.' }],
    problem: 'At a busy station at night, travellers don’t know where their coach stops, and alarms follow the timetable, not the train.',
    approach: 'A mixed-methods study plan (survey, interviews, station observation, diary) that I framed and analysed.',
    outcome: 'One answer with its source and age, on the lock screen, a widget and an alarm that tracks the train.',
    proof: [{ n: '70 of 116', l: 'check status 6+ times a trip' }, { n: '85', l: '“where does my coach stop?” asks in 2 hours' }, { n: '3 of 4', l: 'trains stopped off their marker' }],
    figma: 'https://www.figma.com/proto/AIEybK57ffpi1KFmHkZ1oM/Berth-%E2%80%94-Prototype?node-id=0-1&t=5Pokmrs3kSUXejRP-1',
    note: 'Simulated study data: I planned the study and did the analysis; the responses were simulated.',
    hidden: true,
  },
];

// Everything shown in lists (hidden pages stay reachable by URL)
export const listed = projects.filter((p) => !p.hidden);
export const bySlug = (slug: string) => projects.find((p) => p.slug === slug)!;
export const numberOf = (slug: string) => String(listed.findIndex((p) => p.slug === slug) + 1).padStart(2, '0');
export const nextOf = (slug: string) => {
  const i = listed.findIndex((p) => p.slug === slug);
  return listed[(i + 1) % listed.length];
};
