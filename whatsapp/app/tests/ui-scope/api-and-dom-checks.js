import { readFileSync, existsSync, readdirSync } from 'fs';
import { join } from 'path';

// --------------------------------------------------------------------------
// Test 4: Check for duplicate route registrations in API files
// --------------------------------------------------------------------------
export function checkDuplicateRoutes({ apiDir, error, info }) {
  const apiFiles = [
    'messaging.js',
    'contacts.js',
    'groups.js',
    'channels.js',
    'session.js',
    'system.js',
    'ui_api.js',
    'moderation.js',
  ];

  for (const filename of apiFiles) {
    const filepath = join(apiDir, filename);
    if (!existsSync(filepath)) continue;

    const content = readFileSync(filepath, 'utf8');
    const routePattern = /app\.(get|post|put|delete|patch|all)\s*\(\s*['"]([^'"]+)['"]/g;
    const routes = new Map();

    let match;
    while ((match = routePattern.exec(content)) !== null) {
      const method = match[1].toUpperCase();
      const path = match[2];
      const key = `${method} ${path}`;

      if (routes.has(key)) {
        const lineNum = content.substring(0, match.index).split('\n').length;
        error(
          filename,
          lineNum,
          `Duplicate route registration: ${key} (first at line ${routes.get(key)})`
        );
      } else {
        const lineNum = content.substring(0, match.index).split('\n').length;
        routes.set(key, lineNum);
      }
    }

    info(`${filename}: Duplicate route check complete (${routes.size} routes)`);
  }
}

// --------------------------------------------------------------------------
// Test 5: Check Home Assistant API endpoints exist in backend Express routes
// --------------------------------------------------------------------------
export function checkHAEndpoints({ apiDir, error, info }) {
  const apiFiles = [
    'messaging.js',
    'contacts.js',
    'groups.js',
    'channels.js',
    'session.js',
    'system.js',
    'ui_api.js',
    'moderation.js',
  ];

  const registeredRoutes = new Set();
  for (const filename of apiFiles) {
    const filepath = join(apiDir, filename);
    if (!existsSync(filepath)) continue;
    const content = readFileSync(filepath, 'utf8');
    const routePattern = /app\.(get|post|put|delete|patch|all)\s*\(\s*['"]([^'"]+)['"]/g;
    let match;
    while ((match = routePattern.exec(content)) !== null) {
      const method = match[1].toUpperCase();
      const path = match[2];
      if (method === 'ALL') {
        registeredRoutes.add(`GET ${path}`);
        registeredRoutes.add(`POST ${path}`);
      } else {
        registeredRoutes.add(`${method} ${path}`);
      }
    }
  }

  // List of endpoints expected by the Home Assistant integration (ha-whatsapp / api.py)
  const expectedHAEndpoints = [
    'GET /status',
    'POST /session/start',
    'DELETE /session',
    'POST /session/pair',
    'GET /qr',
    'GET /stats',
    'GET /health',
    'POST /send_message',
    'POST /send_image',
    'POST /send_audio',
    'POST /send_document',
    'POST /send_video',
    'POST /send_location',
    'POST /send_contact',
    'POST /send_event',
    'POST /send_poll',
    'POST /send_reaction',
    'POST /send_list',
    'POST /send_buttons',
    'POST /revoke_message',
    'POST /edit_message',
    'POST /contacts/check',
    'GET /contacts',
    'GET /groups',
    'GET /chats',
    'POST /mark_as_read',
    'POST /set_presence',
    'POST /groups/create',
    'POST /groups/info',
    'POST /groups/participants/add',
    'POST /groups/participants/remove',
    'POST /groups/participants/promote',
    'POST /groups/participants/demote',
    'POST /groups/leave',
    'POST /groups/subject',
    'POST /groups/description',
    'POST /groups/settings',
    'POST /groups/invite_code',
    'POST /groups/revoke_invite',
    'POST /groups/join',
    'POST /contacts/profile_picture',
    'POST /contacts/about',
    'POST /contacts/block',
    'POST /contacts/unblock',
    'POST /star_message',
    'POST /unstar_message',
    'POST /pin_message',
    'POST /unpin_message',
    'POST /forward_message',
    'POST /send_status',
    'POST /chats/archive',
    'POST /chats/unarchive',
    'POST /chats/mute',
    'POST /chats/unmute',
    'POST /mark_as_unread',
    'POST /chats/clear',
    'POST /chats/delete',
    'GET /chats/messages',
    'POST /channels/info',

    'POST /channels/follow',
    'POST /channels/unfollow',
    'POST /channels/mute',
    'POST /channels/unmute',
    'POST /labels/add_to_chat',
    'POST /labels/remove_from_chat',
  ];

  for (const ep of expectedHAEndpoints) {
    if (!registeredRoutes.has(ep)) {
      error(
        'routes/api',
        0,
        `Missing required API endpoint for Home Assistant integration: '${ep}'`
      );
    }
  }

  info(`API endpoint check complete (${expectedHAEndpoints.length} HA endpoints validated)`);
}

// --------------------------------------------------------------------------
// Test 6: HTML View Tag Balance & DOM Hierarchy Validation
// --------------------------------------------------------------------------
export function checkHtmlViewTagBalance({ uiDir, error, info }) {
  const viewsDir = join(uiDir, 'views');
  if (!existsSync(viewsDir)) return;

  const viewFiles = readdirSync(viewsDir).filter((f) => f.endsWith('.html.js'));
  for (const vf of viewFiles) {
    const filePath = join(viewsDir, vf);
    const fileContent = readFileSync(filePath, 'utf8');

    const opens = (fileContent.match(/<div[\s>]/gi) || []).length;
    const closes = (fileContent.match(/<\/div>/gi) || []).length;

    if (opens !== closes) {
      error(
        join('views', vf),
        0,
        `Unbalanced <div> tags in view template! Found ${opens} open <div...> and ${closes} closing </div> (diff: ${opens - closes}). An extra or missing </div> will break the DOM layout and collapse scroll containers!`
      );
    }

    const secOpens = (fileContent.match(/<section[\s>]/gi) || []).length;
    const secCloses = (fileContent.match(/<\/section>/gi) || []).length;
    if (secOpens !== secCloses) {
      error(
        join('views', vf),
        0,
        `Unbalanced <section> tags in view template! Found ${secOpens} open <section...> and ${secCloses} closing </section> (diff: ${secOpens - secCloses}).`
      );
    }
  }

  info(`HTML View Tag Balance check complete (${viewFiles.length} view templates validated)`);
}

// --------------------------------------------------------------------------
// Test 7: UI Design Standards & UX Integrity Validation
// --------------------------------------------------------------------------
export function checkUiDesignStandards({ uiDir, error, info }) {
  const files = ['helpers.js', 'dashboard.js', 'chat.js'];
  for (const f of files) {
    const p = join(uiDir, f);
    if (!existsSync(p)) continue;
    const content = readFileSync(p, 'utf8');
    const lines = content.split('\n');

    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) return;

      // Rule: No native alert/confirm/prompt in client scripts (use showToast or custom modals)
      if (/(?:^|[^\w.])window\.(?:alert|confirm|prompt)\s*\(/.test(line)) {
        error(
          f,
          idx + 1,
          'Native window.alert/confirm/prompt detected. Use showToast() or custom modal dialogs.'
        );
      }

      // Rule: No distracting animate-pulse on active tab / persistent UI indicators
      if (/activeTab === [a-zA-Z.'"`]+\s*\?\s*['"][^'"]*animate-pulse/.test(line)) {
        error(f, idx + 1, 'Do not use animate-pulse on active navigation tab icons.');
      }

      // Rule: User identifiers in flex containers must truncate to prevent overflow
      if (
        /\b(?:user_id|jid|phone)\b/.test(line) &&
        /font-mono/.test(line) &&
        !/truncate/.test(line)
      ) {
        if (lines[idx - 1] && /flex\b/.test(lines[idx - 1]) && !/min-w-0/.test(lines[idx - 1])) {
          error(
            f,
            idx + 1,
            'Identifier in flex layout missing `truncate` / parent missing `min-w-0` (risk of layout blowout).'
          );
        }
      }
    });
  }

  // Also validate view templates for hardcoded solid white containers without dark mode counterparts
  const viewsDir = join(uiDir, 'views');
  if (existsSync(viewsDir)) {
    const viewFiles = readdirSync(viewsDir).filter((f) => f.endsWith('.html.js'));
    for (const vf of viewFiles) {
      const vp = join(viewsDir, vf);
      const vContent = readFileSync(vp, 'utf8');
      const vLines = vContent.split('\n');
      vLines.forEach((line, idx) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('<!--')) return;
        if (
          /(?:class|className)=["'][^"']*\bbg-white\b[^"']*["']/.test(line) &&
          !/dark:bg-/.test(line) &&
          !/qr|rounded-full/i.test(line)
        ) {
          error(
            join('views', vf),
            idx + 1,
            'Solid bg-white container missing dark mode counterpart.'
          );
        }
      });
    }
  }

  info(
    'UI Design Standards check complete (No native popups, layout overflow safe, dark mode compliant)'
  );
}
