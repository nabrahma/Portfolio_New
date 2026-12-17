import type { ImageMetadata } from 'astro';
import urja from '../assets/graphics/poster-urja.jpg';
import infotsav25 from '../assets/graphics/tee-infotsav25.png';
import infotsav24 from '../assets/graphics/tee-infotsav24.png';
import drifters from '../assets/graphics/cover-drifters.jpg';
import xangrema from '../assets/graphics/logo-xangrema.jpg';
import bordHari from '../assets/graphics/logo-bord-hari.jpg';
import mascot from '../assets/graphics/logo-mascot.jpg';
import lfr from '../assets/graphics/logo-lfr.jpg';
import inspire from '../assets/graphics/logo-inspire.png';
import xensei from '../assets/graphics/banner-xensei.jpg';
import nnzzyy from '../assets/graphics/banner-nnzzyy.jpg';
import presently from '../assets/work/presently/icon-512.png';
import forest from '../assets/work/focus-forest/icon-512.png';
import burrow from '../assets/work/burrow/burrow-256.png';
import margin from '../assets/work/margin/logo.png';
import lathe from '../assets/work/lathe/appicon.png';
import ruko from '../assets/work/ruko/logo.png';

// Graphic design, shown as prints on the table. To add one: drop the image in
// src/assets/graphics/, import it above, add a row. `span` = columns of 12 on desktop.
export interface Piece {
  slug: string;
  kind: 'Poster' | 'T-shirt' | 'Logo' | 'Channel art' | 'Album cover';
  title: string;
  for: string;
  image: ImageMetadata;
  alt: string;
  span: number;
  tilt: number; // resting rotation in degrees
  nudge?: number; // vertical offset in px, for a scattered look
}

export const pieces: Piece[] = [
  { slug: 'urja', kind: 'Poster', title: 'Urja’25', for: 'Sports fest, IIITM Gwalior', image: urja, span: 4, tilt: -3, alt: 'Urja’25 poster: a stadium seen through a dark tunnel, banners reading URJA’25, a trophy on a plinth, and “Unity in diversity, 10–12 January”.' },
  { slug: 'infotsav25', kind: 'T-shirt', title: 'Infotsav’25 tee', for: 'Tech fest T-shirt, IIITM Gwalior', image: infotsav25, span: 3, tilt: 2.5, nudge: 36, alt: 'Infotsav’25 T-shirt design: a red and blue collage of a skull in a VR headset, a crow, a robotic hand, an eye and a creature, around a figure in the centre, with the fest name in a display face.' },
  { slug: 'drifters', kind: 'Album cover', title: 'Monot', for: 'Drifters · Bitopan, Gyandeep', image: drifters, span: 3, tilt: -1.5, nudge: 8, alt: 'Album cover for Monot by Drifters: two chrome figures holding hands, half in a pink-clouded meadow and half in blue night, above the title in chrome Assamese letters.' },
  { slug: 'xangrema', kind: 'Logo', title: 'Xangrema FC', for: 'Football club', image: xangrema, span: 2, tilt: 4, nudge: 60, alt: 'Xangrema Football Club badge: a yellow and blue bee inside a white roundel on royal blue, with a long flat shadow.' },
  { slug: 'xensei', kind: 'Channel art', title: 'Xensei', for: 'YouTube channel', image: xensei, span: 6, tilt: 1.5, alt: 'YouTube banner for Xensei: the name in bold black and red italics on white, with red brush shapes and a red anime panel on the right.' },
  { slug: 'nnzzyy', kind: 'Channel art', title: 'NnzZYy', for: 'YouTube gaming channel', image: nnzzyy, span: 6, tilt: -1.5, nudge: 20, alt: 'YouTube banner for NnzZYy: an electric-blue character in sunglasses wrapped in lightning, with blue camo stripes and social handles.' },
  { slug: 'infotsav24', kind: 'T-shirt', title: 'Infotsav’24 tee', for: 'Tech fest T-shirt, IIITM Gwalior', image: infotsav24, span: 4, tilt: 3, alt: 'Infotsav’24 T-shirt design: a collage of old computers, a tape and a phone in black, white and red, over the line “Innovate, collaborate, compete, repeat”.' },
  { slug: 'bord-hari', kind: 'Logo', title: 'Bord Hari', for: 'Esports team', image: bordHari, span: 2, tilt: -4, nudge: 24, alt: 'Bord Hari Esports logo: a white shield of sharp interlocking letters with wings, on dark grey.' },
  { slug: 'mascot', kind: 'Logo', title: 'Mascot mark', for: 'Esports player', image: mascot, span: 2, tilt: 3, nudge: 64, alt: 'Mascot logo: a pink-haired figure in a black mask with glowing X eyes and a stitched grin, on dusky purple.' },
  { slug: 'lfr', kind: 'Logo', title: 'LFR', for: 'Esports team', image: lfr, span: 2, tilt: -2, nudge: 10, alt: 'LFR logo: the letters LFR with a crosshair, on a blue shield, on dark slate.' },
  { slug: 'inspire', kind: 'Logo', title: 'Inspire', for: 'Esports team', image: inspire, span: 2, tilt: 5, nudge: 48, alt: 'Inspire logo: a figure in a red-trimmed gas mask over the word INSPIRE in red and white, on black.' },
];

// app icons I drew for my own products, shown as keycaps
export const marks: { name: string; image: ImageMetadata; href?: string }[] = [
  { name: 'Presently', image: presently, href: '/work/presently' },
  { name: 'Margin', image: margin, href: '/work/margin' },
  { name: 'Burrow', image: burrow, href: '/work/burrow' },
  { name: 'Focus Forest', image: forest, href: '/work/focus-forest' },
  { name: 'Lathe', image: lathe },
  { name: 'Ruko', image: ruko },
];
