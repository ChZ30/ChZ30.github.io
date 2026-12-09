// Everything you see on the site comes from this file.
// To change the text, links or projects, edit here and push; no other file needs to change.

export interface Link {
  label: string;
  href: string;
}

export interface Shot {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface Project {
  title: string;
  kind: string; // a short label shown above the title
  summary: string;
  highlights: string[];
  tags: string[];
  links: Link[];
  shots?: Shot[]; // screenshots (only the featured project has them for now)
  note?: string; // small print under the buttons
  featured?: boolean;
}

export interface SkillGroup {
  name: string;
  items: string[];
}

export const profile = {
  name: 'Chester Andre Peregrino',
  email: 'chesterperegrino@gmail.com',
  github: 'https://github.com/ChZ30',
  resume: './Chester_Peregrino_Resume.pdf',
};

export const projects: Project[] = [
  {
    title: 'SwiftPOS',
    kind: 'Point-of-sale and inventory system',
    summary:
      'A basic Swift inventory app that I grew into a full point-of-sale system for a small shop: register, receipts, reports, staff accounts and an end-of-day cash count.',
    highlights: [
      'Row locks in MySQL transactions stop two cashiers from selling the last item; voiding an order puts stock back.',
      'A stock history ledger records every sale, void, restock and removal with who did it and when.',
      '40+ automated tests, including database tests for race conditions, run on every push by GitHub Actions.',
      'Hardened from my first version: parameterized SQL, bcrypt passwords, money stored as whole centavos, prices calculated on the server.',
    ],
    tags: ['Swift', 'Vapor', 'Leaf', 'MySQL', 'Docker', 'GitHub Actions'],
    links: [
      { label: 'Live demo', href: 'https://swiftpos-y3mx.onrender.com/' },
      { label: 'Source code', href: 'https://github.com/ChZ30/SwiftPOS' },
    ],
    note: 'The demo runs on a free host, so the first load can take about a minute to wake up.',
    shots: [
      { src: './images/swiftpos-register.jpg', alt: 'The SwiftPOS register: product grid on the left and the current sale on the right', width: 1200, height: 542 },
      { src: './images/swiftpos-dashboard.jpg', alt: 'The SwiftPOS dashboard with sales, best sellers and low-stock items', width: 1200, height: 543 },
    ],
    featured: true,
  },
  {
    title: 'The Twelve Olympians',
    kind: 'Single-page website',
    summary:
      'A responsive site about the twelve Greek gods, built without a framework and rendered from a single JavaScript data array.',
    highlights: [
      'The page accent colour changes to match the god in view (IntersectionObserver and CSS custom properties).',
      'Quick-jump index, scroll-reveal portraits, parallax banner, music toggle and reduced-motion support.',
    ],
    tags: ['HTML', 'CSS', 'JavaScript'],
    links: [
      { label: 'Live site', href: 'https://chz30.github.io/Greek-Website/' },
      { label: 'Source code', href: 'https://github.com/ChZ30/Greek-Website' },
    ],
  },
  {
    title: 'Ascend and Zenith Real Estate',
    kind: 'Group project for a client',
    summary:
      'A public property listing site and a private admin dashboard. The frontend was built with AI-assisted tools (Figma Make).',
    highlights: [
      'Added editable property availability, property-type filters and a simpler account creation flow.',
      'Worked on admin security (30-minute idle logout, stronger password changes) and notifications, and fixed reported bugs.',
    ],
    tags: ['JavaScript', 'HTML', 'CSS', 'Figma'],
    links: [{ label: 'Figma design', href: 'https://www.figma.com/design/yNWII9t7z9bJz4yikderis/A-Z-Services-Website--Copy-' }],
  },
  {
    title: 'SAGE',
    kind: 'Group thesis',
    summary:
      'Scheduling Automation for Generating Efficient Timetables: a web-based class scheduling system for the URS Antipolo Engineering Department.',
    highlights: [
      'I built the frontend: drag-and-drop schedule editing, filters by section, professor, room and course, and a grid that merges identical blocks.',
      'It works with the constraint-based scheduling solver built by our team leader.',
    ],
    tags: ['Web frontend', 'Drag and drop', 'Teamwork'],
    links: [],
  },
];

export const skills: SkillGroup[] = [
  { name: 'Languages', items: ['Swift', 'JavaScript', 'TypeScript (this site)', 'SQL', 'HTML', 'CSS', 'Python'] },
  { name: 'Frameworks and tools', items: ['Vapor', 'Leaf', 'XCTest', 'Git and GitHub', 'GitHub Actions', 'Docker', 'Render', 'GitHub Pages', 'Figma'] },
  { name: 'Databases', items: ['MySQL', 'MSSQL', 'TiDB Cloud', 'SQL transactions'] },
  { name: 'Concepts', items: ['Automated testing', 'Continuous integration', 'Row locking', 'Role-based access control', 'Password hashing', 'Parameterized queries', 'Session authentication'] },
  { name: 'Systems and networking', items: ['Linux command line (Ubuntu)', 'Windows setup', 'Networking fundamentals', 'Cisco Packet Tracer (basic)'] },
];
