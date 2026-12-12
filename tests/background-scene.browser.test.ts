import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { inflateSync } from 'node:zlib';

import { type Browser, chromium, type Page } from 'playwright-core';

const baseUrl = process.env.PORTFOLIO_BROWSER_URL;

if (!baseUrl) {
  throw new Error('PORTFOLIO_BROWSER_URL is missing. Run npm run test:browser.');
}

const shotDir = path.join(tmpdir(), 'portfolio-background-shots');

interface Raster {
  width: number;
  height: number;
  pixels: Buffer;
}

const paeth = (left: number, up: number, upLeft: number) => {
  const estimate = left + up - upLeft;
  const leftDistance = Math.abs(estimate - left);
  const upDistance = Math.abs(estimate - up);
  const upLeftDistance = Math.abs(estimate - upLeft);

  if (leftDistance <= upDistance && leftDistance <= upLeftDistance) {
    return left;
  }

  if (upDistance <= upLeftDistance) {
    return up;
  }

  return upLeft;
};

const unfilter = (filter: number, row: Buffer, previous: Buffer, channels: number) => {
  const out = Buffer.alloc(row.length);

  for (let index = 0; index < row.length; index += 1) {
    const left = index >= channels ? out[index - channels] : 0;
    const up = previous[index] ?? 0;
    const upLeft = index >= channels ? (previous[index - channels] ?? 0) : 0;
    let value = row[index] ?? 0;

    if (filter === 1) {
      value += left;
    } else if (filter === 2) {
      value += up;
    } else if (filter === 3) {
      value += Math.floor((left + up) / 2);
    } else if (filter === 4) {
      value += paeth(left, up, upLeft);
    }

    out[index] = value & 255;
  }

  return out;
};

const decodePng = (png: Buffer): Raster => {
  let offset = 8;
  let width = 0;
  let height = 0;
  let colorType = 0;
  const idat: Buffer[] = [];

  while (offset < png.length) {
    const length = png.readUInt32BE(offset);
    const type = png.toString('ascii', offset + 4, offset + 8);
    const data = png.subarray(offset + 8, offset + 8 + length);

    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9] ?? 0;
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }

    offset += 12 + length;
  }

  const channels = colorType === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const pixels = Buffer.alloc(width * height * 4);
  let source = 0;
  let previous = Buffer.alloc(stride);

  for (let y = 0; y < height; y += 1) {
    const filter = raw[source] ?? 0;
    source += 1;
    const row = unfilter(filter, raw.subarray(source, source + stride), previous, channels);
    source += stride;
    previous = row;

    for (let x = 0; x < width; x += 1) {
      const from = x * channels;
      const to = (y * width + x) * 4;
      pixels[to] = row[from] ?? 0;
      pixels[to + 1] = row[from + 1] ?? 0;
      pixels[to + 2] = row[from + 2] ?? 0;
      pixels[to + 3] = channels === 4 ? (row[from + 3] ?? 255) : 255;
    }
  }

  return { width, height, pixels };
};

const isSceneInk = (red: number, green: number, blue: number) => {
  const chroma = Math.max(red, green, blue) - Math.min(red, green, blue);

  return chroma >= 18 && blue >= 90 && blue + 8 >= red && blue + 8 >= green;
};

const marginInk = (image: Raster) => {
  let ink = 0;
  let sampled = 0;
  const band = 140;

  for (let y = 160; y < image.height - 80; y += 2) {
    for (const start of [0, image.width - band]) {
      for (let x = start; x < start + band; x += 2) {
        const index = (y * image.width + x) * 4;
        sampled += 1;

        if (
          isSceneInk(
            image.pixels[index] ?? 0,
            image.pixels[index + 1] ?? 0,
            image.pixels[index + 2] ?? 0,
          )
        ) {
          ink += 1;
        }
      }
    }
  }

  return { ink, sampled };
};

const marginDelta = (first: Raster, second: Raster) => {
  let changed = 0;
  const band = 140;

  for (let y = 160; y < first.height - 80; y += 2) {
    for (const start of [0, first.width - band]) {
      for (let x = start; x < start + band; x += 2) {
        const index = (y * first.width + x) * 4;
        const distance =
          Math.abs((first.pixels[index] ?? 0) - (second.pixels[index] ?? 0)) +
          Math.abs((first.pixels[index + 1] ?? 0) - (second.pixels[index + 1] ?? 0)) +
          Math.abs((first.pixels[index + 2] ?? 0) - (second.pixels[index + 2] ?? 0));

        if (distance > 24) {
          changed += 1;
        }
      }
    }
  }

  return changed;
};

