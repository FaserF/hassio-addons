/**
 * Generates Markdown documentation pages for each active add-on and the catalog index.
 * Output stays <= 450 lines per file to satisfy repo line-limit guardrails.
 */

import { getCategoryMeta } from './categories.mjs';
import { sanitizeText } from './parse.mjs';

const REPO_URL = 'https://github.com/FaserF/hassio-addons';
const MY_HA_REPO =
  'https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2FFaserF%2Fhassio-addons';

function escapeCell(val) {
  return String(val ?? '')
    .replaceAll('|', '\\|')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replace(/\r?\n/g, ' ')
    .trim();
}

function escapePipes(val) {
  return String(val ?? '')
    .replaceAll('|', '\\|')
    .replace(/\r?\n/g, ' ')
    .trim();
}

function demoteHeadings(md) {
  let inFence = false;
  return md
    .split('\n')
    .map((line) => {
      if (/^\s*(?:`{3,}|~{3,})/.test(line)) {
        inFence = !inFence;
        return line;
      }
      if (inFence) return line;
      return line.replace(/^#\s+/, '## ');
    })
    .join('\n');
}

function stripMarketplaceClutter(md) {
  return demoteHeadings(
    md
      .replace(/<!--\s*ha-marketplace:exclude-start\s*-->[\s\S]*?<!--\s*ha-marketplace:exclude-end\s*-->/gi, '')
      .replace(/<p align="center">[\s\S]*?<\/p>/gi, '')
      .replace(/^\s*<img\s+[^>]*logo\.png[^>]*>\s*$/gim, '')
      .replace(/^\s*\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)\s*$/gm, '')
      .replace(/^\s*!\[[^\]]*\]\([^)]*\)\s*$/gm, '')
      .replace(/^#\s+.*$/m, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim(),
  );
}

function rewriteRelativeLinks(md, addonDirName) {
  return md.replace(/\]\(([^)]+)\)/g, (full, target) => {
    const trimmed = target.trim();
    if (
      !trimmed ||
      trimmed.startsWith('#') ||
      /^(https?:|mailto:|tel:|data:)/i.test(trimmed)
    ) {
      return full;
    }
    const clean = trimmed.replace(/^\.\//, '');
    return `](${REPO_URL}/blob/master/${encodeURIComponent(addonDirName)}/${clean})`;
  });
}

function trimLines(text, maxLines) {
  const lines = text.split('\n');
  if (lines.length <= maxLines) return { text, truncated: false };
  return { text: lines.slice(0, maxLines).join('\n').trim(), truncated: true };
}

function formatDefault(val) {
  if (val === '' || val === null || val === undefined) return '`""`';
  if (Array.isArray(val)) return `\`${JSON.stringify(val)}\``;
  return `\`${String(val)}\``;
}

export function renderAddonDoc(addon, docsMd, readmeMd, changelogMd) {
  const cat = getCategoryMeta(addon.category);
  const myAddonUrl = `https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_${encodeURIComponent(addon.slug)}`;
  const lines = [
    '---',
    `title: ${JSON.stringify(addon.name)}`,
    `description: ${JSON.stringify(addon.description)}`,
    '---',
    '',
    `# ${addon.name}`,
    '',
    `> ${addon.description}`,
    '',
    `[Store Page](https://faserf.github.io/hassio-addons/store/${encodeURIComponent(addon.slug)}/) | [YAML Configurator](/hassio-addons/demo/?addon=${encodeURIComponent(addon.slug)}) | [Install in Home Assistant](${myAddonUrl}) | [Issues](${REPO_URL}/issues?q=${encodeURIComponent(addon.slug)}) | [Source](${addon.repoUrl})`,
    '',
    '## Overview & Runtime Metadata',
    '',
    '| Property | Value |',
    '| :--- | :--- |',
    `| **Slug** | \`${addon.slug}\` |`,
    `| **Directory** | \`${addon.dir}\` |`,
    `| **Version** | \`${addon.version}\` |`,
    `| **Category** | ${cat.labelEn} |`,
    `| **Stage** | \`${addon.stage}\` |`,
    `| **Architectures** | ${addon.arch.map((a) => `\`${a}\``).join(', ') || '—'} |`,
    `| **Ingress** | ${addon.ingress ? `Yes${addon.ingressPort ? ` (port \`${addon.ingressPort}\`)` : ''}` : 'No'} |`,
    `| **Startup / Init** | \`${addon.startup || 'services'}\` / \`${String(addon.init)}\` |`,
    `| **Host Network** | \`${String(addon.hostNetwork)}\` |`,
  ];

  if (addon.map.length > 0) {
    lines.push(`| **Mounted Folders** | ${addon.map.map((m) => `\`${m}\``).join(', ')} |`);
  }

  const portEntries = Object.entries(addon.ports || {});
  if (portEntries.length > 0) {
    lines.push('', '## Exposed Ports', '', '| Container Port | Default Host Port | Description |', '| :--- | :--- | :--- |');
    for (const [port, host] of portEntries) {
      const desc = addon.portsDescription[port] || 'Service port';
      lines.push(`| \`${escapeCell(port)}\` | \`${escapeCell(host ?? 'disabled')}\` | ${escapeCell(desc)} |`);
    }
  }

  lines.push('', '## Configuration Options & Schema', '');
  if (addon.fields.length === 0) {
    lines.push('This add-on exposes no user-configurable options in `config.yaml`.');
  } else {
    lines.push(
      `Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=${encodeURIComponent(addon.slug)}).`,
      '',
      '| Option | Type | Default | Description |',
      '| :--- | :--- | :--- | :--- |',
    );
    for (const field of addon.fields) {
      const typeStr = `\`${escapePipes(field.schema.raw)}\``;
      const defVal = field.schema.type === 'password' ? '`(secret)`' : escapePipes(formatDefault(field.defaultValue));
      const desc = escapeCell(field.descEn || field.labelEn);
      lines.push(`| \`${escapePipes(field.key)}\` | ${typeStr} | ${defVal} | ${desc} |`);
    }
  }

  const remaining = () => Math.max(20, 420 - lines.length);

  if (docsMd) {
    const clean = rewriteRelativeLinks(sanitizeText(stripMarketplaceClutter(docsMd)), addon.dir);
    if (clean) {
      const clipped = trimLines(clean, Math.min(140, remaining()));
      lines.push('', '## Documentation', '', clipped.text);
      if (clipped.truncated) {
        lines.push('', `> Full documentation: [Store Page](https://faserf.github.io/hassio-addons/store/${encodeURIComponent(addon.slug)}/)`);
      }
    }
  }

  if (readmeMd && remaining() > 35) {
    const clean = rewriteRelativeLinks(sanitizeText(stripMarketplaceClutter(readmeMd)), addon.dir);
    if (clean && !docsMd) {
      const clipped = trimLines(clean, Math.min(120, remaining()));
      lines.push('', '## About & Usage', '', clipped.text);
      if (clipped.truncated) {
        lines.push('', `> Full README: [${addon.dir}/README.md](${REPO_URL}/blob/master/${addon.dir}/README.md)`);
      }
    }
  }

  if (changelogMd && remaining() > 25) {
    const clean = demoteHeadings(sanitizeText(changelogMd.replace(/^#\s+.*$/m, '').trim()));
    if (clean) {
      const clipped = trimLines(clean, Math.min(60, remaining() - 10));
      lines.push('', '## Recent Changelog', '', clipped.text);
      if (clipped.truncated) {
        lines.push('', `> Full changelog: [${addon.dir}/CHANGELOG.md](${REPO_URL}/blob/master/${addon.dir}/CHANGELOG.md)`);
      }
    }
  }

  return `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}

export function renderAddonsIndex(addons) {
  const ingressCount = addons.filter((a) => a.ingress).length;
  const stableCount = addons.filter((a) => a.stage === 'stable').length;
  const lines = [
    '---',
    'title: "Add-ons Catalog"',
    'description: "Complete reference for all active Home Assistant Apps (Add-ons) maintained by FaserF."',
    '---',
    '',
    '# Add-ons Catalog',
    '',
    `Auto-generated from **${addons.length} active add-ons** (**${stableCount} stable**, **${ingressCount} Ingress-enabled**).`,
    '',
    `- [Unified HA Store](https://faserf.github.io/hassio-addons/store/)`,
    `- [Launch Interactive App Store & YAML Configurator](/hassio-addons/demo/)`,
    `- [Add Repository in Home Assistant](${MY_HA_REPO})`,
    '',
    '| Add-on | Version | Category | Arch | Ingress | Stage | Docs |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
  ];

  for (const a of addons) {
    const cat = getCategoryMeta(a.category);
    const arch = a.arch.map((x) => `\`${x}\``).join(', ');
    const docSlug = a.docSlug;
    lines.push(
      `| **${escapeCell(a.name)}** | \`${a.version}\` | ${cat.labelEn} | ${arch} | ${a.ingress ? 'Yes' : 'No'} | \`${a.stage}\` | [Docs](./${encodeURIComponent(docSlug)}.md) · [Configure](/hassio-addons/demo/?addon=${encodeURIComponent(a.slug)}) |`,
    );
  }
  return `${lines.join('\n')}\n`;
}

export function renderRootDocsIndex(addons) {
  const ingressCount = addons.filter((a) => a.ingress).length;
  const stableCount = addons.filter((a) => a.stage === 'stable').length;
  const lines = [
    '---',
    'title: "Documentation Overview"',
    'description: "Curated, multi-architecture Home Assistant Apps (Add-ons) with Glassmorphic Ingress UIs."',
    '---',
    '',
    '# FaserF\'s Home Assistant Apps',
    '',
    `Curated, production-grade Home Assistant Apps (**${addons.length} active add-ons**, **${stableCount} stable**, **${ingressCount} Ingress-enabled**) with Glassmorphic Ingress UIs, multi-arch builds, and automated updates.`,
    '',
    `- [Launch Interactive App Store & YAML Configurator](/hassio-addons/demo/)`,
    `- [Add Repository in Home Assistant](${MY_HA_REPO})`,
    '- [App Requests & Roadmap](requests.md)',
    '- [Support & Sponsors](support.md)',
    '- [Security Policy](security/)',
    '- [Log Level Best Practices](https://github.com/FaserF/hassio-addons/blob/master/.docs/log_level_best_practices.md) <!-- eco:keep -->',
    '',
    '## Available Home Assistant Apps',
    '',
    '| App | Slug | Version | Ingress | Stage | Docs & Config |',
    '| :--- | :--- | :--- | :--- | :--- | :--- |',
  ];

  for (const a of addons) {
    const docSlug = a.docSlug;
    lines.push(
      `| **${escapeCell(a.name)}** | \`${a.slug}\` | \`${a.version}\` | ${a.ingress ? 'Yes' : 'No'} | \`${a.stage}\` | [Docs](addons/${encodeURIComponent(docSlug)}.md) · [Configure](/hassio-addons/demo/?addon=${encodeURIComponent(a.slug)}) |`,
    );
  }
  return `${lines.join('\n')}\n`;
}
