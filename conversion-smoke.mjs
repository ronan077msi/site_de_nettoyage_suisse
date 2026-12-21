import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';

const root = process.cwd();
const dist = resolve(root, 'dist');
const sitePath = '/site_de_nettoyage_suisse/';
const chromePath = process.env.CHROME_BIN || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const smokeRequests = [];
let failureResponseCount = 0;
let server;
let chrome;
let socket;
let profile;
let devtoolsPort;
let target;
let sequence = 0;
let testError;
const pending = new Map();

assert.ok(existsSync(join(dist, 'index.html')), 'Build the site before running this smoke test.');
assert.ok(existsSync(join(dist, 'contact', 'index.html')), 'The contact page must be present in the build.');
for (const obsolete of ['nettoyage', 'etat-des-lieux', 'debarras', 'mentions-legales', 'confidentialite']) {
  assert.equal(existsSync(join(dist, obsolete, 'index.html')), false, `Unexpected standalone page in build: ${obsolete}`);
}
assert.ok(existsSync(chromePath), `Chrome was not found at ${chromePath}.`);

function contentType(file) {
  return ({
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.jpeg': 'image/jpeg',
    '.jpg': 'image/jpeg',
    '.png': 'image/png',
    '.woff2': 'font/woff2',
  })[extname(file).toLowerCase()] || 'application/octet-stream';
}

async function applyPagesLinkRewrite(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) {
      await applyPagesLinkRewrite(file);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      const html = await readFile(file, 'utf8');
      const rewritten = html.replace(
        /href="\/(en\/|contact\/|#|")/g,
        `href="${sitePath}$1`,
      );
      await writeFile(file, rewritten, 'utf8');
    }
  }
}

server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1');
  if (url.pathname === '/__mock-quote' && request.method === 'POST') {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const body = Buffer.concat(chunks).toString('utf8');
    smokeRequests.push(body);
    if (body.includes('Smoke Failure')) {
      failureResponseCount += 1;
      response.writeHead(503, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ ok: false }));
      return;
    }
    response.writeHead(200, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify({ ok: true }));
    return;
  }

  if (url.pathname === '/') {
    response.writeHead(302, { Location: sitePath });
    response.end();
    return;
  }

  const relative = url.pathname.startsWith(sitePath)
    ? url.pathname.slice(sitePath.length)
    : url.pathname.replace(/^\/+/, '');
  let file = resolve(dist, relative || 'index.html');
  if (file !== dist && !file.startsWith(dist + sep)) {
    response.writeHead(403).end();
    return;
  }
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    response.writeHead(200, { 'Content-Type': contentType(file) });
    response.end(await readFile(file));
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  }
});

function send(method, params = {}) {
  const id = ++sequence;
  return new Promise((resolvePromise, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`Chrome DevTools timed out on ${method}`));
    }, 10000);
    pending.set(id, { resolve: resolvePromise, reject, timer });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
    userGesture: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  }
  return result.result?.value;
}

async function waitFor(expression, expected, timeout = 10000) {
  const stopAt = Date.now() + timeout;
  while (Date.now() < stopAt) {
    const value = await evaluate(expression);
    if (typeof expected === 'function' ? expected(value) : value === expected) return value;
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 100));
  }
  throw new Error(`Timed out waiting for browser condition: ${expression}`);
}

async function navigate(url) {
  await send('Page.navigate', { url });
  await waitFor('document.readyState', 'complete');
}