const launchBrowser = async () => {
  for (const channel of ['chrome', 'msedge'] as const) {
    try {
      return await chromium.launch({ channel, headless: true });
    } catch {
      // Try the other installed browser.
    }
  }

  throw new Error('Chrome or Edge is required for the background check');
};

let browser: Browser;

before(async () => {
  mkdirSync(shotDir, { recursive: true });
  browser = await launchBrowser();
});

after(async () => {
  await browser.close();
});

const openHome = async (theme: 'light' | 'dark', reducedMotion: boolean) => {
  const context = await browser.newContext({
    viewport: { width: 1600, height: 900 },
    reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
  });

  await context.addInitScript((savedTheme) => {
    localStorage.setItem('theme', savedTheme);
  }, theme);

  const page = await context.newPage();
  await page.goto(baseUrl, { waitUntil: 'load' });
  await page.waitForSelector('canvas', { timeout: 20_000 });
  await page.waitForFunction(() => {
    const canvas = document.querySelector('canvas');
    return Boolean(canvas && canvas.width > 0 && canvas.height > 0);
  });
  await page.waitForTimeout(900);

  return { context, page };
};

const sceneFacts = async (page: Page) => {
  const facts = await page.evaluate(() => ({
    theme: document.documentElement.getAttribute('data-theme'),
    canvasCount: document.querySelectorAll('canvas').length,
    sparseGrid: document.querySelectorAll('svg[viewBox="0 0 1200 800"]').length,
  }));

  assert.equal(facts.canvasCount >= 1, true, 'sci-fi canvas missing');
  assert.equal(facts.sparseGrid, 0, 'sparse CSS grid is still mounted');

  return facts.theme;
};

const shoot = async (page: Page, name: string) => {
  const file = path.join(shotDir, name);
  const png = await page.screenshot({ path: file, type: 'png' });

  return { file, image: decodePng(png) };
};

test('home shows the sci-fi scene in dark and light, and privacy still has the canvas', async () => {
  const dark = await openHome('dark', false);

  try {
    assert.equal(await sceneFacts(dark.page), 'dark');
    const first = await shoot(dark.page, 'home-dark-a.png');
    await dark.page.waitForTimeout(1200);
    const second = await shoot(dark.page, 'home-dark-b.png');
    const darkInk = marginInk(first.image);
    const darkMotion = marginDelta(first.image, second.image);

    assert.ok(darkInk.ink > 40, `dark scene ink ${darkInk.ink} of ${darkInk.sampled}`);
    assert.ok(darkMotion > 20, `dark scene motion ${darkMotion}`);

    await dark.page.getByRole('link', { name: 'Privacy Policy' }).first().click();
    await dark.page.waitForURL('**/privacy');
    await dark.page.getByRole('heading', { name: 'Privacy Policy', level: 1 }).waitFor();
    await sceneFacts(dark.page);
  } finally {
    await dark.context.close();
  }

  const light = await openHome('light', false);

  try {
    assert.equal(await sceneFacts(light.page), 'light');
    const shot = await shoot(light.page, 'home-light.png');
    const lightInk = marginInk(shot.image);

    assert.ok(lightInk.ink > 40, `light scene ink ${lightInk.ink} of ${lightInk.sampled}`);
  } finally {
    await light.context.close();
  }
});

test('reduced motion keeps a still frame of the same scene', async () => {
  const still = await openHome('dark', true);

  try {
    assert.equal(await sceneFacts(still.page), 'dark');
    const first = await shoot(still.page, 'home-reduced-a.png');
    await still.page.waitForTimeout(1200);
    const second = await shoot(still.page, 'home-reduced-b.png');
    const ink = marginInk(first.image);
    const motion = marginDelta(first.image, second.image);

    assert.ok(ink.ink > 40, `reduced-motion scene ink ${ink.ink} of ${ink.sampled}`);
    assert.ok(motion < 25, `reduced-motion scene still moved ${motion}`);
  } finally {
    await still.context.close();
  }
});

