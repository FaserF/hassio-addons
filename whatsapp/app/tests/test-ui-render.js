import assert from 'node:assert';
import { renderDashboard, renderMissingBuildHtml } from '../src/routes/spa.js';

export async function runUiRenderTests() {
  const htmlOutput = renderDashboard('mock-session-id');
  const fallbackOutput = renderMissingBuildHtml();

  assert.ok(htmlOutput.toLowerCase().includes('<!doctype html>'), 'Response includes DOCTYPE');
  assert.ok(htmlOutput.includes('--faserf-bg'), 'Fallback uses @faserf design tokens');
  assert.ok(htmlOutput.includes('--faserf-accent'), 'Fallback uses @faserf accent token');
  assert.ok(htmlOutput.includes('WhatsApp Gateway'), 'Fallback includes app title');
  assert.ok(!htmlOutput.includes('ReferenceError:'), 'No ReferenceError in output');
  assert.ok(!htmlOutput.includes('SyntaxError:'), 'No SyntaxError in output');
  assert.strictEqual(htmlOutput, fallbackOutput, 'renderDashboard delegates to SPA fallback');
  console.log('ALL SPA UI RENDER TESTS PASSED');
}
