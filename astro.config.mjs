import { defineConfig } from 'astro/config';
import markdownForAgents from './scripts/markdown-for-agents.mjs';

export default defineConfig({
  site: 'https://canaslan.com',
  integrations: [markdownForAgents()],
});