const markStrength = (image: Raster, theme: 'light' | 'dark') => {
  let strong = 0;
  let faded = 0;

  for (let index = 0; index < image.width * image.height; index += 1) {
    const offset = index * 4;
    const red = image.pixels[offset] ?? 0;
    const green = image.pixels[offset + 1] ?? 0;
    const blue = image.pixels[offset + 2] ?? 0;
    const alpha = image.pixels[offset + 3] ?? 0;

    if (alpha < 200) {
      continue;
    }

    const full =
      theme === 'dark'
        ? red > 230 && green > 230 && blue > 230
        : red < 30 && green < 30 && blue < 30;
    const gray =
      Math.abs(red - 168) < 24 && Math.abs(green - 168) < 24 && Math.abs(blue - 168) < 24;

    if (full) {
      strong += 1;
    }

    if (gray) {
      faded += 1;
    }
  }

  return { strong, faded };
};

test('consulting monogram is sharp and Opteryx is the next experience entry', async () => {
  for (const theme of ['dark', 'light'] as const) {
    const home = await openHome(theme, true);

    try {
      const experience = home.page.locator('section').filter({
        has: home.page.getByRole('heading', { name: 'Work Experience' }),
      });
      await experience.scrollIntoViewIfNeeded();
      const text = await experience.evaluate((element) => element.textContent ?? '');
      const order = [
        'Independent Consulting',
        'Opteryx',
        'Equaleyes',
        'Margento',
        'Direct4.me',
      ].map((name) => text.indexOf(name));

      assert.deepEqual(
        order,
        [...order].sort((left, right) => left - right),
      );
      assert.equal(
        order.every((index) => index >= 0),
        true,
      );
      assert.equal(text.slice(order[0], order[1]).includes('Opteryx'), false);

      const opteryx = experience.locator('article').filter({ hasText: 'Opteryx' }).first();
      assert.equal(await opteryx.locator('a').count(), 0);
      assert.equal(await opteryx.locator('img').count(), 0);
      assert.match(await opteryx.innerText(), /San Francisco/);
      assert.match(await opteryx.innerText(), /independent consultant/i);
      assert.match(await opteryx.innerText(), /other clients/i);

      const mark = experience.locator('[data-mark="monogram"]').first();
      const box = await mark.boundingBox();

      assert.ok(box);
      assert.ok(box.width / box.height > 1.2, `monogram ratio ${box.width / box.height}`);

      const frame = await mark.evaluate((element) => {
        const parent = element.parentElement;
        const parentStyle = parent ? getComputedStyle(parent) : null;
        const style = getComputedStyle(element);

        return {
          opacity: style.opacity,
          radius: style.borderRadius,
          overflow: parentStyle?.overflow ?? '',
        };
      });

      assert.equal(frame.opacity, '1');
      assert.equal(frame.overflow, 'visible');
      assert.equal(frame.radius, '0px');

      const shot = await mark.screenshot({
        path: path.join(shotDir, `consulting-mark-${theme}.png`),
        type: 'png',
      });
      const ink = markStrength(decodePng(shot), theme);

      assert.ok(ink.strong > 40, `${theme} monogram ink ${ink.strong}`);
      assert.ok(ink.faded < ink.strong / 4, `${theme} monogram still faded ${ink.faded}`);
    } finally {
      await home.context.close();
    }
  }
});

const heroPortrait = (page: Page) => page.locator('img[alt="Portrait of Rene Krajnc"]');

const openHero = async (theme: 'light' | 'dark', width: number, height: number) => {
  const context = await browser.newContext({
    viewport: { width, height },
    reducedMotion: 'reduce',
  });

  await context.addInitScript((savedTheme) => {
    localStorage.setItem('theme', savedTheme);
    localStorage.setItem('cookie-consent-v1', 'accepted');
  }, theme);

  const page = await context.newPage();
  await page.goto(baseUrl, { waitUntil: 'load' });
  await page.locator('h1').waitFor();
  await page.waitForSelector('canvas');
  await heroPortrait(page).waitFor();

  return { context, page };
};

test('homepage sections stay in order and a phone reaches the H1', async () => {
  const desktop = await openHome('dark', true);

  try {
    const headings = await desktop.page.locator('main h1, main h2').evaluateAll((nodes) =>
      nodes.map((node) => ({
        tag: node.tagName,
        text: (node.textContent ?? '').trim(),
      })),
    );

    assert.deepEqual(headings, [
      { tag: 'H1', text: 'Rene Krajnc' },
      { tag: 'H2', text: 'Capabilities' },
      { tag: 'H2', text: 'Work Experience' },
      { tag: 'H2', text: 'Selected work' },
      { tag: 'H2', text: 'About Me' },
      { tag: 'H2', text: 'Contact' },
    ]);
    assert.equal(
      await desktop.page.locator('main h2').filter({ hasText: 'Tech Stack' }).count(),
      0,
    );

    const selected = desktop.page.locator('section').filter({
      has: desktop.page.getByRole('heading', { name: 'Selected work', exact: true }),
    });
    const selectedText = await selected.innerText();

    assert.equal(selectedText.includes('Challenges'), false);
    assert.equal(selectedText.includes('Key Features'), false);
    assert.equal(await selected.locator('img').count(), 1);
    await sceneFacts(desktop.page);

    const name = await desktop.page.locator('h1').boundingBox();
    const portrait = await heroPortrait(desktop.page).boundingBox();

    assert.ok(name);
    assert.ok(portrait);
    assert.ok(name.y + name.height < 900, `desktop H1 bottom ${name.y + name.height}`);
    assert.ok(name.y < portrait.y + portrait.height);
  } finally {
    await desktop.context.close();
  }
});

