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
  const routes = ['/', '/contact/', '/en/', '/en/contact/'];
  let base = '/';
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

  const whatsapp = (env.BUSINESS_WHATSAPP || '').replace(/[\s()-]/g, '').replace(/^(\+|00)/, '');
  const contactLinks = (english) => [
    [english ? 'Email' : 'E-mail', env.BUSINESS_EMAIL && 'mailto:' + env.BUSINESS_EMAIL.trim()],
    ['WhatsApp', /^[1-9]\d{6,14}$/.test(whatsapp) && 'https://wa.me/' + whatsapp],
    [english ? 'Phone' : 'Téléphone', env.BUSINESS_PHONE && 'tel:' + env.BUSINESS_PHONE.replace(/[^+\d]/g, '')],
  ].map(([label, url]) => url
    ? `<a href="${escapeHtml(url)}">${label}</a>`
    : `<span>${label} <small>${english ? 'Coming soon' : 'À venir'}</small></span>`
  ).join('');

  return {
    css: { preprocessorOptions: { scss: {
      quietDeps: true,
      silenceDeprecations: ['import', 'global-builtin', 'if-function', 'color-functions'],
    } } },
    build: {
      rollupOptions: {
        input: Object.fromEntries([
          ['accueil', 'index.html'], ['contact', 'contact/index.html'],
          ['home-en', 'en/index.html'], ['contact-en', 'en/contact/index.html'],
        ].map(([name, file]) => [name, resolve(file)])),
      },
    },
    plugins: [{
      name: 'pn-services-html',
      configResolved(config) { base = config.base; },
      transformIndexHtml: {
        order: 'pre',
        handler(html, context) {
          const route = context.path.replace(/index\.html$/, '');
          const english = html.includes('<html lang="en-CH">');
          const contact = route.endsWith('/contact/');
          const frPath = contact ? '/contact/' : '/';
          const enPath = '/en' + frPath;
          const suffix = english ? '.en.html' : '.html';
          const switchLabel = english ? 'Passer en français' : 'Switch to English';
          const switcher = `<div class="language-switch"><a lang="${english ? 'fr' : 'en'}" hreflang="${english ? 'fr-CH' : 'en-CH'}" href="${english ? frPath : enPath}" aria-label="${switchLabel}" title="${switchLabel}">${english ? 'FR' : 'EN'}</a></div>`;
          const header = read('./src/header' + suffix)
            .replace('<!-- language-switch -->', switcher)
            .replace('{{quoteHref}}', contact ? '#demande' : english ? '/en/contact/' : '/contact/')
            .replace('<!-- current-home -->', !contact ? 'aria-current="page"' : '')
            .replace('<!-- current-contact -->', contact ? 'aria-current="page"' : '');
          const indexable = published && routes.includes(route);
          return html.replace('<!-- header -->', () => header)
            .replace('<!-- footer -->', () => read('./src/footer' + suffix))
            .replace('<!-- quick-contact-links -->', () => contactLinks(english))
            .replace('<!-- quote-contact -->', () => [
              env.BUSINESS_EMAIL && `<a href="mailto:${escapeHtml(env.BUSINESS_EMAIL)}">${english ? 'Email PN Services' : 'Écrire à PN Services'}</a>`,
              env.BUSINESS_PHONE && `<a href="tel:${env.BUSINESS_PHONE.replace(/[^+\d]/g, '')}">${english ? 'Call' : 'Appeler le'} ${escapeHtml(env.BUSINESS_PHONE)}</a>`,
            ].filter(Boolean).join(' · '))
            .replace('<!-- business -->', () => info || '<p>Les coordonnées seront communiquées avant la mise en ligne du site.</p>')
            .replace('<!-- publisher -->', () => info || (english ? '<p>The operator’s contact details will be added before publication.</p>' : '<p>Les coordonnées de l’exploitant seront renseignées avant la publication du site.</p>'))
            .replace(/href="\/(?=[#"?]|contact\/|en\/)/g, () => 'href="' + base)
            .replace('<!-- seo -->', () => indexable
              ? `<link rel="canonical" href="${escapeHtml(pageUrl(route))}"><meta property="og:url" content="${escapeHtml(pageUrl(route))}"><link rel="alternate" hreflang="fr-CH" href="${escapeHtml(pageUrl(frPath))}"><link rel="alternate" hreflang="en-CH" href="${escapeHtml(pageUrl(enPath))}">`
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
