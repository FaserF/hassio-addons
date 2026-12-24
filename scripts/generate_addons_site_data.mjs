#!/usr/bin/env node
/**
 * Scans all active add-on directories containing config.yaml (skipping hidden/.unsupported/.dev dirs),
 * generates rich /docs/addons/<slug>.md pages, and emits /demo/addons-catalog.json + icon assets.
 *
 * Usage:
 *   node scripts/generate_addons_site_data.mjs [--root .] [--docs-out docs/addons] [--demo-out demo]
 */

import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, getAddonCategory, getPreviewPreset } from './addons_site/categories.mjs';
import {
  buildFieldDefinitions,
  loadTranslations,
  loadYamlMerged,
  sanitizeText,
  sanitizeValue,
} from './addons_site/parse.mjs';
import { renderAddonDoc, renderAddonsIndex, renderRootDocsIndex } from './addons_site/render_docs.mjs';

const REPO_URL = 'https://github.com/FaserF/hassio-addons';
const MY_HA_REPO_BASE =
  'https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=';
const require = createRequire(import.meta.url);

function parseArgs(argv) {
  const args = { root: null, docsOut: null, demoOut: null, skipDocs: false, skipIcons: false };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--root' && argv[i + 1]) args.root = path.resolve(argv[++i]);
    else if (k === '--docs-out' && argv[i + 1]) args.docsOut = path.resolve(argv[++i]);
    else if (k === '--demo-out' && argv[i + 1]) args.demoOut = path.resolve(argv[++i]);
    else if (k === '--skip-docs') args.skipDocs = true;
    else if (k === '--skip-icons') args.skipIcons = true;
  }
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  args.root = args.root || path.resolve(scriptDir, '..');
  args.docsOut = args.docsOut || path.join(args.root, 'docs', 'addons');
  args.demoOut = args.demoOut || path.join(args.root, 'demo');
  return args;
}

function readOptional(filePath) {
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : '';
}

function tryLoadSharp() {
  try {
    return require('sharp');
  } catch {
    return null;
  }
}

