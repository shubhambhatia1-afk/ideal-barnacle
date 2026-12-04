// capture.mjs — stage 4 final material capture for the Maths With Mr B reel.
// Adapted from video-shotcraft assets/scripts/capture-template.mjs (Playwright instead of puppeteer).
//
// Public pages only (mathswithmrb.com and /hub/). The enquiry form (#book), the About
// section (WWCC number), the footer (email) and any student data are never captured.
//
// Produces:
//   capture/textures/<page>-<element>.png   2x element cutouts (reference for the vector rebuilds)
//   capture/layout.json                      bbox per element in page CSS px + pageH
//   src/material.json                        exact text + SVG geometry used by the shots
//
// Run: node capture/capture.mjs   (re-runnable; overwrites its own outputs)

import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const here = path.dirname(fileURLToPath(import.meta.url));
const CONFIG = {
  BASE: 'https://mathswithmrb.com',
  OUT_DIR: path.join(here, 'textures'),
  LAYOUT_JSON: path.join(here, 'layout.json'),
  MATERIAL_JSON: path.join(here, '..', 'src', 'material.json'),
  VIEWPORT: { width: 1440, height: 1000 },
  SCALE: 2,
  SETTLE_MS: 600,
  PAGES: [
    {
      name: 'home',
      path: '/',
      cutouts: [
        { name: 'hero-copy', selector: '.hero-copy' },
        { name: 'worked', selector: 'figure.worked' },
        { name: 'courses', selector: '#courses .container' },
        { name: 'formats', selector: '#formats .container' },
        { name: 'hub', selector: '#hub .container' },
        { name: 'logo', selector: 'header.nav .logo, header.nav a[href="#top"], header.nav a' },
      ],
    },
    {
      name: 'hub',
      path: '/hub/',
      cutouts: [{ name: 'lesson-head', selector: 'main h1, h1' }],
    },
  ],
  // Never captured (privacy): enquiry form, WWCC, email.
  FORBIDDEN: ['#book', '#about', 'footer', 'form'],
};

const settle = async (page, extra = 0) => {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  // Site has reveal-on-scroll animations; force everything to its final state.
  await page.addStyleTag({
    content:
      '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}' +
      '.reveal,.hero-step,[class*="reveal"]{opacity:1!important;transform:none!important}',
  });
  await page.evaluate(() => {
    document.querySelectorAll('.reveal,[class*="reveal"]').forEach((e) => e.classList.add('in', 'is-visible', 'visible'));
  });
  await page.waitForTimeout(CONFIG.SETTLE_MS + extra);
};

