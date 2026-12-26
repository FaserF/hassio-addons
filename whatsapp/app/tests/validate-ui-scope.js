#!/usr/bin/env node
/**
 * CI Validation Script: UI JavaScript Scope & Reference Checker
 *
 * This script performs static analysis on the inline-bundled UI JavaScript files
 * to catch bugs that ESLint's 'no-undef: off' cannot detect. Specifically:
 *
 * 1. Ensures all `window.X = X` exports reference top-level functions/variables
 * 2. Ensures all onclick/onsubmit/onchange handlers in HTML reference exported functions
 * 3. Validates no syntax errors exist in any UI JS files
 * 4. Detects duplicate route registrations
 *
 * Run: node tests/validate-ui-scope.js
 */

import { existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import {
  checkWindowExports,
  checkHtmlHandlers,
  checkSyntax,
  checkNoEsModuleKeywords,
} from './ui-scope/client-checks.js';
import {
  checkDuplicateRoutes,
  checkHAEndpoints,
  checkHtmlViewTagBalance,
  checkUiDesignStandards,
} from './ui-scope/api-and-dom-checks.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const uiDir = join(__dirname, '..', 'src', 'routes', 'ui');
const apiDir = join(__dirname, '..', 'src', 'routes', 'api');

let errors = 0;
let warnings = 0;

function error(file, line, msg) {
  console.error(`❌ ERROR [${file}:${line}]: ${msg}`);
  errors++;
}

function info(msg) {
  console.log(`✅ ${msg}`);
}

const ctx = { uiDir, apiDir, error, info };

// --------------------------------------------------------------------------
// Run all checks
// --------------------------------------------------------------------------
console.log('\n🔍 WhatsApp UI Scope & Reference Validation\n');
console.log('='.repeat(60));

const hasLegacyUi = existsSync(uiDir);

console.log('\n📋 Test 1: window.X = X Export Scope Validation\n');
if (hasLegacyUi) {
  checkWindowExports(ctx, 'helpers.js');
  checkWindowExports(ctx, 'dashboard.js');
  checkWindowExports(ctx, 'chat.js');
} else {
  info('Legacy src/routes/ui/ directory not present (SPA mode) — skipping window export checks');
}

console.log('\n📋 Test 2: HTML Event Handler Reference Validation\n');
if (hasLegacyUi) {
  checkHtmlHandlers(ctx);
} else {
  info('Legacy src/routes/ui/ directory not present (SPA mode) — skipping HTML handler checks');
}

console.log('\n📋 Test 3: Syntax Balance & ES Module Keyword Validation\n');
if (hasLegacyUi) {
  checkSyntax(ctx, 'helpers.js');
  checkSyntax(ctx, 'dashboard.js');
  checkSyntax(ctx, 'chat.js');
  checkNoEsModuleKeywords(ctx);
} else {
  info('Legacy src/routes/ui/ directory not present (SPA mode) — skipping inline UI syntax checks');
}

console.log('\n📋 Test 4: Duplicate Route Detection\n');
checkDuplicateRoutes(ctx);

console.log('\n📋 Test 5: Home Assistant Integration Endpoint Validation\n');
checkHAEndpoints(ctx);

console.log('\n📋 Test 6: HTML View Tag Balance & DOM Structure Validation\n');
checkHtmlViewTagBalance(ctx);

console.log('\n📋 Test 7: UI Design Standards & Modal Quality Validation\n');
checkUiDesignStandards(ctx);

console.log('\n' + '='.repeat(60));
console.log(`\n📊 Results: ${errors} error(s), ${warnings} warning(s)\n`);

if (errors > 0) {
  console.error('❌ VALIDATION FAILED — Fix the errors above before committing.\n');
  process.exit(1);
} else {
  console.log('✅ ALL CHECKS PASSED\n');
}
