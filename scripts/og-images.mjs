#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Renders the social preview (Open Graph) images, 1200x630.
//
//   node scripts/og-images.mjs            TUI: choose images, render
//   node scripts/og-images.mjs --plain    render all, plain output (also the default without a terminal)
//     --out <dir>       write below <dir> instead of the repository (for a preview)
//     --browser <path>  Chrome, Chromium or Edge executable (or CHROME_PATH)
//
// Statistics are read from the landing pages (mkdocs/docs/index.{en,ko}.md), so edit the numbers there
// and rerun. Fonts come from the `pretendard` package, the logo from public/brand. Rendering uses an
// installed Chromium-based browser over the DevTools protocol; no extra npm package.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const WIDTH = 1200;
const HEIGHT = 630;
const DOMAIN = 'lawlean.isaack.dev';

// ---- statistics: the landing pages are the source of truth ----------------------------------------

// Page labels under each number; a changed label is reported instead of guessed.
const LABELS = {
  en: {
    statutes: 'laws and rules (1,766 Acts)', articles: 'article headings (about 195,800 not deleted)', refs: 'references between laws',
    cycle: 'laws in one citation cycle (estimate, 95%: 2,226 to 2,295)',
    broken: 'references to deleted or non-existent articles in the text in force (95%: 790 to 1,290)',
    terms: 'terms defined differently across laws (95%: 436 to 736)',
  },
  ko: {
    statutes: '법령·규칙 (법률 1,766)', articles: '조문 표제 (삭제되지 않은 것 약 195,800)', refs: '법령 사이의 참조',
    cycle: '하나의 순환에 묶인 법령 (추정, 95% 구간 2,226~2,295)',
    broken: '삭제되었거나 존재하지 않는 조문을 가리키는 참조 (시행 본문, 95% 구간 790~1,290)',
    terms: '법령마다 다르게 정의된 용어 (95% 구간 436~736)',
  },
};

async function stats(lang) {
  const file = `mkdocs/docs/index.${lang}.md`;
  const text = await readFile(path.join(ROOT, file), 'utf8');
  const found = new Map([...text.matchAll(/<b>([^<]+)<\/b><span>([^<]+)<\/span><\/(?:div|a)>/g)].map((m) => [m[2], m[1]]));
  return Object.fromEntries(Object.entries(LABELS[lang]).map(([key, label]) => {
    if (!found.has(label)) throw new Error(`${file}: no number labelled "${label}" (see LABELS in scripts/og-images.mjs)`);
    return [key, found.get(label)];
  }));
}

// ---- card text ------------------------------------------------------------------------------------

const CARDS = {
  en: {
    main: (s) => ({
      title: ['Korean statutes', 'as checkable logic'],
      sub: `Parsing, cross-referencing and formalizing ${s.statutes} Korean laws and rules in Lean 4.`,
      stats: [[s.statutes, 'laws and rules'], [s.articles, 'article headings'], [s.refs, 'references between laws']],
    }),
    analysis: (s) => ({
      section: 'Analysis',
      title: [`${s.statutes} Korean laws and rules,`, 'analysed by rule'],
      sub: 'Repealed laws still cited, hidden Civil Act dependence, conflicting definitions.',
      stats: [[s.broken, 'broken references (checked)'], [s.terms, 'conflicting terms (checked)'], [s.cycle, 'laws in one cycle (est.)']],
    }),
  },
  ko: {
    main: (s) => ({
      title: ['대한민국 법령을', '검증 가능한 논리로'],
      sub: `법령·규칙 ${s.statutes}건을 연결하고 검사하고 Lean 4로 옮기는 작업`,
      stats: [[s.statutes, '법령·규칙'], [s.articles, '조문 표제'], [s.refs, '법령 사이의 참조']],
    }),
    analysis: (s) => ({
      section: '분석',
      title: [`법령·규칙 ${s.statutes}건,`, '규칙으로 분석한 결과'],
      sub: '사라진 법령 인용, 인용하지 않은 민법 의존, 법령마다 다른 정의',
      stats: [[s.broken, '깨진 참조(검증)'], [s.terms, '정의가 다른 용어(검증)'], [s.cycle, '순환에 묶인 법령(추정)']],
    }),
  },
};

const IMAGES = ['en', 'ko'].flatMap((lang) => [
  { id: `og-${lang}`, lang, kind: 'main', files: [`mkdocs/docs/assets/og-${lang}.png`, `public/og-${lang}.png`] },
  { id: `og-analysis-${lang}`, lang, kind: 'analysis', files: [`mkdocs/docs/assets/og-analysis-${lang}.png`] },
]).sort((a, b) => a.kind.localeCompare(b.kind) * -1);