async function copyOrOptimizeIcon(srcIcon, outDir, dirName, sharpLib) {
  if (!fs.existsSync(srcIcon)) return null;
  fs.mkdirSync(outDir, { recursive: true });
  const safeName = dirName.toLowerCase().replace(/[^a-z0-9._-]/g, '-');
  if (sharpLib) {
    const dest = path.join(outDir, `${safeName}.webp`);
    await sharpLib(srcIcon)
      .resize(128, 128, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .webp({ quality: 82 })
      .toFile(dest);
    return `icons/${safeName}.webp`;
  }
  const dest = path.join(outDir, `${safeName}.png`);
  fs.copyFileSync(srcIcon, dest);
  return `icons/${safeName}.png`;
}

function discoverActiveAddons(root) {
  const entries = fs.readdirSync(root, { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory() && !e.name.startsWith('.') && !e.name.startsWith('_'))
    .map((e) => ({ dir: e.name, fullPath: path.join(root, e.name) }))
    .filter((e) => fs.existsSync(path.join(e.fullPath, 'config.yaml')))
    .sort((a, b) => a.dir.localeCompare(b.dir, 'en', { sensitivity: 'base' }));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const sharpLib = args.skipIcons ? null : tryLoadSharp();
  const iconsDir = path.join(args.demoOut, 'icons');
  const discovered = discoverActiveAddons(args.root);
  const catalog = [];

  if (!args.skipDocs) {
    fs.mkdirSync(args.docsOut, { recursive: true });
  }
  fs.mkdirSync(args.demoOut, { recursive: true });

  for (const item of discovered) {
    const cfgPath = path.join(item.fullPath, 'config.yaml');
    const cfg = sanitizeValue(loadYamlMerged(cfgPath));
    const enTrans = loadTranslations(item.fullPath, 'en');
    const deTrans = loadTranslations(item.fullPath, 'de');
    const slug = String(cfg.slug || item.dir);
    const docSlug = slug.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const ingress = Boolean(cfg.ingress);
    const category = getAddonCategory(item.dir);
    const iconRel = args.skipIcons
      ? null
      : await copyOrOptimizeIcon(path.join(item.fullPath, 'icon.png'), iconsDir, item.dir, sharpLib);

    const addon = {
      dir: item.dir,
      slug,
      docSlug,
      name: String(cfg.name || item.dir),
      version: String(cfg.version || '0.0.0'),
      description: sanitizeText(String(cfg.description || '')),
      stage: String(cfg.stage || 'stable'),
      category,
      arch: Array.isArray(cfg.arch) ? cfg.arch.map(String) : [],
      ingress,
      ingressPort: cfg.ingress_port ?? null,
      panelIcon: cfg.panel_icon || null,
      panelTitle: cfg.panel_title || String(cfg.name || item.dir),
      startup: cfg.startup || 'services',
      init: cfg.init !== undefined ? Boolean(cfg.init) : true,
      hostNetwork: Boolean(cfg.host_network),
      map: Array.isArray(cfg.map) ? cfg.map.map(String) : [],
      ports: cfg.ports && typeof cfg.ports === 'object' ? cfg.ports : {},
      portsDescription:
        cfg.ports_description && typeof cfg.ports_description === 'object'
          ? sanitizeValue(cfg.ports_description)
          : {},
      url: sanitizeText(String(cfg.url || `${REPO_URL}/tree/master/${item.dir}`)),
      repoUrl: `${REPO_URL}/tree/master/${item.dir}`,
      docsPath: `docs/addons/${docSlug}/`,
      icon: iconRel,
      previewPreset: getPreviewPreset(item.dir, ingress),
      hasDocsMd: fs.existsSync(path.join(item.fullPath, 'DOCS.md')),
      fields: buildFieldDefinitions(cfg, enTrans, deTrans),
    };

    catalog.push(addon);

    if (!args.skipDocs) {
      const docsMd = readOptional(path.join(item.fullPath, 'DOCS.md'));
      const readmeMd = readOptional(path.join(item.fullPath, 'README.md'));
      const changelogMd = readOptional(path.join(item.fullPath, 'CHANGELOG.md'));
      const page = renderAddonDoc(addon, docsMd, readmeMd, changelogMd);
      fs.writeFileSync(path.join(args.docsOut, `${docSlug}.md`), page, 'utf8');
    }
  }

  if (!args.skipDocs) {
    fs.writeFileSync(path.join(args.docsOut, 'index.md'), renderAddonsIndex(catalog), 'utf8');
    const docsRoot = path.dirname(args.docsOut);
    if (path.basename(args.docsOut) === 'addons' && fs.existsSync(docsRoot)) {
      fs.writeFileSync(path.join(docsRoot, 'index.md'), renderRootDocsIndex(catalog), 'utf8');
    }
  }

  const payload = {
    schemaVersion: 1,
    repository: {
      name: "FaserF's Home Assistant Apps",
      url: REPO_URL,
      edgeUrl: `${REPO_URL}#edge`,
      myHaAddRepoUrl: `${MY_HA_REPO_BASE}${encodeURIComponent(REPO_URL)}`,
      myHaEdgeRepoUrl: `${MY_HA_REPO_BASE}${encodeURIComponent(`${REPO_URL}#edge`)}`,
    },
    stats: {
      total: catalog.length,
      stable: catalog.filter((a) => a.stage === 'stable').length,
      experimental: catalog.filter((a) => a.stage !== 'stable').length,
      ingress: catalog.filter((a) => a.ingress).length,
      arm64: catalog.filter((a) => a.arch.includes('aarch64')).length,
      amd64: catalog.filter((a) => a.arch.includes('amd64')).length,
    },
    categories: CATEGORIES,
    addons: catalog,
  };

  fs.writeFileSync(
    path.join(args.demoOut, 'addons-catalog.json'),
    `${JSON.stringify(payload, null, 2)}\n`,
    'utf8',
  );

  console.log(
    `[addons-site] Generated ${catalog.length} add-ons (${payload.stats.ingress} ingress, icons=${sharpLib ? 'webp-128' : args.skipIcons ? 'skipped' : 'png-copy'}).`,
  );
}

main().catch((err) => {
  console.error('[addons-site] Fatal error:', err);
  process.exit(1);
});