test('a phone shows the name, title, support, and primary action before the photograph', async () => {
  for (const theme of ['dark', 'light'] as const) {
    for (const height of [844, 640]) {
      const phone = await openHero(theme, 390, height);

      try {
        assert.equal(await sceneFacts(phone.page), theme);

        const boxes = {
          name: await phone.page.locator('h1').boundingBox(),
          title: await phone.page
            .getByText('Senior Frontend Engineer · Independent Consultant')
            .boundingBox(),
          support: await phone.page.getByText('international product teams deliver').boundingBox(),
          action: await phone.page.getByRole('link', { name: 'Get in touch' }).boundingBox(),
          portrait: await heroPortrait(phone.page).boundingBox(),
        };

        for (const key of ['name', 'title', 'support', 'action'] as const) {
          const box = boxes[key];
          assert.ok(box, `${theme} ${height} ${key} is missing`);
          assert.ok(
            box.y + box.height <= height,
            `${theme} ${height} ${key} ends at ${box.y + box.height}`,
          );
        }

        assert.ok(boxes.portrait);
        assert.ok(boxes.name);
        assert.ok(
          boxes.portrait.y >= boxes.name.y,
          `${theme} ${height} photograph is above the name`,
        );

        const visiblePortrait = Math.max(
          0,
          Math.min(boxes.portrait.y + boxes.portrait.height, height) -
            Math.max(boxes.portrait.y, 0),
        );
        assert.ok(
          visiblePortrait < height * 0.45,
          `${theme} ${height} photograph fills ${visiblePortrait}px`,
        );

        const hero = phone.page.locator('main section').first();
        const contact = hero.getByRole('link', { name: 'Get in touch' });
        const projects = hero.getByRole('link', { name: 'View selected work' });
        const cv = hero.getByRole('link', { name: 'Download CV' });

        for (const action of [contact, projects, cv]) {
          assert.equal(await action.evaluate((element) => element.tagName), 'A');
          assert.equal(await action.locator('a, button').count(), 0);
        }

        const sources = await phone.page.locator('img').evaluateAll((nodes) =>
          nodes.map((node) => {
            if (!(node instanceof HTMLImageElement)) {
              return '';
            }

            return `${node.getAttribute('src') ?? ''} ${node.getAttribute('srcset') ?? ''} ${node.currentSrc}`;
          }),
        );
        assert.equal(
          sources.some((source) => source.includes('rene-anime')),
          false,
        );
        assert.equal(
          await phone.page.locator('link[rel="preload"][href*="rene-anime"]').count(),
          0,
        );

        const heroText = await phone.page.locator('main section').first().innerText();
        assert.equal(heroText.includes('Opteryx'), false);
        assert.equal(heroText.includes('Frontend Level'), false);
        assert.equal(heroText.includes('B2B SaaS'), false);
        assert.match(heroText, /B2B product experience/);
        assert.match(heroText, /\d+\+ years of experience/);
      } finally {
        await phone.context.close();
      }
    }
  }
});