// ---- drawing --------------------------------------------------------------------------------------

const WEIGHTS = { Regular: 400, Medium: 500, SemiBold: 600, Bold: 700, ExtraBold: 800 };

const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const dataUrl = async (file, type) => `data:${type};base64,${(await readFile(path.join(ROOT, file))).toString('base64')}`;

async function assets() {
  const faces = await Promise.all(Object.entries(WEIGHTS).map(async ([name, weight]) => {
    const url = await dataUrl(`node_modules/pretendard/dist/web/static/woff2/Pretendard-${name}.woff2`, 'font/woff2');
    return `@font-face{font-family:OG;font-weight:${weight};src:url(${url}) format("woff2")}`;
  }));
  return { fonts: faces.join('\n'), logo: await dataUrl('public/brand/lawlean-logo-horizontal.svg', 'image/svg+xml') };
}

function html(card, lang, { fonts, logo }) {
  return `<!doctype html><html lang="${lang}"><meta charset="utf-8"><style>
${fonts}
*{margin:0;padding:0;box-sizing:border-box}
body{width:${WIDTH}px;height:${HEIGHT}px;overflow:hidden;background:#fff;color:#111;font-family:OG;position:relative;
  -webkit-font-smoothing:antialiased}
div,img{position:absolute;white-space:nowrap}
.logo{left:84px;top:63px;height:34px}
.section{left:231px;top:72px;font-size:26px;line-height:32px;font-weight:600;color:#555}
.domain{right:84px;top:74px;font-size:21.7px;line-height:30px;font-weight:500;color:#9ca3af}
.title{left:84px;top:158.5px;font-size:72px;line-height:86.4px;font-weight:800;letter-spacing:-.025em}
html[lang=ko] .title{letter-spacing:-.005em}
.title span{display:block;color:#6b7280}
.sub{left:84px;top:358px;font-size:27.4px;line-height:40px;color:#4b5563}
.rule{left:84px;top:467px;width:1032px;height:2px;background:#111}
.stats{left:84px;top:492px;display:flex;gap:65px}
.stats div{position:static}
.stats b{display:block;font-size:34px;line-height:42px;font-weight:800;font-variant-numeric:tabular-nums}
.stats i{display:block;font-size:20px;line-height:24px;font-style:normal;color:#6b7280}
</style><body>
<img class="logo" src="${logo}" alt="">
${card.section ? `<div class="section">· ${esc(card.section)}</div>` : ''}
<div class="domain">${DOMAIN}</div>
<div class="title">${esc(card.title[0])}<span>${esc(card.title[1])}</span></div>
<div class="sub">${esc(card.sub)}</div>
<div class="rule"></div>
<div class="stats">${card.stats.map(([n, label]) => `<div><b>${esc(n)}</b><i>${esc(label)}</i></div>`).join('')}</div>
</body></html>`;
}

// ---- browser (DevTools protocol) ------------------------------------------------------------------

function findBrowser(given) {
  const env = process.env;
  const windows = [env.ProgramFiles, env['ProgramFiles(x86)'], env.LOCALAPPDATA].filter(Boolean)
    .flatMap((base) => ['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe']
      .map((p) => path.join(base, p)));
  const mac = ['Google Chrome', 'Chromium', 'Microsoft Edge'].map((n) => `/Applications/${n}.app/Contents/MacOS/${n}`);
  const unix = (env.PATH ?? '').split(path.delimiter)
    .flatMap((dir) => ['google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge'].map((n) => path.join(dir, n)));
  const found = given ?? env.CHROME_PATH ?? [...windows, ...mac, ...unix].find((p) => existsSync(p));
  if (!found || !existsSync(found)) throw new Error('No Chrome, Chromium or Edge found; pass --browser <path> or set CHROME_PATH');
  return found;
}

