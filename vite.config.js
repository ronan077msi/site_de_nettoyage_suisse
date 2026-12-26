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
  const routes = ['/', '/contact/', '/en/', '/en/contact/', '/de/', '/de/contact/'];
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
  const contactLinks = (language) => {
    const labels = {
      fr: { email: 'E-mail', phone: 'Téléphone', comingSoon: 'À venir' },
      en: { email: 'Email', phone: 'Phone', comingSoon: 'Coming soon' },
      de: { email: 'E-Mail', phone: 'Telefon', comingSoon: 'Demnächst' },
    }[language];
    return [
      [labels.email, env.BUSINESS_EMAIL && 'mailto:' + env.BUSINESS_EMAIL.trim()],
      ['WhatsApp', /^[1-9]\d{6,14}$/.test(whatsapp) && 'https://wa.me/' + whatsapp],
      [labels.phone, env.BUSINESS_PHONE && 'tel:' + env.BUSINESS_PHONE.replace(/[^+\d]/g, '')],
    ].map(([label, url]) => url
      ? `<a href="${escapeHtml(url)}">${label}</a>`
      : `<span>${label} <small>${labels.comingSoon}</small></span>`
    ).join('');
  };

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
          ['home-de', 'de/index.html'], ['contact-de', 'de/contact/index.html'],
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
          const language = html.includes('<html lang="de-CH">') ? 'de'
            : html.includes('<html lang="en-CH">') ? 'en' : 'fr';
          const english = language === 'en';
          const contact = route.endsWith('/contact/');
          const frPath = contact ? '/contact/' : '/';
          const enPath = '/en' + frPath;
          const dePath = '/de' + frPath;
          const paths = { fr: frPath, en: enPath, de: dePath };
          const routesByLanguage = {
            fr: { home: '/', contact: '/contact/' },
            en: { home: '/en/', contact: '/en/contact/' },
            de: { home: '/de/', contact: '/de/contact/' },
          };
          const labels = {
            fr: { language: 'Français', switch: 'Choisir la langue' },
            en: { language: 'English', switch: 'Choose language' },
            de: { language: 'Deutsch', switch: 'Sprache wählen' },
          };
          const suffix = language === 'de' ? '.de.html' : english ? '.en.html' : '.html';
          const languageCodes = { fr: 'FR', en: 'EN', de: 'DE' };
          const switcher = `<nav class="language-switch" aria-label="${labels[language].switch}"><details><summary lang="${language}-CH" title="${labels[language].language}">${languageCodes[language]}</summary><div class="language-options">${[
            ['fr', 'fr-CH'], ['en', 'en-CH'], ['de', 'de-CH'],
          ].map(([code, locale]) => `<a lang="${locale}" hreflang="${locale}" href="${paths[code]}" aria-label="${labels[code].language}" title="${labels[code].language}"${code === language ? ' aria-current="page"' : ''}>${languageCodes[code]}</a>`).join('')}</div></details></nav>`;
          const quoteHref = contact ? '#demande' : routesByLanguage[language].contact;
          const quoteLabels = {
            fr: { email: 'Écrire à PN Services', phone: 'Appeler le' },
            en: { email: 'Email PN Services', phone: 'Call' },
            de: { email: 'PN Services schreiben', phone: 'Anrufen' },
          }[language];
          const missingBusiness = {
            fr: "Les coordonnées seront communiquées avant la mise en ligne du site.",
            en: "The operator’s contact details will be added before publication.",
            de: "Die Kontaktdaten des Unternehmens werden vor der Veröffentlichung ergänzt.",
          }[language];
          const header = read('./src/header' + suffix)
            .replace('<!-- language-switch -->', switcher)
            .replace('{{quoteHref}}', quoteHref)
            .replace('<!-- current-home -->', !contact ? 'aria-current="page"' : '')
            .replace('<!-- current-contact -->', contact ? 'aria-current="page"' : '');
          const indexable = published && routes.includes(route);
          return html.replace('<!-- header -->', () => header)
            .replace('<!-- footer -->', () => read('./src/footer' + suffix))
            .replace('<!-- quick-contact-links -->', () => contactLinks(language))
            .replace('<!-- quote-contact -->', () => [
              env.BUSINESS_EMAIL && `<a href="mailto:${escapeHtml(env.BUSINESS_EMAIL)}">${quoteLabels.email}</a>`,
              env.BUSINESS_PHONE && `<a href="tel:${env.BUSINESS_PHONE.replace(/[^+\d]/g, '')}">${quoteLabels.phone} ${escapeHtml(env.BUSINESS_PHONE)}</a>`,
            ].filter(Boolean).join(' · '))
            .replace('<!-- business -->', () => info || `<p>${missingBusiness}</p>`)
            .replace('<!-- publisher -->', () => info || `<p>${missingBusiness}</p>`)
            .replace(/href="\/(?=[#"?]|contact\/|en\/|de\/)/g, () => 'href="' + base)
            .replace('<!-- seo -->', () => indexable
              ? `<link rel="canonical" href="${escapeHtml(pageUrl(route))}"><meta property="og:url" content="${escapeHtml(pageUrl(route))}"><link rel="alternate" hreflang="fr-CH" href="${escapeHtml(pageUrl(frPath))}"><link rel="alternate" hreflang="en-CH" href="${escapeHtml(pageUrl(enPath))}"><link rel="alternate" hreflang="de-CH" href="${escapeHtml(pageUrl(dePath))}">`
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
