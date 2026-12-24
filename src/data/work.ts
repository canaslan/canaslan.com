export const workIntro = 'I’m a Product Designer and Design Strategist, helping teams build impactful products and make the most of constraints.';
export const workSummary = 'Over the past decade, I’ve brought together design, product management, and strategic thinking to turn complex challenges into useful products. I’m currently working on digital assessment solutions at Cambridge University Press & Assessment.';
export const experience = [
  { organization: 'Cambridge University Press & Assessment', role: 'User/Customer Experience Designer', dates: 'Aug 2021 - Present', location: 'Cambridge, UK', active: true, padding: 64, detailGap: 8, details: [
    'I led the design of the MVP release of Cambridge OCR’s insight platform to help school leaders make sense of exam results.',
    'For nearly five years, I led the UX design work alongside a major technology overhaul, closely collaborating with many stakeholders and enabling the best possible design under heavy constraints.',
  ] },
  { organization: 'OBSS', role: 'Senior Product Designer', dates: 'Nov 2020 - Aug 2021', location: 'Istanbul, Turkiye', padding: 8, details: ['Led the product design for the MVP release of an internal talent management platform.'] },
  { organization: 'Kolay IK', role: 'Product Manager', dates: 'Jan 2019 - Nov 2020', location: 'Istanbul, Turkiye', padding: 16, detailGap: 16, details: [
    'As both product manager and product designer, led the entire product definition and design work for the first release of a complex product that is integrated into a rich HR ecosystem.',
    'Dramatically improved the usability and competitiveness of the workforce scheduling product by converting a file export improvement brief into a design overhaul.',
  ] },
  { organization: 'Kolay IK', role: 'UX Designer', dates: 'Apr 2018 - Jan 2019', location: 'Istanbul, Turkiye', padding: 16, connectedToPrevious: true, details: ['As the first UX Designer, laid the foundations of the design system and UX-centric workflows which quickly increased customer satisfaction.'] },
  { organization: 'SHERPA Experience Design Studio', role: 'UX Strategist', dates: 'Nov 2016 - Feb 2018', location: 'Istanbul, Turkiye', padding: 16, details: ['Conducted UX audits, created UX strategy reports, and service blueprints for customers from various industries.'] },
  { organization: 'NTT Communications', role: 'Service Designer', dates: 'Jul 2013 - Sep 2013', location: 'Tokyo, Japan', padding: 4 },
  { organization: 'University of Southern Denmark', role: 'Master of Science in Product Design', dates: 'Sep 2012 - Sep 2014', location: 'Sønderborg, Denmark', padding: 24 },
];
export const academicRows = [
  { label: 'DEGREE', value: 'Master of Science, MSc' },
  { label: 'PROGRAM', value: 'IT Product Design', href: 'https://mitsdu.dk/en/mit_studie/kandidat/it_produktudvikling', analyticsEvent: 'program-open', analyticsLocation: 'work' },
  { label: 'UNIVERSITY', value: 'University of Southern Denmark' },
  { label: 'LOCATION', value: 'Sønderborg, Denmark' },
];
const cambridge = { organization: 'Cambridge University Press & Assessment', role: 'UX Designer' };
const kolay = { organization: 'Kolay IK', role: 'Product Manager' };

/** The products behind the work samples. Each has a card on the Work page and its own page
    at /work/<slug>/. `lead` is the sample whose preview the card shows. */
export const products = [
  {
    slug: 'cambridge-insight', lead: 'legacy-platforms', years: '2021–25', name: 'Cambridge Insight',
    intro: 'For nearly five years, I led the UX design work alongside a major technology overhaul, closely collaborating with many stakeholders and enabling the best possible design under heavy constraints.',
  },
  {
    slug: 'ocr-insight-platform', lead: 'mvp-release', years: '2025', name: 'Cambridge OCR’s insight platform',
    intro: 'I led the design of the MVP release of Cambridge OCR’s insight platform to help school leaders make sense of exam results.',
  },
  {
    slug: 'compensation-review', lead: 'compensation-review', years: '2020', name: 'Compensation review solution for Kolay\u00a0IK',
    intro: 'As both product manager and product designer, I led the entire product definition and design work for the first release of a complex product that is integrated into a rich HR ecosystem.',
  },
  {
    slug: 'workforce-scheduling', lead: 'design-overhaul', years: '2019–20', name: 'Workforce scheduling solutions for Kolay\u00a0IK',
    intro: 'For two years, I led both product management and product design for the workforce scheduling product.',
  },
] as const;

