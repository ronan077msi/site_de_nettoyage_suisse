import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { defineConfig, loadEnv } from 'vite';

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

function siteLocation(value) {
  if (!value) return { origin: '', pathname: '' };
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.search || url.hash) {
    throw new Error('SITE_URL must be an HTTPS URL without a query or fragment.');
  }
  const pathname = `/${url.pathname.split('/').filter(Boolean).join('/')}/`;
  return { origin: url.origin, pathname };
}

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
  const site = siteLocation(env.SITE_URL);
  const { origin, pathname } = site;
  const pageUrl = (route) => `${origin}${pathname}${route.replace(/^\/+/, '')}`;
  const routes = ['/', '/contact/'];
  const published = Boolean(origin);
  const robots = published ? `User-agent: *\nAllow: /\nSitemap: ${pageUrl('/sitemap.xml')}\n` : 'User-agent: *\nDisallow: /\n';
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    (published ? routes.map((route) => `\n  <url><loc>${escapeHtml(pageUrl(route))}</loc></url>`).join('') : '') +
    '\n</urlset>\n';
  const info = [
    env.BUSINESS_NAME && `<p>${escapeHtml(env.BUSINESS_NAME)}</p>`,
    env.BUSINESS_ADDRESS && `<p>${escapeHtml(env.BUSINESS_ADDRESS)}</p>`,
    env.BUSINESS_EMAIL && `<p><a href="mailto:${escapeHtml(env.BUSINESS_EMAIL)}">${escapeHtml(env.BUSINESS_EMAIL)}</a></p>`,
    env.BUSINESS_PHONE && `<p><a href="tel:${env.BUSINESS_PHONE.replace(/[^+\d]/g, '')}">${escapeHtml(env.BUSINESS_PHONE)}</a></p>`,
  ].filter(Boolean).join('');

  return {
    css: { preprocessorOptions: { scss: {
      quietDeps: true,
      silenceDeprecations: ['import', 'global-builtin', 'if-function', 'color-functions'],
    } } },
    build: {
      rollupOptions: {
        input: Object.fromEntries([
          ['accueil', 'index.html'], ['contact', 'contact/index.html'],
        ].map(([name, file]) => [name, resolve(file)])),
      },
    },
    plugins: [{
      name: 'pn-services-html',
      transformIndexHtml: {
        order: 'pre',
        handler(html, context) {
          const route = context.path.replace(/index\.html$/, '');
          const home = route === '/';
          const contact = route === '/contact/';
          const header = read('./src/header.html')
            .replace('{{quoteHref}}', contact ? '#demande' : '/contact/')
            .replace('<!-- current-home -->', home ? 'aria-current="page"' : '')
            .replace('<!-- current-contact -->', contact ? 'aria-current="page"' : '');
          const indexable = published && routes.includes(route);
          return html.replace('<!-- header -->', () => header)
            .replace('<!-- footer -->', () => read('./src/footer.html'))
            .replace('<!-- quote-contact -->', () => [
              env.BUSINESS_EMAIL && `<a href="mailto:${escapeHtml(env.BUSINESS_EMAIL)}">Écrire à PN Services</a>`,
              env.BUSINESS_PHONE && `<a href="tel:${env.BUSINESS_PHONE.replace(/[^+\d]/g, '')}">Appeler le ${escapeHtml(env.BUSINESS_PHONE)}</a>`,
            ].filter(Boolean).join(' · '))
            .replace('<!-- business -->', () => info || '<p>Les coordonnées seront communiquées avant la mise en ligne du site.</p>')
            .replace('<!-- publisher -->', () => info || '<p>Les coordonnées de l’exploitant seront renseignées avant la publication du site.</p>')
            .replace('<!-- seo -->', () => indexable
              ? `<link rel="canonical" href="${escapeHtml(pageUrl(route))}"><meta property="og:url" content="${escapeHtml(pageUrl(route))}">`
              : '<meta name="robots" content="noindex,follow">');
        },
      },
      configureServer(server) {
        for (const [file, content, type] of [['robots.txt', robots, 'text/plain'], ['sitemap.xml', sitemap, 'application/xml']]) {
          server.middlewares.use('/' + file, (_req, res) => {
            res.setHeader('Content-Type', type + '; charset=utf-8');
            res.end(content);
          });
        }
      },
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
        for (const family of ['manrope', 'dm-sans']) {
          this.emitFile({ type: 'asset', fileName: `licenses/${family}-OFL.txt`, source: read(`./src/assets/${family}-OFL.txt`) });
        }
      },
    }],
  };
});
