// Embedded previews are HTML files in /_astro/. Cloudflare serves them without the
// extension and redirects the .html address, so the built site links them directly.
// The dev server only knows the file's own address.
export const previewUrl = (url: string | undefined) => (import.meta.env.DEV ? url : url?.replace(/\.html$/, ''));
