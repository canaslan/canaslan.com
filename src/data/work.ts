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
    'Dramatically improved the usability and competitiveness of the product by converting a file export improvement brief into a design overhaul.',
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

export const workSamples: { title: string; description?: string; year?: string; preview?: string; sketches?: string; organization: string; role: string }[] = [
  {
    title: 'Redesigning Cambridge Insight’s legacy platforms',
    description: 'How might we bring together and modernise legacy admin platforms with limited time and resources?',
    year: '2021–24', preview: 'insight-preview', ...cambridge,
  },
  {
    title: 'MVP release of Cambridge OCR’s insight platform',
    description: 'How might we help school group leaders make sense of exam results and trends, across their trust and for each school?',
    year: '2025', preview: 'results-analysis', ...cambridge,
  },
  {
    title: 'Designing the product system for Cambridge OCR’s insight platform',
    description: 'How might we build a platform foundation that supports future qualifications and user needs without a fundamental redesign?',
    year: '2025', preview: 'system-design', ...cambridge,
  },
  {
    title: 'Improving data visualisation for school data managers',
    description: 'How might we display assessment results more clearly for users with different levels of data literacy?',
    year: '2024', preview: 'chart-redesign', ...cambridge,
  },
  {
    title: 'Simplifying data export for Cambridge Insight',
    description: 'How might we make exporting data as frictionless as possible, so schools can make bulk updates in fewer steps?',
    year: '2024', preview: 'student-export', ...cambridge,
  },
  {
    title: '0-to-1 product design for compensation review and updates',
    description: 'How might we build a high-stakes product from scratch and integrate it into an existing ecosystem?',
    year: '2020', preview: 'compensation-review', ...kolay,
  },
  {
    title: 'Designing a complex, high-risk salary approval structure',
    description: 'How might we design an approval process that follows the user’s organisational structure while ignoring the ‘unit manager’ permissions that the parent Core HR platform uses?',
    year: '2020', sketches: 'salary-approval', ...kolay,
  },
  {
    title: 'Design overhaul for workforce scheduling product',
    description: 'How might we turn a brief for exporting shift schedules into a redesign of the whole scheduling experience?',
    year: '2020', preview: 'scheduling-overhaul', ...kolay,
  },
  {
    title: 'Open shift feature for workforce scheduling product',
    description: 'How might we let team leaders send staff to support other teams while making sure everyone’s shifts are still calculated correctly?',
    year: '2019', preview: 'open-shift', ...kolay,
  },
];

export const workBooking = {
  invitation: 'Interested in learning more about my work or how we can collaborate?',
  label: 'Book a call',
  href: 'https://cal.com/canaslan/15min',
};

export const workMarkdown = [
  '# Work — Can Aslan', workIntro, workSummary,
  '## Work samples', ...workSamples.map(sample => [`- ${sample.title}`, sample.description, [sample.organization, sample.role, sample.year].filter(Boolean).join(' · ')].filter(Boolean).join(' — ')),
  workBooking.invitation, `[${workBooking.label}](${workBooking.href})`,
  '## 12 years in design and product development',
  'In four countries, combining theory and practice, across all parts of product development.',
  ...experience.map(item => [`### ${item.role}`, item.organization, `${item.dates} · ${item.location}`, ...(item.details ?? [])].join('\n\n')),
  '## Academic grounding', ...academicRows.map(row => `- ${row.label}: ${'href' in row && row.href ? `[${row.value}](${row.href})` : row.value}`),
].join('\n\n') + '\n';
