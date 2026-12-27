import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Blog posts: one Markdown file per post in src/content/blog/. The file name becomes the URL
// (my-first-post.md → /blog/my-first-post). Drafts show only in local development.
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.coerce.date(),
    /** Essays are longer writing; notes are short, informal posts. */
    kind: z.enum(['essay', 'note']).default('essay'),
    draft: z.boolean().default(false),
    /** Categories, shown as hashtags. Lowercase words joined by hyphens: [design-systems, research]. */
    tags: z
      .array(z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Write tags in lowercase, with hyphens instead of spaces (design-systems, not "Design Systems").'))
      .default([]),
    /** Optional featured image, as a path relative to the post file. Shown in the list and on the post. */
    image: image().optional(),
    /** Describes the featured image for screen readers. Required when there is an image. */
    imageAlt: z.string().optional(),
  }).refine((data) => !data.image || data.imageAlt !== undefined, {
    message: 'Add imageAlt to describe the featured image (use an empty string if it is purely decorative).',
    path: ['imageAlt'],
  }),
});

export const collections = { blog };
