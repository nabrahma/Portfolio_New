// The résumé, as data. /resume renders it, and `npm run resume` prints it to a one-page PDF.
// Rules it follows (see reports/UX intern resume for Google.md, plus 2026 research on
// product, design-engineer and AI-native designer hiring):
//   one column, live text, standard headings, every link also written out as text,
//   Google's X-Y-Z bullets ("accomplished X, as measured by Y, by doing Z"),
//   the posting's own words where they're true, and only outcome numbers that can be defended.
//   Only what the portfolio itself shows: every line traces to a page on the site, so the
//   two never disagree.

export interface Entry {
  title: string;
  org?: string;
  meta?: string; // place, platform, or a one-line descriptor
  when: string;
  link?: { label: string; href: string };
  bullets: string[];
}

export const resume = {
  headline: 'Product Designer | UX/UI | Design Engineer',
  location: 'Gwalior, India',
  summary:
    'Product designer who researches, designs and builds. Shipped a student attendance app, a Windows disk cleaner and a focus-timer game, each solo from research to release, and led this portfolio’s redesign while directing AI coding agents. Also a graphic designer and a 3D artist.',

  education: [
    {
      title: 'Integrated B.Tech in Information Technology + MBA',
      org: 'ABV-Indian Institute of Information Technology and Management (ABV-IIITM), Gwalior',
      when: 'Expected 2028',
      bullets: [],
    },
  ] as Entry[],

  experience: [
    {
      title: 'Product Design Intern',
      org: 'Hygge Energy',
      when: '2025 – 2026',
      bullets: [],
    },
    {
      title: 'Graphic Designer',
      org: 'College festivals, bands, esports teams and creators',
      when: '2021 – 2025',
      bullets: [
        'Designed the official T-shirts for Infotsav’24 and Infotsav’25 and the Urja’25 poster for ABV-IIITM’s tech and sports festivals.',
        'Designed logos for esports teams (Boro Hari, LFR, Inspire), the album cover for Drifters’ “Monot”, and YouTube channel art for Xensei and NnzZYy.',
      ],
    },
  ] as Entry[],

  projects: [
    {
      title: 'Presently',
      meta: 'Attendance app, mobile web | Solo: research, design, build',
      when: '2026',
      link: { label: 'case study', href: '/work/presently' },
      bullets: [
        'Shipped an app that opens on the answer students need, “can I skip today?”, with 0 taps: it judges each subject against the 75% exam rule, forecasts to the end of term, and works offline.',
        'Took it through five design rounds, dropping each for a stated reason, rather than pooling subjects into one misleading average.',
      ],
    },
    {
      title: 'Margin',
      meta: 'Lecture player, Android | Solo: research, UX, UI, prototype',
      when: '2026',
      link: { label: 'case study', href: '/work/margin' },
      bullets: [
        'Cut walkthrough failures from 9 of 13 steps to 0 by redesigning an offline-first lecture player where every note is pinned to its second.',
        'Grounded the design in public app reviews and student forum posts, testing my assumptions against them before drawing a screen.',
      ],
    },
    {
      title: 'Burrow',
      meta: 'Disk cleaner, Windows | Solo: UX writing, design, build',
      when: '2026',
      link: { label: 'case study', href: '/work/burrow' },
      bullets: [
        'Shipped a cleaner that explains every item before deletion, with nothing ticked for you, Cancel as the default, undo for every run, and folders like Documents refused outright.',
      ],
    },
    {
      title: 'Focus Forest',
      meta: 'Focus timer game, web | Solo: product spec, design, pixel art, build',
      when: '2026',
      link: { label: 'case study', href: '/work/focus-forest' },
      bullets: [
        'Wrote the product rules before any screen (no account to start, growth only for focused time, rest days that protect a streak), then drew the pixel art and shipped it.',
      ],
    },
    {
      title: 'ThriftUp',
      meta: 'Second-hand fashion store, website | Solo: research, IA, UI, design system',
      when: '2024',
      link: { label: 'case study', href: '/work/thriftup' },
      bullets: [
        'Won 1st prize in the Winter UI/UX Project Competition 2024 with personas, information architecture, wireframes and a design system, including a 4-step way to sell clothes back.',
      ],
    },
    {
      title: 'This portfolio',
      meta: 'Website and design system | Design lead, AI coding agents building',
      when: '2026',
      link: { label: 'case study', href: '/work/this-site' },
      bullets: [
        'Ran five design rounds around what a hiring team scans for, setting the brief and making every cut while directing AI coding agents (Claude Code) to build and review each round.',
      ],
    },
  ] as Entry[],

  skills: [
    { k: 'Product and UX', v: 'Product specs, user research (interviews, review analysis, usability walkthroughs), information architecture, wireframing, prototyping, UX writing' },
    { k: 'UI and visual', v: 'Interaction and motion design, design systems, visual design, graphic design, logos, pixel art, 3D environments and lighting' },
    { k: 'Building', v: 'Designs and ships own web and Windows apps; directs AI coding agents to build and review' },
    { k: 'Tools', v: 'Figma, Adobe Photoshop, Adobe Illustrator, Blender; Claude Code and agent skills' },
  ],

  // the one award (1st prize, ThriftUp) sits in its project line, so no separate section
  achievements: [] as string[],
};
