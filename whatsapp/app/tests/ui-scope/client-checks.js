import { readFileSync, existsSync, readdirSync } from 'fs';
import { join } from 'path';

// --------------------------------------------------------------------------
// Test 1: Check window.X = X exports have matching top-level definitions
// --------------------------------------------------------------------------
export function checkWindowExports({ uiDir, error, info }, filename) {
  const filepath = join(uiDir, filename);
  if (!existsSync(filepath)) {
    error(filename, 0, `File not found: ${filepath}`);
    return;
  }

  const content = readFileSync(filepath, 'utf8');
  const lines = content.split('\n');

  // Find all top-level function/const/let/var declarations
  const topLevelDefs = new Set();
  let braceDepth = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Track brace depth to determine top-level scope
    for (const char of line) {
      if (char === '{') braceDepth++;
      if (char === '}') braceDepth--;
    }

    // Only consider definitions at top-level (braceDepth === 0 or 1 for the line that opens)
    if (braceDepth <= 1) {
      // Match: function name(...) or async function name(...)
      const funcMatch = line.match(/^\s*(?:async\s+)?function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/);
      if (funcMatch) topLevelDefs.add(funcMatch[1]);

      // Match: const/let/var name = ...
      const varMatch = line.match(/^\s*(?:const|let|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=/);
      if (varMatch) topLevelDefs.add(varMatch[1]);
    }
  }

  // Find all window.X = X assignments (skip JS literal keywords)
  const JS_LITERALS = new Set(['true', 'false', 'null', 'undefined', 'NaN', 'Infinity']);
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(
      /^\s*window\.([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*;/
    );
    if (match) {
      const windowProp = match[1];
      const refName = match[2];
      if (!JS_LITERALS.has(refName) && !topLevelDefs.has(refName)) {
        error(
          filename,
          i + 1,
          `window.${windowProp} = ${refName} — but '${refName}' is NOT defined at top-level scope. This will cause a ReferenceError that crashes the entire script.`
        );
      }
    }
  }

  info(`${filename}: window.X export check complete (${topLevelDefs.size} top-level defs found)`);
}

// --------------------------------------------------------------------------
// Test 2: Check HTML onclick/onsubmit/onchange handlers reference exported functions
// --------------------------------------------------------------------------
export function checkHtmlHandlers({ uiDir, error, info }) {
  const indexPath = join(uiDir, 'index.js');
  if (!existsSync(indexPath)) {
    error('index.js', 0, 'index.js not found');
    return;
  }

  const content = readFileSync(indexPath, 'utf8');

  // Collect all window.X exports from ALL UI files
  const windowExports = new Set();
  for (const file of ['helpers.js', 'dashboard.js', 'chat.js', 'index.js']) {
    const filePath = join(uiDir, file);
    if (!existsSync(filePath)) continue;
    const fileContent = readFileSync(filePath, 'utf8');
    const exportMatches = fileContent.matchAll(/window\.([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=/g);
    for (const m of exportMatches) {
      windowExports.add(m[1]);
    }
  }

  // Also add functions defined directly in index.js with window.X = function pattern
  const indexFuncMatches = content.matchAll(
    /window\.([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=\s*(?:function|async function|\()/g
  );
  for (const m of indexFuncMatches) {
    windowExports.add(m[1]);
  }

  // Find all inline event handlers in HTML strings
  const lines = content.split('\n');
  const handlerPattern =
    /on(?:click|submit|change|input|focus|blur|keydown|keyup|keypress|mouseover|mouseout|mouseenter|mouseleave|contextmenu|dblclick|load|error)\s*=\s*"([^"]+)"/gi;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let match;
    while ((match = handlerPattern.exec(line)) !== null) {
      const handlerCode = match[1];
      // Extract function name(s) from handler expressions like "functionName()" or "fn1(); fn2()"
      const funcCalls = handlerCode.matchAll(/\b([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/g);
      for (const funcCall of funcCalls) {
        const funcName = funcCall[1];
        // Skip built-in/common functions and DOM methods
        const skipList = new Set([
          'event',
          'this',
          'return',
          'window',
          'document',
          'console',
          'alert',
          'confirm',
          'prompt',
          'setTimeout',
          'setInterval',
          'clearTimeout',
          'clearInterval',
          'parseInt',
          'parseFloat',
          'encodeURIComponent',
          'decodeURIComponent',
          'JSON',
          'Array',
          'Object',
          'String',
          'Number',
          'Boolean',
          'Date',
          'Math',
          'RegExp',
          'Error',
          'open',
          'close',
          'focus',
          'blur',
          'remove',
          'stopPropagation',
          'preventDefault',
          'scale',
          'trim',
          'split',
          'join',
          'map',
          'filter',
          'push',
          'pop',
          'shift',
          'splice',
          'toString',
          'valueOf',
          'hasOwnProperty',
          'includes',
          'replace',
          'match',
          'indexOf',
          'substring',
          'charAt',
          'toLowerCase',
          'toUpperCase',
          'fetch',
          'then',
          'catch',
        ]);
        if (skipList.has(funcName)) {
          continue;
        }
        if (!windowExports.has(funcName)) {
          error(
            'index.js',
            i + 1,
            `HTML handler references '${funcName}()' but no 'window.${funcName}' export found in any UI file`
          );
        }
      }
    }
  }

  info(`index.js: HTML handler check complete (${windowExports.size} window exports found)`);
}

// --------------------------------------------------------------------------
// Test 3: Syntax validation of all UI JS files
// --------------------------------------------------------------------------
export function checkSyntax({ uiDir, error, info }, filename) {
  const filepath = join(uiDir, filename);
  if (!existsSync(filepath)) return;

  const content = readFileSync(filepath, 'utf8');

  // Use Node.js to parse as a script — this catches real syntax errors
  // We wrap in a function body to allow top-level return, and use a
  // relaxed parse that mirrors how these files are inlined into <script>
  try {
    eval(`(function(){ ${content} })`);
    info(`${filename}: Syntax validation passed`);
  } catch (e) {
    if (e instanceof SyntaxError) {
      error(filename, 0, `Syntax error: ${e.message}`);
    }
    // Other errors (ReferenceError from undefined vars) are expected
    // because these files depend on each other — we only care about SyntaxError
    else {
      info(`${filename}: Syntax validation passed (runtime errors expected in isolation)`);
    }
  }
}

export function checkNoEsModuleKeywords({ uiDir, error, info }) {
  const filesToCheck = ['helpers.js', 'dashboard.js', 'chat.js'];
  const dashDir = join(uiDir, 'dashboard');
  if (existsSync(dashDir)) {
    const dashFiles = readdirSync(dashDir).filter((f) => f.endsWith('.js'));
    for (const df of dashFiles) {
      filesToCheck.push(join('dashboard', df));
    }
  }

  for (const relFile of filesToCheck) {
    const filepath = join(uiDir, relFile);
    if (!existsSync(filepath)) continue;
    const content = readFileSync(filepath, 'utf8');
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/^\s*export\s+/.test(line) || /^\s*import\s+/.test(line)) {
        error(
          relFile,
          i + 1,
          `Found ES module keyword '${line.trim().split(' ')[0]}' in inline client script. Inline scripts do not use type="module" and will throw a SyntaxError on page load.`
        );
      }
    }
  }
  info('No forbidden ES module keywords (export/import) found in inline UI client scripts');
}