test('capabilities, role headings, and selected work stay distinct and short', async () => {
  const home = await openHome('dark', true);

  try {
    const capabilities = home.page.locator('section').filter({
      has: home.page.getByRole('heading', { name: 'Capabilities', exact: true }),
    });
    const capabilityTitles = await capabilities
      .locator('h3')
      .evaluateAll((nodes) => nodes.map((node) => (node.textContent ?? '').trim()));
    assert.deepEqual(capabilityTitles, [
      'Frontend Architecture',
      'Engineering Ownership',
      'Engineering Quality',
      'AI-Augmented Engineering',
    ]);
    assert.equal(new Set(capabilityTitles).size, capabilityTitles.length);

    const capabilityBoxes = await capabilities.locator('article').evaluateAll((nodes) =>
      nodes.map((node) => {
        const box = node.getBoundingClientRect();
        return { x: box.x, y: box.y };
      }),
    );
    assert.equal(capabilityBoxes.length, 4);
    assert.ok(
      capabilityBoxes.every((box) => Math.abs(box.y - capabilityBoxes[0].y) < 8),
      'desktop capabilities are not one row',
    );

    const experience = home.page.locator('section').filter({
      has: home.page.getByRole('heading', { name: 'Work Experience', exact: true }),
    });
    const headingCounts = await experience
      .locator('article')
      .evaluateAll((nodes) => nodes.map((node) => node.querySelectorAll('h3').length));
    assert.deepEqual(headingCounts, [1, 1, 1, 1, 1]);
    const experienceText = await experience.evaluate((element) => element.textContent ?? '');
    const companies = [
      'Independent Consulting',
      'Opteryx',
      'Equaleyes',
      'Margento',
      'Direct4.me',
    ].map((name) => experienceText.indexOf(name));
    assert.deepEqual(
      companies,
      [...companies].sort((left, right) => left - right),
    );
    assert.equal(
      companies.every((index) => index >= 0),
      true,
    );

    const selected = home.page.locator('section').filter({
      has: home.page.getByRole('heading', { name: 'Selected work', exact: true }),
    });
    const selectedText = await selected.innerText();
    assert.equal(await selected.locator('h3').count(), 1);
    assert.equal(await selected.locator('img').count(), 1);
    assert.equal(selectedText.includes('not a product with customers'), false);
    assert.equal(selectedText.includes('Key Features'), false);
    assert.equal(selectedText.includes('Challenges'), false);
    const projects = selected.getByRole('link', { name: 'Projects' });
    assert.match((await projects.getAttribute('href')) ?? '', /\/projects$/);
  } finally {
    await home.context.close();
  }

  const phone = await openHero('dark', 390, 844);

  try {
    const stacked = await phone.page
      .locator('section')
      .filter({ has: phone.page.getByRole('heading', { name: 'Capabilities', exact: true }) })
      .locator('article')
      .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().y));
    assert.equal(stacked.length, 4);
    assert.ok(
      stacked.every((top, index) => index === 0 || top > stacked[index - 1]),
      `capabilities did not stack: ${stacked.join(', ')}`,
    );
  } finally {
    await phone.context.close();
  }
});

test('the about block groups skills and the contact band shows the email', async () => {
  const home = await openHome('dark', true);

  try {
    await sceneFacts(home.page);

    const about = home.page.locator('section').filter({
      has: home.page.getByRole('heading', { name: 'About Me', exact: true }),
    });
    const aboutText = await about.innerText();
    assert.match(aboutText, /senior frontend engineer and independent consultant/i);
    assert.match(aboutText, /Military service taught me/);
    assert.match(aboutText, /AI coding agents/);
    assert.equal(aboutText.includes('years of service'), false);

    const groups = await about
      .locator('h4')
      .evaluateAll((nodes) => nodes.map((node) => (node.textContent ?? '').trim()));
    assert.deepEqual(groups, ['Core', 'Interface', 'Integration', 'Delivery', 'Supporting tools']);
    assert.equal(aboutText.split('React').length, 2);

    const contact = home.page.locator('section').filter({
      has: home.page.getByRole('heading', { name: 'Contact', exact: true }),
    });
    const email = contact.getByText('info@renekrajnc.com');
    assert.equal(await email.count(), 1);
    assert.equal(await contact.locator('form, input, textarea').count(), 0);

    const contactLink = contact.getByRole('link', { name: 'Contact' });
    assert.equal(await contactLink.evaluate((element) => element.tagName), 'A');
    assert.match((await contactLink.getAttribute('href')) ?? '', /\/contact$/);
    assert.match(
      (await contact.getByRole('link', { name: 'LinkedIn' }).getAttribute('href')) ?? '',
      /linkedin\.com/,
    );
    assert.equal(await contact.getByRole('link', { name: 'Download CV' }).count(), 1);
    assert.equal(await home.page.locator('a[href*="facebook"]').count(), 0);
  } finally {
    await home.context.close();
  }
});

const openPath = async (
  path: string,
  width: number,
  height: number,
  theme: 'dark' | 'light' = 'dark',
) => {
  const context = await browser.newContext({
    viewport: { width, height },
    reducedMotion: 'reduce',
  });

  await context.addInitScript((savedTheme) => {
    localStorage.setItem('theme', savedTheme);
    localStorage.setItem('cookie-consent-v1', 'accepted');
  }, theme);

  const page = await context.newPage();
  await page.goto(`${baseUrl}${path}`, { waitUntil: 'load' });

  return { context, page };
};

