/**
 * YAML loading, schema normalization, and privacy sanitization helpers.
 * Handles multi-document config.yaml files (e.g., netboot-xyz) cleanly.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
let jsYamlMod = null;

function resolveJsYaml() {
  if (jsYamlMod !== null) return jsYamlMod;
  for (const mod of ['js-yaml', 'yaml']) {
    try {
      jsYamlMod = { name: mod, lib: require(mod) };
      return jsYamlMod;
    } catch {
      // Try next loader.
    }
  }
  jsYamlMod = false;
  return jsYamlMod;
}

export function loadYamlMerged(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const loader = resolveJsYaml();
  if (loader && loader.name === 'js-yaml') {
    const docs = [];
    loader.lib.loadAll(raw, (doc) => {
      if (doc && typeof doc === 'object') docs.push(doc);
    });
    return Object.assign({}, ...docs);
  }
  if (loader && loader.name === 'yaml') {
    const docs = loader.lib
      .parseAllDocuments(raw)
      .map((d) => d.toJSON())
      .filter((d) => d && typeof d === 'object');
    return Object.assign({}, ...docs);
  }
  const py = [
    'import json, sys, yaml',
    'merged = {}',
    'with open(sys.argv[1], "r", encoding="utf-8") as fh:',
    '    for doc in yaml.safe_load_all(fh):',
    '        if isinstance(doc, dict):',
    '            merged.update(doc)',
    'print(json.dumps(merged, default=str))',
  ].join('\n');
  const out = execFileSync('python3', ['-c', py, filePath], { encoding: 'utf8' });
  return JSON.parse(out);
}

export function sanitizeText(value) {
  if (typeof value !== 'string') return value;
  return value
    .replaceAll('https://omniroute.fabiseitz.de', 'https://omniroute.example.com')
    .replaceAll('https://code.fabiseitz.de', 'https://code.example.com')
    .replaceAll('omniroute.fabiseitz.de', 'omniroute.example.com')
    .replaceAll('code.fabiseitz.de', 'code.example.com')
    .replace(/https?:\/\/[a-z0-9.-]*\.tailnet\.fabiseitz\.de/gi, 'https://gateway.example.com')
    .replace(/[a-z0-9.-]*\.tailnet\.fabiseitz\.de/gi, 'gateway.example.com')
    .replace(/\b100\.64\.(\d+)\.(\d+)\b/g, '198.51.100.$2')
    .replace(/\b192\.168\.(\d+)\.(\d+)\b/g, '192.0.2.$2');
}

export function sanitizeValue(val) {
  if (typeof val === 'string') return sanitizeText(val);
  if (Array.isArray(val)) return val.map(sanitizeValue);
  if (val && typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) out[k] = sanitizeValue(v);
    return out;
  }
  return val;
}

export function parseSchemaSpec(rawSpec) {
  if (Array.isArray(rawSpec)) {
    const itemSpec = rawSpec.length > 0 ? parseSchemaSpec(rawSpec[0]) : { type: 'str', optional: true };
    return {
      raw: `[${itemSpec.raw}]`,
      type: 'array',
      itemType: itemSpec.type,
      optional: Boolean(itemSpec.optional),
    };
  }
  if (rawSpec && typeof rawSpec === 'object') {
    return { raw: 'object', type: 'object', optional: true };
  }
  const spec = String(rawSpec ?? 'str').trim();
  const optional = spec.endsWith('?');
  const base = optional ? spec.slice(0, -1) : spec;

  const listMatch = base.match(/^list\(([^)]+)\)$/);
  if (listMatch) {
    const choices = listMatch[1].split('|').map((s) => s.trim()).filter(Boolean);
    if (choices.length === 1 && choices[0] === 'str') {
      return { raw: spec, type: 'array', itemType: 'str', optional };
    }
    return { raw: spec, type: 'enum', choices, optional };
  }

  const intMatch = base.match(/^int\((\d*),(\d*)\)$/);
  if (intMatch) {
    return {
      raw: spec,
      type: 'int',
      min: intMatch[1] !== '' ? Number(intMatch[1]) : null,
      max: intMatch[2] !== '' ? Number(intMatch[2]) : null,
      optional,
    };
  }

  if (['bool', 'int', 'port', 'password', 'url', 'email', 'str'].includes(base)) {
    return { raw: spec, type: base, optional };
  }
  return { raw: spec, type: 'str', optional };
}

export function loadTranslations(addonDir, lang) {
  const filePath = path.join(addonDir, 'translations', `${lang}.yaml`);
  if (!fs.existsSync(filePath)) return {};
  try {
    const data = loadYamlMerged(filePath);
    return sanitizeValue(data?.configuration || {});
  } catch (err) {
    console.warn(`[warn] Failed to parse ${filePath}: ${err.message}`);
    return {};
  }
}

export function buildFieldDefinitions(config, enTrans, deTrans) {
  const options = sanitizeValue(config.options || {});
  const schema = config.schema || {};
  const keys = Array.from(new Set([...Object.keys(schema), ...Object.keys(options)]));

  return keys.map((key) => {
    const rawSpec = schema[key] !== undefined ? schema[key] : inferSchema(options[key]);
    const parsed = parseSchemaSpec(rawSpec);
    const en = enTrans[key] || {};
    const de = deTrans[key] || {};
    const defaultVal =
      options[key] !== undefined
        ? options[key]
        : parsed.type === 'bool'
          ? false
          : parsed.type === 'array'
            ? []
            : parsed.type === 'enum' && parsed.choices?.[0]
              ? parsed.choices[0]
              : '';
    return {
      key,
      labelEn: en.name || prettifyKey(key),
      labelDe: de.name || en.name || prettifyKey(key),
      descEn: en.description || '',
      descDe: de.description || en.description || '',
      defaultValue: defaultVal,
      schema: parsed,
    };
  });
}

function inferSchema(val) {
  if (typeof val === 'boolean') return 'bool?';
  if (typeof val === 'number') return 'int?';
  if (Array.isArray(val)) return ['str'];
  return 'str?';
}

function prettifyKey(key) {
  return key
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
