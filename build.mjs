#!/usr/bin/env node
/**
 * Multi-Pet Codex Desktop Pet v2 Builder & Pixel Validator
 *
 * Usage:
 *   node build.mjs                  # builds all pets (joker-bear + mimi-bee)
 *   node build.mjs --pet mimi-bee   # builds a specific pet
 *   node build.mjs --pet joker-bear --id joker-bear-v3
 */
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = path.join(ROOT, 'assets');
const DEBUG_DIR = path.join(ROOT, 'debug');
const CHROME_BIN = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const PET_CATALOG = {
  'joker-bear': {
    displayName: 'Joker Bear (自嘲熊)',
    description: 'Nagano Joke Bear (自嘲熊) with plush round head, sunglasses strut, crying puddle, and thumbs-up.',
    assetPrefix: '', // keeps existing assets/preview-*.png filenames for joker-bear
  },
  'mimi-bee': {
    displayName: '小蜜蜂蜜蜜 (Mimi Bee)',
    description: 'Chubby crayon-style honey bee Mimi (小蜜蜂蜜蜜) with cloud collar, buzzing wings, burger munching, and glowing hearts.',
    assetPrefix: 'mimi-bee-',
  },
};

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

function getArg(flag) {
  const idx = process.argv.indexOf(flag);
  return (idx !== -1 && process.argv[idx + 1]) ? process.argv[idx + 1] : null;
}

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      try {
        const cleanPath = (req.url || '/').split('?')[0];
        const rel = cleanPath === '/' ? 'preview.html' : cleanPath.replace(/^\/+/, '');
        const full = path.resolve(ROOT, rel);
        if (!full.startsWith(ROOT)) {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }
        const data = await fs.readFile(full);
        const ext = path.extname(full);
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        res.end(data);
      } catch {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function waitForDevTools(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const resp = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (resp.ok) {
        const targets = await resp.json();
        const page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Timed out waiting for headless Chrome DevTools');
}

function createCDP(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    const pending = new Map();

    ws.addEventListener('open', () => {
      resolve({
        send(method, params = {}) {
          const id = nextId++;
          return new Promise((res, rej) => {
            pending.set(id, { res, rej });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
        close() {
          ws.close();
        },
      });
    });

    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      }
    });

    ws.addEventListener('error', reject);
  });
}

function decodeDataUrl(dataUrl) {
  const comma = dataUrl.indexOf(',');
  return Buffer.from(dataUrl.slice(comma + 1), 'base64');
}