async function openBrowser(executable) {
  const profile = await mkdtemp(path.join(tmpdir(), 'og-browser-'));
  const child = spawn(executable, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
    '--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none', 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const exited = new Promise((resolve) => child.once('exit', resolve));
  const endpoint = await new Promise((resolve, reject) => {
    let log = '';
    child.once('error', reject);
    child.once('exit', (code) => reject(new Error(`browser exited (${code}) before it was ready`)));
    child.stderr.on('data', (chunk) => {
      log += chunk;
      const m = log.match(/DevTools listening on (\S+)/);
      if (m) resolve(m[1]);
    });
  });
  const socket = new WebSocket(endpoint);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = () => reject(new Error('cannot connect to the browser')); });
  const pending = new Map();
  let next = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    const call = pending.get(message.id);
    if (!call) return;
    pending.delete(message.id);
    if (message.error) call.reject(new Error(message.error.message));
    else call.resolve(message.result);
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    pending.set(++next, { resolve, reject });
    socket.send(JSON.stringify({ id: next, method, params, sessionId }));
  });

  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false }, sessionId);
  const { frameTree } = await send('Page.getFrameTree', {}, sessionId);

  return {
    async shoot(markup) {
      await send('Page.setDocumentContent', { frameId: frameTree.frame.id, html: markup }, sessionId);
      // Load every face and the logo before the capture; report text that does not fit.
      const { result, exceptionDetails } = await send('Runtime.evaluate', {
        awaitPromise: true, returnByValue: true,
        expression: `(async () => {
          await Promise.all([...document.fonts].map((f) => f.load()));
          await document.fonts.ready;
          await Promise.all([...document.images].map((i) => i.decode()));
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          return [...document.querySelectorAll('.title, .sub, .stats')]
            .filter((e) => e.getBoundingClientRect().right > ${WIDTH - 84}).map((e) => e.className);
        })()`,
      }, sessionId);
      if (exceptionDetails) throw new Error(`page error: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`);
      if (result.value.length) throw new Error(`text wider than the card: ${result.value.join(', ')}`);
      const { data } = await send('Page.captureScreenshot', { format: 'png' }, sessionId);
      return Buffer.from(data, 'base64');
    },
    async close() {
      await send('Browser.close').catch(() => {});
      socket.close();
      await exited;
      await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
    },
  };
}

async function render(images, options, log) {
  const shared = await assets();
  const numbers = { en: await stats('en'), ko: await stats('ko') };
  const browser = await openBrowser(findBrowser(options.browser));
  try {
    for (const image of images) {
      const card = CARDS[image.lang][image.kind](numbers[image.lang]);
      const png = await browser.shoot(html(card, image.lang, shared));
      for (const file of image.files) {
        const target = path.resolve(options.out ?? ROOT, file);
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, png);
        log(`wrote ${file}  (${card.stats.map(([n, label]) => `${n} ${label}`).join(', ')})`);
      }
    }
  } finally {
    await browser.close();
  }
}

// ---- terminal UI ----------------------------------------------------------------------------------

async function choose() {
  const numbers = { en: await stats('en'), ko: await stats('ko') };
  const selected = new Set(IMAGES.keys());
  let cursor = 0;
  let drawn = 0;
  const draw = () => {
    const lines = [
      'Social preview images, 1200x630. Numbers from mkdocs/docs/index.{en,ko}.md',
      '',
      ...IMAGES.map((image, i) => {
        const card = CARDS[image.lang][image.kind](numbers[image.lang]);
        return `${i === cursor ? '>' : ' '} [${selected.has(i) ? 'x' : ' '}] ${image.id.padEnd(16)} ${card.stats.map(([n]) => n).join(' / ')}`;
      }),
      '',
      'up/down move, space toggle, a all/none, enter render, q quit',
    ];
    if (drawn) process.stdout.write(`\x1b[${drawn}A\x1b[0J`);
    process.stdout.write(`${lines.join('\n')}\n`);
    drawn = lines.length;
  };
  readline.emitKeypressEvents(process.stdin);
  process.stdin.setRawMode(true);
  process.stdin.resume();
  draw();
  return new Promise((resolve) => {
    const onKey = (_, key) => {
      const done = (value) => {
        process.stdin.off('keypress', onKey);
        process.stdin.setRawMode(false);
        process.stdin.pause();
        resolve(value);
      };
      if (key.name === 'q' || key.name === 'escape' || (key.ctrl && key.name === 'c')) return done([]);
      if (key.name === 'return') return done(IMAGES.filter((_, i) => selected.has(i)));
      if (key.name === 'up') cursor = (cursor + IMAGES.length - 1) % IMAGES.length;
      if (key.name === 'down') cursor = (cursor + 1) % IMAGES.length;
      if (key.name === 'space' && !selected.delete(cursor)) selected.add(cursor);
      if (key.name === 'a') {
        if (selected.size === IMAGES.length) selected.clear();
        else IMAGES.forEach((_, i) => selected.add(i));
      }
      draw();
    };
    process.stdin.on('keypress', onKey);
  });
}

try {
  const { values } = parseArgs({ options: { plain: { type: 'boolean' }, out: { type: 'string' }, browser: { type: 'string' } } });
  const images = values.plain || !process.stdin.isTTY || !process.stdout.isTTY ? IMAGES : await choose();
  if (images.length) await render(images, values, console.log);
  else console.log('nothing rendered');
} catch (error) {
  console.error(`og-images: ${error.message}`);
  process.exitCode = 1;
}