export type ProductSlug = (typeof products)[number]['slug'];

type WorkImage = { file: string; caption: string; alt: string };
/** An animated preview, like `preview`, with its own shape (`ratio`, width / height).
    `first` puts it above the sample's own preview. */
type WorkAnimation = { preview: string; ratio: string; first?: boolean; caption: string; title: string };

export type WorkSample = {
  /** Also the sample's anchor on its product page. */
  id: string;
  product: ProductSlug;
  title: string;
  description?: string;
  /** On the product page, a plain caption shown instead of the title and description. */
  caption?: string;
  year?: string;
  organization: string;
  role: string;
  preview?: string;
  sketches?: string;
  /** Extra screens under the sample on its product page: images and animated
      previews in src/assets/projects/. */
  screens?: (WorkImage | WorkAnimation)[];
  /** Visitors can drag this preview, so the card's link must not cover it. */
  interactive?: boolean;
};

export const productHref = (slug: ProductSlug) => `/work/${slug}/`;
/** A sample's own section on its product's page. */
export const sampleHref = (sample: WorkSample) => `${productHref(sample.product)}#${sample.id}`;

export const workSamples: WorkSample[] = [
  {
    id: 'legacy-platforms', product: 'cambridge-insight',
    title: 'Redesigning Cambridge Insight’s legacy platforms',
    description: 'How might we bring together and modernise legacy admin platforms with limited time and resources?',
    caption: 'Students, assessments, reports and admin tools in one redesigned platform',
    year: '2021–24', preview: 'insight-preview', ...cambridge,
  },
  {
    id: 'mvp-release', product: 'ocr-insight-platform',
    title: 'MVP release of Cambridge OCR’s insight platform',
    description: 'How might we help school group leaders make sense of exam results and trends, across their trust and for each school?',
    caption: 'School group leaders can compare exam results across their schools',
    year: '2025', preview: 'results-analysis', ...cambridge,
  },
  {
    id: 'product-system', product: 'ocr-insight-platform',
    title: 'Designing the product system for Cambridge OCR’s insight platform',
    description: 'How might we build a platform foundation that supports future qualifications and user needs without a fundamental redesign?',
    caption: 'How navigation, filters, charts and exports connect across the platform',
    year: '2025', preview: 'system-design', ...cambridge,
  },
  {
    id: 'data-visualisation', product: 'cambridge-insight',
    title: 'Improving data visualisation for school data managers',
    description: 'How might we display assessment results more clearly for users with different levels of data literacy?',
    caption: 'Dramatically improved data visualisation across the entire platform, enabling teachers to understand results better in less time.',
    year: '2024', preview: 'chart-redesign', interactive: true, ...cambridge,
  },
  {
    id: 'data-export', product: 'cambridge-insight',
    title: 'Simplifying data export for Cambridge Insight',
    description: 'How might we make exporting data as frictionless as possible, so schools can make bulk updates in fewer steps?',
    caption: 'Making data export faster and easier resulted in a better bulk data update experience for the customers.',
    year: '2024', preview: 'student-export', ...cambridge,
  },
  {
    id: 'compensation-review', product: 'compensation-review',
    title: '0-to-1 product design for compensation review and updates',
    description: 'How might we build a high-stakes product from scratch and integrate it into an existing ecosystem?',
    caption: 'A manager submitting new salaries for review',
    year: '2020', preview: 'compensation-review', ...kolay,
    screens: [
      { file: 'compensation-review/1-send-back.png', caption: 'Managers can send back the proposals for amendment.', alt: 'A salary proposal waiting for review, with buttons to view notes, send it back or approve it. Beside it, the “Send back the proposal” dialog has a notes field and explains that subordinate managers will be notified to edit their proposals.' },
      { file: 'compensation-review/2-process-dashboard.png', caption: 'Dashboard view for HR managers', alt: 'The dashboard of the October 2020 review process, showing overall progress, the number of employees whose salaries have been updated and 1,600 participants.' },
      { file: 'compensation-review/3-salary-proposal.png', caption: 'Managers enter proposed salaries for their team members', alt: 'A manager’s draft proposal: a table of team members with their current salaries, empty fields for new salaries and the percentage increase, and buttons to save or submit for review.' },
    ],
  },
  {
    id: 'salary-approval', product: 'compensation-review',
    title: 'Designing a complex, high-risk salary approval structure',
    description: 'How might we design an approval process that follows the user’s organisational structure while ignoring the ‘unit manager’ permissions that the parent Core HR platform uses?',
    caption: 'Designing a complex, high-risk salary approval structure',
    year: '2020', sketches: 'salary-approval', ...kolay,
  },
  {
    id: 'design-overhaul', product: 'workforce-scheduling',
    title: 'Design overhaul for workforce scheduling product',
    description: 'How might we turn a brief for exporting shift schedules into a redesign of the whole scheduling experience?',
    caption: 'The weekly schedule before and after the redesign',
    year: '2020', preview: 'scheduling-overhaul', interactive: true, ...kolay,
    screens: [
      { preview: 'desktop-and-mobile', ratio: '468 / 288', first: true, caption: 'A shift published on desktop appears on the team’s phones', title: 'Publishing a shift on desktop and seeing it arrive on mobile' },
      { preview: 'mobile-shifts', ratio: '468 / 382', caption: 'Shift details and the store’s schedule on mobile', title: 'Scrolling through shift details and a store’s schedule on mobile' },
    ],
  },
  {
    id: 'open-shift', product: 'workforce-scheduling',
    title: 'Open shift feature for workforce scheduling product',
    description: 'How might we let team leaders send staff to support other teams while making sure everyone’s shifts are still calculated correctly?',
    caption: 'A team leader updating an open shift in the weekly schedule',
    year: '2019', preview: 'open-shift', ...kolay,
    screens: [
      { preview: 'open-shift-flow', ratio: '468 / 252', caption: 'How an open shift lets one department borrow staff from another', title: 'How an open shift works between two departments' },
    ],
  },
];