try {
  await applyPagesLinkRewrite(dist);
  await new Promise((resolvePromise, reject) => {
    server.once('error', reject);
    server.listen(4176, '127.0.0.1', resolvePromise);
  });

  profile = await mkdtemp(join(tmpdir(), 'pn-conversion-smoke-'));
  chrome = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--disable-breakpad', '--disable-crash-reporter',
    '--no-first-run', '--no-default-browser-check',
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
  ], { windowsHide: true, stdio: 'ignore' });

  const activePortFile = join(profile, 'DevToolsActivePort');
  let activePortText = '';
  const portDeadline = Date.now() + 15000;
  while (Date.now() < portDeadline) {
    try {
      activePortText = await readFile(activePortFile, 'utf8');
      break;
    } catch {
      if (chrome.exitCode !== null) throw new Error(`Chrome exited with code ${chrome.exitCode}.`);
      await new Promise((resolvePromise) => setTimeout(resolvePromise, 100));
    }
  }
  assert.ok(activePortText, 'Chrome did not expose its DevTools port.');
  [devtoolsPort] = activePortText.trim().split(/\r?\n/);

  const newTarget = await fetch(`http://127.0.0.1:${devtoolsPort}/json/new?about:blank`, { method: 'PUT' });
  assert.equal(newTarget.status, 200, 'Chrome should create a test tab.');
  target = await newTarget.json();
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolvePromise, reject) => {
    socket.addEventListener('open', resolvePromise, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const current = pending.get(message.id);
    pending.delete(message.id);
    clearTimeout(current.timer);
    if (message.error) current.reject(new Error(message.error.message));
    else current.resolve(message.result || {});
  });
  await send('Page.enable');
  await send('Runtime.enable');

  const origin = 'http://127.0.0.1:4176';
  const expectNoEndpoint = process.argv.includes('--no-endpoint');
  await navigate(origin + sitePath);
  assert.equal(await evaluate('document.querySelector("h1")?.textContent.trim()'), 'Nettoyage et débarras pour particuliers et professionnels');
  const quoteUrl = await evaluate('document.querySelector("#debarras a")?.href');
  await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 750, deviceScaleFactor: 1, mobile: true });
  assert.ok(await evaluate(`(() => {
    const link = document.querySelector('.language-switch [lang=en]');
    const box = link.getBoundingClientRect();
    return box.width >= 44 && box.right <= innerWidth &&
      link.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
  })()`));
  await evaluate('document.querySelector(".language-switch [lang=en]").click()');
  await waitFor('document.documentElement.classList.contains("language-arrival")', true);
  await send('Emulation.clearDeviceMetricsOverride');
  assert.equal(await evaluate('document.documentElement.lang'), 'en-CH');
  await evaluate('document.querySelector("[data-theme=devis]").click()');
  assert.equal(await evaluate('document.querySelector("#faq-count").textContent'), '2 questions shown');
  await navigate(await evaluate('document.querySelector("#debarras a").href') + '#demande');
  await waitFor('document.querySelector("#service")?.value', 'debarras');
  assert.equal(await evaluate('document.querySelector("[type=submit]").textContent.trim()'), 'Send my quote request');
  await navigate(await evaluate('document.querySelector(".language-switch [lang=fr]").href'));
  assert.equal(await evaluate('location.href'), quoteUrl + '#demande');
  assert.equal(await evaluate('document.documentElement.lang'), 'fr-CH');
  await navigate(origin + sitePath);
  await waitFor('document.querySelector(".cookie-panel")?.hidden', false);
  await evaluate('document.querySelector("[data-theme=debarras]").click()');
  assert.equal(await evaluate('document.querySelectorAll(".faq-entry:not([hidden])").length'), 1);
  await evaluate('document.querySelector(".faq-entry:not([hidden]) summary").click()');
  assert.equal(await evaluate('document.querySelector(".faq-entry:not([hidden])").open'), true);
  assert.equal(await evaluate('document.cookie.includes("pn_faq_theme=")'), false);
  await evaluate('document.querySelector("[data-choice=allow]").click()');
  await navigate(origin + sitePath);
  await waitFor('document.querySelector("[data-theme=debarras]").getAttribute("aria-pressed")', 'true');
  await navigate(quoteUrl);
  await evaluate('document.querySelector(".cookie-settings").click(); document.querySelector("[data-choice=deny]").click()');
  assert.equal(await evaluate('document.cookie.includes("pn_faq_theme=")'), false);
  await navigate(origin + sitePath);
  await waitFor('document.querySelector(".cookie-panel").hidden', true);
  assert.equal(await evaluate('document.querySelector("[data-theme=tout]").getAttribute("aria-pressed")'), 'true');
  const generalLinks = await evaluate(`[...document.querySelectorAll('a')].filter(a => a.textContent.trim() === 'Demander un devis' && !a.closest('.service-option')).map(a => a.href)`);
  assert.deepEqual(generalLinks, Array(5).fill(origin + sitePath + 'contact/'));
  await navigate(generalLinks[0]);
  assert.equal(await evaluate('document.querySelector("#service").value'), '');
  await evaluate(`document.querySelector('#nom').value = 'Saisie conservée'; document.querySelector('.header-cta').click()`);
  await waitFor('location.hash', '#demande');
  assert.equal(await evaluate('document.querySelector("#nom").value'), 'Saisie conservée');
  assert.equal(await evaluate('document.querySelector("[type=submit]").textContent.trim()'), 'Envoyer ma demande de devis');
  await navigate(origin + sitePath);
  assert.ok(quoteUrl?.includes(sitePath + 'contact/?service=debarras'), 'The home service CTA should lead to the contact page with the selected service.');
  for (const service of ['nettoyage', 'etat-des-lieux', 'debarras']) {
    const href = await evaluate(`document.querySelector("#${service} a")?.getAttribute("href")`);
    assert.equal(href, `${sitePath}contact/?service=${service}`, `The ${service} CTA should target the contact form.`);
  }
  await navigate(quoteUrl);
  await waitFor('document.querySelector("#service")?.value === "debarras"', true);
  if (expectNoEndpoint) {
    assert.equal(await evaluate('document.querySelector("#project-form [type=submit]")?.disabled'), true, 'The quote action must stay disabled without a receiver.');
    assert.equal(await evaluate('document.querySelector("#form-availability")?.hidden'), false, 'The unavailable state must be visible without a receiver.');
    console.log('PASS: no endpoint means the quote action is disabled and the unavailable state is visible');
  } else {
    assert.equal(await evaluate('document.querySelector("#project-form [type=submit]")?.disabled'), false, 'The test build should enable the form when an endpoint is configured.');

    await evaluate(`(() => {
      document.querySelector('#nom').value = 'Smoke Client';
      document.querySelector('#consentement').checked = true;
      document.querySelector('#project-form').requestSubmit();
    })()`);
    await waitFor('document.querySelector("#contact-erreur")?.hidden', false);
    assert.equal(smokeRequests.length, 0, 'A request without contact details must not be sent.');

    await evaluate(`(() => {
      document.querySelector('#email').value = 'smoke@example.invalid';
      document.querySelector('#email').dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('#project-form').requestSubmit();
    })()`);
    await waitFor('document.querySelector("#form-feedback")?.textContent', 'PN Services a reçu votre demande de devis et vous répondra aux coordonnées indiquées.');
    assert.equal(smokeRequests.length, 1, 'A valid request should reach the mock receiver once.');
    assert.match(smokeRequests[0], /name="service"[\s\S]*?\r\n\r\ndebarras/);
    assert.match(smokeRequests[0], /name="nom"[\s\S]*?\r\n\r\nSmoke Client/);
    assert.equal(await evaluate('window.dataLayer.filter((event) => event.event === "quote_request_received").length'), 1, 'The conversion event should fire only after confirmed receipt.');

    await evaluate(`(() => {
      document.querySelector('#service').value = 'nettoyage';
      document.querySelector('#service').dispatchEvent(new Event('change', { bubbles: true }));
      document.querySelector('#nom').value = 'Smoke Failure';
      document.querySelector('#email').value = 'retry@example.invalid';
      document.querySelector('#consentement').checked = true;
      document.querySelector('#project-form').requestSubmit();
    })()`);
    await waitFor('document.querySelector("#form-feedback")?.textContent', (value) => value.includes('La demande n’a pas pu être confirmée'));
    assert.equal(failureResponseCount, 1, 'A failed receiver should return an error path.');
    assert.equal(await evaluate('document.querySelector("#nom").value'), 'Smoke Failure', 'Form entries should be preserved after a failed request.');
    assert.equal(await evaluate('window.dataLayer.filter((event) => event.event === "quote_request_received").length'), 1, 'A failed request must not count as a conversion.');

    console.log('PASS: homepage → service CTA → prefilled contact form');
    console.log('PASS: required contact validation blocks incomplete requests');
    console.log('PASS: confirmed mock receipt triggers one conversion event');
    console.log('PASS: failed mock receipt preserves input and does not count a conversion');
  }
  await navigate(origin + sitePath + 'contact/#confidentialite');
  await waitFor('document.querySelector("#confidentialite")?.open', true);
  console.log('PASS: contact page opens the requested legal disclosure anchor');
} catch (error) {
  testError = error;
  throw error;
} finally {
  socket?.close();
  if (chrome && chrome.exitCode === null) {
    const exited = new Promise((resolvePromise) => chrome.once('exit', resolvePromise));
    chrome.kill();
    await Promise.race([exited, new Promise((resolvePromise) => setTimeout(resolvePromise, 3000))]);
  }
  await new Promise((resolvePromise) => server?.close(resolvePromise));
  if (profile) {
    const resolvedTmp = resolve(tmpdir());
    const resolvedProfile = resolve(profile);
    assert.ok(resolvedProfile.startsWith(resolvedTmp + sep), 'Refusing to remove a Chrome profile outside the temporary directory.');
    let removed = false;
    for (let attempt = 0; attempt < 8 && !removed; attempt += 1) {
      try {
        await rm(resolvedProfile, { recursive: true, force: true });
        removed = true;
      } catch (error) {
        if (attempt === 7) {
          if (!testError) throw error;
          console.error(`Temporary browser files could not be removed: ${error.message}`);
        } else await new Promise((resolvePromise) => setTimeout(resolvePromise, 150));
      }
    }
  }
}
