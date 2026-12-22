import fs from 'node:fs';
import path from 'node:path';
import {
  loadAllLocales,
  getAvailableLanguages,
  getLocaleDictionary,
  t,
} from '../../src/locales/loader.js';

export function getAllKeys(obj, prefix = '') {
  let keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const keyPath = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys = keys.concat(getAllKeys(v, keyPath));
    } else {
      keys.push(keyPath);
    }
  }
  return keys;
}

function extractPlaceholders(str) {
  if (typeof str !== 'string') return [];
  const matches = str.match(/\{[a-zA-Z0-9_]+\}/g) || [];
  return Array.from(new Set(matches)).sort();
}

function getJsFilesRecursively(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir, { withFileTypes: true });
  for (const item of list) {
    const fullPath = path.join(dir, item.name);
    if (item.isDirectory()) {
      results = results.concat(getJsFilesRecursively(fullPath));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      results.push(fullPath);
    }
  }
  return results;
}

export function runLocaleChecks({ testsDir, assertTest }) {
  // Test 1: Dynamic Locale Loader Discovery
  const localesMap = loadAllLocales();
  assertTest(
    localesMap.size >= 2,
    `Dynamically discovered at least 2 locale files (found ${localesMap.size})`
  );
  assertTest(localesMap.has('en'), 'English locale (en.json) is loaded');
  assertTest(localesMap.has('de'), 'German locale (de.json) is loaded');

  // Test 2: Available Languages Metadata
  const langList = getAvailableLanguages();
  assertTest(
    langList.some((l) => l.code === 'de' && l.flag === '🇩🇪'),
    'German language metadata correct'
  );
  assertTest(
    langList.some((l) => l.code === 'en' && l.flag === '🇬🇧'),
    'English language metadata correct'
  );

  // Test 3: Key Parity across all Addon Locale Files
  const enDict = getLocaleDictionary('en');
  const enKeys = getAllKeys(enDict);
  assertTest(enKeys.length > 0, `English locale dictionary has ${enKeys.length} translation keys`);

  for (const [code, dict] of localesMap.entries()) {
    if (code === 'en') continue;
    const langKeys = new Set(getAllKeys(dict));
    let missingKeys = [];
    for (const key of enKeys) {
      if (!langKeys.has(key)) {
        missingKeys.push(key);
      }
    }
    assertTest(
      missingKeys.length === 0,
      `Locale [${code}] has 100% key parity with [en] (missing: ${missingKeys.length > 0 ? missingKeys.join(', ') : 'none'})`
    );
  }

  // Test 4: Parameter Interpolation Match
  let placeholderMismatches = 0;
  for (const key of enKeys) {
    const enVal = t('en', key);
    const deVal = t('de', key);
    const enPlaceholders = extractPlaceholders(enVal);
    const dePlaceholders = extractPlaceholders(deVal);
    if (JSON.stringify(enPlaceholders) !== JSON.stringify(dePlaceholders)) {
      console.error(
        `⚠️ Placeholder mismatch in key "${key}": EN=${enPlaceholders.join()} vs DE=${dePlaceholders.join()}`
      );
      placeholderMismatches++;
    }
  }
  assertTest(
    placeholderMismatches === 0,
    `Template interpolation placeholders match 100% across EN and DE`
  );

  // Test 5: Dynamic Parameter Substitution Function
  const subResult = t('en', 'moderation.language_setting.title', { group: 'Test Group' });
  assertTest(
    typeof subResult === 'string' && subResult.length > 0,
    't() function resolves key correctly with parameters'
  );

  // Test 6: HA Integration Translation Files Key Parity
  const haRoot = path.resolve(testsDir, '../../../ha-whatsapp/custom_components/whatsapp');
  const stringsPath = path.join(haRoot, 'strings.json');
  const deTransPath = path.join(haRoot, 'translations/de.json');

  if (fs.existsSync(stringsPath) && fs.existsSync(deTransPath)) {
    try {
      const stringsObj = JSON.parse(fs.readFileSync(stringsPath, 'utf8'));
      const deTransObj = JSON.parse(fs.readFileSync(deTransPath, 'utf8'));
      const stringKeys = getAllKeys(stringsObj);
      const deTransKeys = new Set(getAllKeys(deTransObj));

      let haMissing = [];
      for (const k of stringKeys) {
        if (!deTransKeys.has(k)) {
          haMissing.push(k);
        }
      }
      assertTest(
        haMissing.length === 0,
        `HA Integration [translations/de.json] has 100% parity with [strings.json] (missing: ${haMissing.length > 0 ? haMissing.join(', ') : 'none'})`
      );
    } catch (e) {
      console.error('⚠️ Failed to parse HA Integration translation files:', e.message);
    }
  }

  // Test 7: Verify all data-i18n attributes in UI views & shell map to existing translation keys
  const viewsDir = path.resolve(testsDir, '../src/routes/ui/views');
  const indexJsPath = path.resolve(testsDir, '../src/routes/ui/index.js');
  const enKeysSet = new Set(enKeys);
  let missingViewKeys = [];

  const filesToScan = [];
  if (fs.existsSync(viewsDir)) {
    fs.readdirSync(viewsDir)
      .filter((f) => f.endsWith('.js'))
      .forEach((f) => filesToScan.push(path.join(viewsDir, f)));
  }
  if (fs.existsSync(indexJsPath)) {
    filesToScan.push(indexJsPath);
  }

  for (const filePath of filesToScan) {
    const fileName = path.basename(filePath);
    const content = fs.readFileSync(filePath, 'utf8');
    const matches = content.matchAll(/data-i18n(?:-placeholder|-title)?=["']([^"']+)["']/g);
    for (const m of matches) {
      const k = m[1];
      if (!enKeysSet.has(k)) {
        missingViewKeys.push(`${fileName}:${k}`);
      }
    }
  }

  assertTest(
    missingViewKeys.length === 0,
    `All HTML view & shell data-i18n attributes map to valid translation keys (missing: ${missingViewKeys.length > 0 ? missingViewKeys.join(', ') : 'none'})`
  );

  // Test 8: Automated JS String Scanner Test for showToast & showConfirm calls
  const uiDir = path.resolve(testsDir, '../src/routes/ui');
  const jsFiles = getJsFilesRecursively(uiDir);
  let hardcodedToastAlerts = [];

  for (const file of jsFiles) {
    const relFile = path.relative(uiDir, file);
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');
    lines.forEach((line, idx) => {
      // Check showToast
      const toastMatch = line.match(/showToast\s*\(\s*(['"`])(.*?)\1/);
      if (toastMatch && !/showToast\s*\(\s*t\s*\(/.test(line)) {
        hardcodedToastAlerts.push(`${relFile}:${idx + 1} [toast: ${toastMatch[2]}]`);
      }
      // Check showConfirm
      const confirmMatch = line.match(/showConfirm\s*\(\s*(['"`])(.*?)\1/);
      if (confirmMatch && !/showConfirm\s*\(\s*t\s*\(/.test(line)) {
        hardcodedToastAlerts.push(`${relFile}:${idx + 1} [confirm: ${confirmMatch[2]}]`);
      }
    });
  }

  assertTest(
    hardcodedToastAlerts.length === 0,
    `Automated JS String Scanner: zero hardcoded showToast/showConfirm string literals (found: ${hardcodedToastAlerts.length > 0 ? hardcodedToastAlerts.join('; ') : 'none'})`
  );

  return { localesMap, enDict };
}