test('projects lead with the overview and the carousel stays put', async () => {
  const projects = await openPath('/projects', 1280, 900);

  try {
    await projects.page.waitForSelector('canvas', { timeout: 20_000 });
    assert.equal((await projects.page.locator('canvas').count()) > 0, true);
    const text = await projects.page.locator('main').evaluate((node) => node.textContent ?? '');
    const overview = text.indexOf('personal demonstration, not a product with customers');
    const decisions = text.indexOf('Challenges & Decisions');
    assert.ok(overview >= 0 && decisions > overview);

    const gallery = projects.page.getByRole('region', { name: 'Screenshot gallery' });
    assert.equal(await gallery.count(), 1);
    const decisionsBox = await projects.page
      .getByRole('heading', { name: 'Challenges & Decisions' })
      .boundingBox();
    const galleryBox = await gallery.boundingBox();
    assert.ok(decisionsBox && galleryBox && decisionsBox.y < galleryBox.y);
    assert.equal(await projects.page.getByRole('heading', { name: 'Key Features' }).count(), 0);
    assert.equal(text.includes('Per-project Kanban board powered by @dnd-kit'), false);

    const before = await gallery
      .locator('[aria-current="true"]')
      .first()
      .getAttribute('aria-label');
    await projects.page.waitForTimeout(5600);
    assert.equal(
      await gallery.locator('[aria-current="true"]').first().getAttribute('aria-label'),
      before,
    );
  } finally {
    await projects.context.close();
  }
});

test('the contact page shows the email in the first person and fits near 480px', async () => {
  const contact = await openPath('/contact', 480, 900);

  try {
    const text = await contact.page.locator('main').innerText();
    assert.match(text, /Open to future collaborations/);
    assert.match(text, /write to me by email/);
    assert.equal(text.includes('We will'), false);
    assert.equal(text.includes('immediately'), false);
    assert.equal(await contact.page.getByText('info@renekrajnc.com').count(), 1);
    assert.match(
      (await contact.page.getByRole('link', { name: 'GitHub' }).getAttribute('href')) ?? '',
      /github\.com/,
    );
    assert.match(
      (await contact.page.getByRole('link', { name: 'LinkedIn' }).getAttribute('href')) ?? '',
      /linkedin\.com/,
    );
    assert.equal(await contact.page.getByRole('link', { name: 'Download CV' }).count(), 1);
    assert.equal(await contact.page.locator('img[alt="Portrait of Rene Krajnc"]').count(), 1);
    assert.equal(await contact.page.locator('a[href*="facebook"]').count(), 0);
    const overflow = await contact.page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    );
    assert.equal(overflow, true);
  } finally {
    await contact.context.close();
  }
});

test('the contact portrait stays inside the card on a desktop', async () => {
  const sourceRatio = 708 / 593;

  for (const theme of ['dark', 'light'] as const) {
    for (const path of ['/contact', '/de/contact', '/sl/contact']) {
      for (const width of [1100, 1280, 1440]) {
        const contact = await openPath(path, width, 900, theme);

        try {
          const fit = await contact.page.evaluate(() => {
            const image = document.querySelector('img[src*="rene-profile"]');
            const card = image?.closest('aside');
            if (!(image instanceof HTMLImageElement) || !card) {
              return null;
            }

            const imageBox = image.getBoundingClientRect();
            const cardBox = card.getBoundingClientRect();

            return {
              inside:
                imageBox.left >= cardBox.left - 1 &&
                imageBox.top >= cardBox.top - 1 &&
                imageBox.right <= cardBox.right + 1 &&
                imageBox.bottom <= cardBox.bottom + 1,
              ratio: imageBox.width / imageBox.height,
              width: imageBox.width,
            };
          });

          assert.ok(fit, `${theme} ${path} ${width}`);
          assert.equal(fit.inside, true, `${theme} ${path} ${width}`);
          assert.ok(
            Math.abs(fit.ratio - sourceRatio) < 0.08,
            `${theme} ${path} ${width} ratio ${fit.ratio}`,
          );
          assert.ok(
            fit.width >= 100 && fit.width <= 180,
            `${theme} ${path} ${width} width ${fit.width}`,
          );
        } finally {
          await contact.context.close();
        }
      }
    }
  }
});
