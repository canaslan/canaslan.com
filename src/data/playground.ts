import type { ImageMetadata } from 'astro';
import macbookCampaign from '../assets/playground/macbook-campaign.jpg';
import acemTeaCup from '../assets/playground/acem-tea-cup.jpg';
import solarSystemGradients from '../assets/playground/solar-system-gradients.jpg';
import stayhomeMicrosoft from '../assets/playground/stayhome-microsoft.jpg';
import windowsAmbience from '../assets/playground/windows-ambience.jpg';
import windowsVolumeControls from '../assets/playground/windows-volume-controls.jpg';

// Playground: side projects from Behance (behance.net/canaslan), in Can's chosen order.
// Covers are Behance's own cover crops, saved here so the page loads nothing from Behance.

export const playgroundCategories = [
  { id: 'interfaces', label: 'Interfaces' },
  { id: 'campaigns', label: 'Campaigns' },
  { id: 'graphic-design', label: 'Graphic design' },
] as const;

/** Category ids from v1.4, so links shared before the rename still open the right view. */
export const playgroundCategoryAliases: Record<string, PlaygroundCategory> = {
  concepts: 'interfaces',
  visual: 'graphic-design',
};

export type PlaygroundCategory = (typeof playgroundCategories)[number]['id'];

export type PlaygroundProject = {
  title: string;
  description: string;
  category: PlaygroundCategory;
  year: string;
  cover: ImageMetadata;
  /** Describes the cover for screen readers. */
  alt: string;
  /** An animated Stageshow preview in src/assets/playground/<name>.html, shown in place of the cover. */
  preview?: string;
};

export const playgroundIntro = 'Interfaces, campaigns and graphic design I make for fun, away from client work.';

export const playgroundProjects: PlaygroundProject[] = [
  {
    title: 'Windows Ambience',
    description: 'A Windows 10 feature concept for listening to ambient soundscapes.',
    category: 'interfaces',
    year: '2016',
    cover: windowsAmbience,
    alt: 'A desktop monitor showing Windows 10 with an ambient soundscapes panel open on the right.',
    preview: 'windows-ambience',
  },
  {
    title: 'Windows 10 volume controls redesign',
    description: 'A conceptual redesign of the Windows 10 volume controls.',
    category: 'interfaces',
    year: '2016',
    cover: windowsVolumeControls,
    preview: 'windows-volume-controls',
    alt: 'A desktop monitor showing Windows 10 with a redesigned volume panel open above the taskbar.',
  },
  {
    title: '#stayhome unofficial Microsoft campaign',
    description: 'An unofficial Microsoft campaign that turns the Windows logo into a lit window at home.',
    category: 'campaigns',
    year: '2020',
    cover: stayhomeMicrosoft,
    preview: 'stayhome-microsoft',
    alt: 'A yellow four-pane window on black, with a person working at a desk inside, above the words “#stayhome” and the Microsoft logo.',
  },
  {
    title: 'Apple MacBook fictional marketing campaign',
    description: 'A print campaign for the MacBook Pro, imagined around one line: all you need to change the world.',
    category: 'campaigns',
    year: '2022',
    cover: macbookCampaign,
    preview: 'macbook-campaign',
    alt: 'A MacBook Pro seen from above under the headline “All you need to change the world”.',
  },
  {
    title: 'Acem takeaway tea cup',
    description: 'A takeaway cup and saucer for tea, decorated with traditional motifs.',
    category: 'graphic-design',
    year: '2021',
    cover: acemTeaCup,
    preview: 'acem-tea-cup',
    alt: 'Three stacked white paper cups with red rims, a lid and a saucer, all with red and gold ornaments.',
  },
  {
    title: 'Solar System gradients',
    description: 'Gradient templates drawn from planet imagery, Pluto included, made with Photoshop’s own tools.',
    category: 'graphic-design',
    year: '2020',
    cover: solarSystemGradients,
    preview: 'solar-system-gradients',
    alt: 'The Sun and the planets in a row on black, each one filled with a gradient taken from its colours.',
  },
];
