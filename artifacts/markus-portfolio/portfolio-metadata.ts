import type { Plugin } from 'vite';
import { notFoundMetadata, pageMetadata, siteUrl, type PagePath } from './src/portfolio';

const marker = '<!-- portfolio metadata -->';
const socialImage = `${siteUrl}/portfolio-preview.png`;
const escape = (value: string) => value
  .replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function head(path?: PagePath) {
  const { title, description } = path ? pageMetadata[path] : notFoundMetadata;
  const url = path ? `${siteUrl}${path}` : null;
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<meta name="robots" content="${url ? 'index, follow' : 'noindex'}" />`,
    ...(url ? [
      `<link rel="canonical" href="${url}" />`,
      `<meta property="og:url" content="${url}" />`,
    ] : []),
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Markus Tai Engineering Portfolio" />',
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:image" content="${socialImage}" />`,
    '<meta property="og:image:alt" content="Markus Tai’s engineering portfolio homepage with gold typography and a botanical engraving on ink blue" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escape(title)}" />`,
    `<meta name="twitter:description" content="${escape(description)}" />`,
    `<meta name="twitter:image" content="${socialImage}" />`,
  ].join('\n    ');
}

export function portfolioMetadata(): Plugin {
  return {
    name: 'portfolio-metadata',
    transformIndexHtml(html, context) {
      if (!context.server) return html;
      const pathname = new URL(context.originalUrl ?? context.path, siteUrl).pathname.replace(/\/$/, '') || '/';
      const path = Object.hasOwn(pageMetadata, pathname) ? pathname as PagePath : undefined;
      return html.replace(marker, head(path));
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const entry = bundle['index.html'];
        if (entry?.type !== 'asset' || typeof entry.source !== 'string' || !entry.source.includes(marker)) {
          this.error('Portfolio metadata marker missing from index.html');
        }
        const template = entry.source;
        entry.source = template.replace(marker, head('/'));
        const paths = Object.keys(pageMetadata) as PagePath[];
        for (const path of paths) {
          if (path === '/') continue;
          this.emitFile({
            type: 'asset',
            fileName: `route-pages/${path.slice(1).replaceAll('/', '-')}.html`,
            source: template.replace(marker, head(path)),
          });
        }
        this.emitFile({ type: 'asset', fileName: '404.html', source: template.replace(marker, head()) });
        const urls = paths.map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`).join('\n');
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
        });
      },
    },
  };
}
