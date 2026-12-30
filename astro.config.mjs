import { defineConfig } from 'astro/config';
import markdownForAgents from './scripts/markdown-for-agents.mjs';
import previewHeaders from './scripts/preview-headers.mjs';

export default defineConfig({
  site: 'https://canaslan.com',
  integrations: [markdownForAgents(), previewHeaders()],
});
