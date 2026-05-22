/**
 * Lee el estado desde localStorage del dev server (localhost).
 * Uso: npm run dev  →  npm run export-state
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, '../src/data/preloadedState.json');

const ports = [5173, 5174, 5175, 5176];
let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error('Instalá Playwright: npx playwright install chromium');
  process.exit(1);
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
let raw = null;

for (const port of ports) {
  try {
    await page.goto(`http://localhost:${port}/`, {
      waitUntil: 'domcontentloaded',
      timeout: 4000,
    });
    raw = await page.evaluate(() =>
      localStorage.getItem('gexi-personal-os-v2')
    );
    if (raw) {
      console.log(`Estado encontrado en http://localhost:${port}/`);
      break;
    }
  } catch {
    /* siguiente puerto */
  }
}

await browser.close();

if (!raw) {
  console.warn(
    'No hay datos en localStorage. Abrí la app en el navegador, usala un momento, y volvé a ejecutar.'
  );
  process.exit(1);
}

const parsed = JSON.parse(raw);
fs.writeFileSync(OUT, JSON.stringify(parsed, null, 2), 'utf8');
console.log(`Guardado: ${OUT}`);