async function buildOnePet(httpPort, petKey, customId) {
  const meta = PET_CATALOG[petKey];
  if (!meta) throw new Error(`Unknown pet "${petKey}". Available: ${Object.keys(PET_CATALOG).join(', ')}`);

  const petId = customId || petKey;
  const spriteFile = petId === petKey ? 'spritesheet.webp' : `spritesheet-${petId}.webp`;
  const outDir = path.join(ROOT, 'pets', petId);
  await fs.mkdir(outDir, { recursive: true });
  await fs.mkdir(ASSETS_DIR, { recursive: true });
  await fs.mkdir(DEBUG_DIR, { recursive: true });

  const cdpPort = 19222 + Math.floor(Math.random() * 1000);
  const tmpProfile = await fs.mkdtemp(path.join(os.tmpdir(), `codex-pet-${petKey}-`));

  const chrome = spawn(CHROME_BIN, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    `--remote-debugging-port=${cdpPort}`,
    `--user-data-dir=${tmpProfile}`,
    `http://127.0.0.1:${httpPort}/preview.html?pet=${petKey}`,
  ], { stdio: 'ignore' });

  let cdp;
  try {
    const wsUrl = await waitForDevTools(cdpPort);
    cdp = await createCDP(wsUrl);
    await cdp.send('Runtime.enable');

    for (let i = 0; i < 120; i++) {
      const check = await cdp.send('Runtime.evaluate', {
        expression: 'Boolean(window.__CODEX_PET__)',
        returnByValue: true,
      });
      if (check.result?.value) break;
      await new Promise((r) => setTimeout(r, 120));
    }

    const evalVal = async (expression) => {
      const out = await cdp.send('Runtime.evaluate', { expression, returnByValue: true });
      if (out.exceptionDetails) {
        throw new Error(`Browser eval error: ${out.exceptionDetails.text}`);
      }
      return out.result.value;
    };

    const validation = await evalVal('window.__CODEX_PET__.validatePixels()');
    const webpBuf = decodeDataUrl(await evalVal('window.__CODEX_PET__.getWebPDataURL(1.0)'));
    const pngBuf = decodeDataUrl(await evalVal('window.__CODEX_PET__.getPNGDataURL()'));

    await fs.writeFile(path.join(outDir, spriteFile), webpBuf);
    await fs.writeFile(path.join(DEBUG_DIR, `${petKey}-spritesheet.png`), pngBuf);

    const sheetTop = decodeDataUrl(await evalVal('window.__CODEX_PET__.renderDebugContactSheet("checker", 0, 6)'));
    const sheetBot = decodeDataUrl(await evalVal('window.__CODEX_PET__.renderDebugContactSheet("checker", 6, 11)'));
    const sheetDark = decodeDataUrl(await evalVal('window.__CODEX_PET__.renderDebugContactSheet("dark", 0, 6)'));

    await fs.writeFile(path.join(DEBUG_DIR, `${petKey}-rows-0-5-light.png`), sheetTop);
    await fs.writeFile(path.join(DEBUG_DIR, `${petKey}-rows-6-10-light.png`), sheetBot);
    await fs.writeFile(path.join(DEBUG_DIR, `${petKey}-rows-0-5-dark.png`), sheetDark);

    const pfx = meta.assetPrefix;
    await fs.writeFile(path.join(ASSETS_DIR, `${pfx}preview-rows-0-5.png`), sheetTop);
    await fs.writeFile(path.join(ASSETS_DIR, `${pfx}preview-rows-6-10.png`), sheetBot);
    await fs.writeFile(path.join(ASSETS_DIR, `${pfx}preview-dark.png`), sheetDark);

    const manifest = {
      id: petId,
      displayName: meta.displayName,
      description: meta.description,
      spriteVersionNumber: 2,
      spritesheetPath: spriteFile,
    };
    await fs.writeFile(path.join(outDir, 'pet.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

    console.log(`=== ${meta.displayName} (${petId}) Build Report ===`);
    console.log(`Canvas Size:    ${validation.width} × ${validation.height} px`);
    console.log(`Active Cells:   ${validation.activeCells} / 73`);
    console.log(`Unused Cells:   ${validation.unusedCells} / 15`);
    console.log(`Empty Active:   ${validation.emptyActiveCells.length}`);
    console.log(`Dirty Unused:   ${validation.dirtyUnusedCells.length}`);
    console.log(`Edge Bleeds:    ${validation.edgeBleedCells.length}`);
    if (validation.edgeBleedCells.length > 0) {
      console.log('Edge bleed details:', JSON.stringify(validation.edgeBleedCells));
    }
    console.log(`${spriteFile}: ${(webpBuf.length / 1024).toFixed(1)} KB`);

    if (
      validation.width !== 1536 ||
      validation.height !== 2288 ||
      validation.emptyActiveCells.length > 0 ||
      validation.dirtyUnusedCells.length > 0
    ) {
      process.exitCode = 1;
    }
  } finally {
    if (cdp) cdp.close();
    const exited = new Promise((res) => chrome.once('exit', res));
    chrome.kill('SIGTERM');
    await Promise.race([exited, new Promise((res) => setTimeout(res, 2000))]);
    await fs.rm(tmpProfile, { recursive: true, force: true }).catch(() => {});
  }
}

async function main() {
  const { server, port } = await startStaticServer();
  try {
    const petArg = getArg('--pet');
    const customId = getArg('--id');
    const targets = petArg ? [petArg] : Object.keys(PET_CATALOG);
    for (const petKey of targets) {
      await buildOnePet(port, petKey, targets.length === 1 ? customId : null);
    }
  } finally {
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