/** The Work page's cards: one per product, showing its lead sample's preview. */
export const productCards = products.map((product) => {
  const samples = workSamples.filter((sample) => sample.product === product.slug);
  const lead = samples.find((sample) => sample.id === product.lead);
  if (!lead) throw new Error(`No lead sample "${product.lead}" for ${product.slug}`);
  return {
    product, samples, lead,
    href: productHref(product.slug),
    meta: [lead.organization, lead.role, product.years],
  };
});

export const workBooking = {
  invitation: 'Interested in learning more about my work or how we can collaborate?',
  label: 'Book a call',
  href: 'https://cal.com/canaslan/15min',
};

export const workMarkdown = [
  '# Work — Can Aslan', workIntro, workSummary,
  '## Work samples', ...productCards.flatMap(({ product, samples, href, meta }) => [
    `### [${product.name}](https://canaslan.com${href})`, product.intro, meta.join(' · '),
    samples.map(sample => [`- [${sample.title}](https://canaslan.com${sampleHref(sample)})`, sample.description, sample.year].filter(Boolean).join(' — ')).join('\n'),
  ]),
  workBooking.invitation, `[${workBooking.label}](${workBooking.href})`,
  '## 12 years in design and product development',
  'In four countries, combining theory and practice, across all parts of product development.',
  ...experience.map(item => [`### ${item.role}`, item.organization, `${item.dates} · ${item.location}`, ...(item.details ?? [])].join('\n\n')),
  '## Academic grounding', ...academicRows.map(row => `- ${row.label}: ${'href' in row && row.href ? `[${row.value}](${row.href})` : row.value}`),
].join('\n\n') + '\n';
