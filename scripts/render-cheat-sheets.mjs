/**
 * Turns every /travel/<slug> page into the PDF and JPG files in public/cheat-sheets.
 * A real browser does this because it shapes Bangla text correctly.
 *
 * Run it after editing data/travel or the sheet's design, with the site running:
 *
 *   npm run build && npm start        (in one terminal)
 *   npm run cheat-sheets              (in another)
 *
 * It needs Playwright, which is not a dependency of the site:
 *
 *   npm install --no-save playwright && npx playwright install chromium
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { CHEAT_SHEETS, contentHash, LOCALES } from './cheat-sheet-files.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const baseUrl = process.argv[2] ?? 'http://localhost:3000';
const outDir = fileURLToPath(new URL('../public/cheat-sheets/', import.meta.url));

/** A4 at 96 dpi, with the 10 mm margin that app/globals.css sets for print. */
const [WIDTH, HEIGHT, MARGIN] = [794, 1123, 38];

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
try {
  const jobs = CHEAT_SHEETS.flatMap((slug) => LOCALES.map((locale) => ({ slug, locale })));
  await Promise.all(
    jobs.map(async ({ slug, locale }) => {
      const page = await browser.newPage({
        viewport: { width: WIDTH, height: HEIGHT },
        deviceScaleFactor: 2,
      });
      const response = await page.goto(`${baseUrl}/${locale}/travel/${slug}`);
      if (!response?.ok()) throw new Error(`${locale}/${slug}: HTTP ${response?.status()}`);
      await page.emulateMedia({ media: 'print' });
      await page.evaluate(() => document.fonts.ready);

      const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
      const pages = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length;
      if (pages !== 1) throw new Error(`${locale}/${slug}: needs ${pages} pages, must fit on one`);

      await page.addStyleTag({ content: `body { padding: ${MARGIN}px; }` });
      await page.screenshot({
        path: `${outDir}${slug}-${locale}.jpg`,
        type: 'jpeg',
        quality: 85,
      });
      writeFileSync(`${outDir}${slug}-${locale}.pdf`, pdf);
      await page.close();
    }),
  );
} finally {
  await browser.close();
}

const manifest = Object.fromEntries(CHEAT_SHEETS.map((slug) => [slug, contentHash(slug)]));
writeFileSync(`${outDir}manifest.json`, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Rendered ${CHEAT_SHEETS.length} cheat-sheets in ${LOCALES.length} languages.`);
