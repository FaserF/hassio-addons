#!/usr/bin/env node
/**
 * Fast Unified Test Runner
 * Runs all unit tests and validation checks in a single Node process.
 */

import fs from 'fs';
import os from 'os';
import path from 'path';
import { performance } from 'perf_hooks';

function ensureWritableTestDataDir() {
  if (process.env.DATA_DIR) return null;
  if (process.platform === 'win32') return null;
  try {
    fs.accessSync('/data', fs.constants.W_OK);
    return null;
  } catch {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'whatsapp-addon-test-'));
    process.env.DATA_DIR = tmpDir;
    return tmpDir;
  }
}

async function run() {
  const startTime = performance.now();
  const tempDataDir = ensureWritableTestDataDir();
  console.log('🚀 Running WhatsApp Addon Unified Test Suite...\n');

  try {
    console.log('--- 1/12 Validating UI Scope & References ---');
    await import('./validate-ui-scope.js');
    await import('./test-incoming-media.js');

    console.log('\n--- 2/12 Testing UI Rendering ---');
    const { runUiRenderTests } = await import('./test-ui-render.js');
    await runUiRenderTests();

    console.log('\n--- 3/12 Testing Contact Cache ---');
    await import('./test-contact-cache.js');

    console.log('\n--- 4/12 Testing Moderation Engine ---');
    await import('./test-moderation.js');

    console.log('\n--- 5/12 Testing Commands Engine ---');
    await import('./test-commands.js');

    console.log('\n--- 6/12 Testing Telegram Bridge ---');
    await import('./test-telegram-bridge.js');

    console.log('\n--- 7/12 Testing Auto Responder Engine ---');
    await import('./test-autoresponder.js');

    console.log('\n--- 8/12 Testing Dynamic i18n & Translation Parity ---');
    const { runI18nTests } = await import('./test-i18n.js');
    await runI18nTests();

    console.log('\n--- 9/12 Testing STT Engine Parsers ---');
    await import('./test-stt.js');

    console.log('\n--- 10/12 Testing RBAC & WhatsApp Login ---');
    await import('./test-rbac-auth.js');

    console.log('\n--- 11/12 Testing Data Export Engine ---');
    await import('./test-export.js');

    console.log('\n--- 12/14 Testing Messaging Mentions & JID ---');
    await import('./test-messaging-mentions.js');

    console.log('\n--- 13/14 Testing Reaction Events & Newsletter Channels ---');
    await import('./test-reactions-and-channels.js');

    console.log('\n--- 14/15 Testing Release Channel & Baileys Patches ---');
    await import('./test-version-channel.js');

    console.log('\n--- 15/16 Testing Poll Vote Hex Hash Resolution ---');
    await import('./test-poll-votes.js');

    console.log('\n--- 16/17 Testing Native OIDC SSO ---');
    await import('./test-oidc-auth.js');

    console.log('\n--- 17/18 Testing Webhook Retries, CPU Guard & Group Participants ---');
    await import('./test-webhook-cpu-participants.js');

    console.log('\n--- 17/17 Testing HA App Commands & Help ---');
    await import('./test-app-commands.js');

    const duration = ((performance.now() - startTime) / 1000).toFixed(2);
    console.log(`\n🎉 ALL TEST SUITES PASSED IN ${duration}s!`);
    if (tempDataDir) fs.rmSync(tempDataDir, { recursive: true, force: true });
    process.exit(0);
  } catch (err) {
    console.error('\n❌ TEST SUITE FAILED:', err);
    if (tempDataDir) fs.rmSync(tempDataDir, { recursive: true, force: true });
    process.exit(1);
  }
}

run();
