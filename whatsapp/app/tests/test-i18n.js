import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runLocaleChecks } from './i18n/locale-checks.js';
import { runBotRepliesAndSourceChecks } from './i18n/bot-replies-and-source-checks.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let failed = 0;
function assertTest(condition, message) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    failed++;
  } else {
    console.log(`✅ PASSED: ${message}`);
  }
}

async function runI18nTests() {
  console.log('🌐 Running Dynamic i18n & Translation Parity Unit Tests');
  console.log('======================================================');

  const { localesMap, enDict } = runLocaleChecks({ testsDir: __dirname, assertTest });
  await runBotRepliesAndSourceChecks({ testsDir: __dirname, assertTest, localesMap, enDict });

  if (failed > 0) {
    throw new Error(`i18n unit tests failed with ${failed} error(s)`);
  }
  console.log('======================================================');
  console.log('✅ ALL i18N TESTS PASSED SUCCESSFULLY\n');
}

export { runI18nTests };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runI18nTests().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