const main = async () => {
  fs.mkdirSync(CONFIG.OUT_DIR, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: CONFIG.VIEWPORT, deviceScaleFactor: CONFIG.SCALE, reducedMotion: 'reduce' });
  const layout = {};
  const material = {};

  for (const pg of CONFIG.PAGES) {
    const page = await ctx.newPage();
    await page.goto(CONFIG.BASE + pg.path, { waitUntil: 'networkidle' });
    await settle(page);
    const pageH = await page.evaluate(() => document.documentElement.scrollHeight);
    layout[pg.name] = { pageH, elements: {} };
    for (const c of pg.cutouts) {
      const el = page.locator(c.selector).first();
      if (!(await el.count())) {
        console.warn(`! ${pg.name}: no match for ${c.selector}`);
        continue;
      }
      const bad = await el.evaluate(
        (node, forbidden) => forbidden.some((s) => node.closest(s) || node.querySelector(s)),
        CONFIG.FORBIDDEN,
      );
      if (bad) throw new Error(`refusing to capture ${c.name}: contains private section`);
      await el.scrollIntoViewIfNeeded();
      const box = await el.evaluate((n) => {
        const r = n.getBoundingClientRect();
        return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height };
      });
      layout[pg.name].elements[c.name] = box;
      await el.screenshot({ path: path.join(CONFIG.OUT_DIR, `${pg.name}-${c.name}.png`) });
      console.log(`✓ ${pg.name}-${c.name}.png`, Math.round(box.w), 'x', Math.round(box.h));
    }

    if (pg.name === 'home') {
      Object.assign(
        material,
        await page.evaluate(() => {
          const q = (s) => document.querySelector(s);
          const txt = (n) => (n ? n.textContent.replace(/\s+/g, ' ').trim() : null);
          const tokens = {};
          const cs = getComputedStyle(document.documentElement);
          for (const k of ['--navy', '--orange', '--paper', '--grid', '--grid-on-white', '--slate', '--surface-alt', '--text-on-dark-muted', '--ease-out', '--font-display', '--font-body']) {
            tokens[k] = cs.getPropertyValue(k).trim();
          }
          const graph = q('figure.worked svg.graph');
          return {
            source: location.href,
            tokens,
            logoTickPath: q('.logo-tick path')?.getAttribute('d'),
            logoTickViewBox: q('.logo-tick')?.getAttribute('viewBox'),
            scribblePath: q('.hero-copy svg path')?.getAttribute('d') ?? q('svg[preserveAspectRatio="none"] path')?.getAttribute('d'),
            tickPath: q('figure.worked .tick path')?.getAttribute('d'),
            tickViewBox: q('figure.worked .tick')?.getAttribute('viewBox'),
            hero: {
              kicker: txt(q('.hero-copy .eyebrow, .hero-copy .kicker, .hero-copy p')),
              headline: txt(q('.hero-copy h1')),
              stats: [...document.querySelectorAll('.hero .stat, .hero-stats li, .stats li')].map(txt),
            },
            worked: {
              tag: txt(q('figure.worked .tag')),
              course: txt(q('figure.worked .worked-course')),
              question: txt(q('figure.worked .worked-q')),
              lines: [...document.querySelectorAll('figure.worked ol.working li')].map(txt),
              caption: txt(q('figure.worked figcaption')),
              graph: {
                viewBox: graph?.getAttribute('viewBox'),
                region: graph?.querySelector('.graph-region')?.getAttribute('d'),
                axis: graph?.querySelector('.graph-axis')?.getAttribute('d'),
                axisHead: graph?.querySelector('.graph-axis-head')?.getAttribute('d'),
                curve: graph?.querySelector('.graph-curve')?.getAttribute('points'),
                line: ['x1', 'y1', 'x2', 'y2'].map((a) => Number(graph?.querySelector('.graph-line')?.getAttribute(a))),
                guide: graph?.querySelector('.graph-guide')?.getAttribute('d'),
                grid: graph?.querySelector('.graph-grid path')?.getAttribute('d'),
              },
            },
            courses: {
              heading: txt(q('#courses h2')),
              cards: [...document.querySelectorAll('#courses article.course')].map((a) => ({
                years: txt(a.querySelector('.course-top span, .course-top p, .course-top small')),
                name: txt(a.querySelector('h3')),
              })),
            },
            formats: {
              heading: txt(q('#formats h2')),
              groups: txt(q('#formats article.format-feature p')),
            },
            hub: {
              heading: txt(q('#hub h2')),
              kicker: txt(q('#hub .section-head p, #hub .eyebrow')),
              pack: [...document.querySelectorAll('#hub .pack li, #hub .pack .pack-item')].map((li) => ({
                title: txt(li.querySelector('h3, h4, strong, b')),
                body: txt(li.querySelector('p, span:not(:first-child)')),
              })),
            },
            prices: { groupFrom: '$50', note: 'Year 10 small group, 90 min, per student (2027 pricing)' },
            place: 'Marsden Park',
          };
        }),
      );
    }
    if (pg.name === 'hub') {
      material.hubPage = await page.evaluate(() => ({
        source: location.href,
        title: document.querySelector('h1')?.textContent.replace(/\s+/g, ' ').trim(),
        sampleLesson: 'Year 12 Advanced · Integral calculus · Lesson 5 · Areas between curves',
        tabs: [...document.querySelectorAll('[role="tab"], .tabs button, .pack-tabs a')].map((t) => t.textContent.trim()).filter(Boolean),
      }));
    }
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(CONFIG.LAYOUT_JSON, JSON.stringify(layout, null, 2));
  fs.writeFileSync(CONFIG.MATERIAL_JSON, JSON.stringify(material, null, 2));
  console.log('wrote', path.relative(process.cwd(), CONFIG.LAYOUT_JSON), path.relative(process.cwd(), CONFIG.MATERIAL_JSON));
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
