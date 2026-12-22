import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { Client } = require('/wiki/backend/node_modules/pg');

const MARIADB = {
  host: process.env.V2_DB_HOST || '',
  port: String(process.env.V2_DB_PORT || '3306'),
  user: process.env.V2_DB_USER || '',
  pass: process.env.V2_DB_PASS || '',
  db: process.env.V2_DB_NAME || 'wiki',
};

const PG_SCHEMA = process.env.DB_SCHEMA || 'wiki';
const REPORT_FILE = process.env.MIGRATION_REPORT_FILE || '/config/backups/wiki_v2_migration_report.json';

function queryMariaJson(sql) {
  const args = [
    '-h', MARIADB.host,
    '-P', MARIADB.port,
    '-u', MARIADB.user,
    '--skip-ssl',
    '--batch',
    '--raw',
    '--skip-column-names',
    MARIADB.db,
    '-e', sql,
  ];
  const out = execFileSync('mariadb', args, {
    env: { ...process.env, MYSQL_PWD: MARIADB.pass },
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  }).trim();
  if (!out) return [];
  return out.split('\n').filter(Boolean).map((line) => JSON.parse(line));
}

function tableExistsMaria(name) {
  const rows = queryMariaJson(
    `SELECT JSON_OBJECT('n', COUNT(*)) FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = '${name.replace(/'/g, '')}';`
  );
  return Number(rows[0]?.n || 0) > 0;
}

function deterministicUuid(prefix, legacyId) {
  const hash = crypto.createHash('sha256').update(`wikijs-v2:${prefix}:${legacyId}`).digest('hex');
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

async function main() {
  if (!MARIADB.host || !MARIADB.user) {
    throw new Error('Missing MariaDB connection environment variables (V2_DB_HOST / V2_DB_USER).');
  }

  const report = {
    startedAt: new Date().toISOString(),
    source: `${MARIADB.host}:${MARIADB.port}/${MARIADB.db}`,
    targetSchema: PG_SCHEMA,
    tables: {},
    warnings: [],
  };

  const pg = new Client({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  });

  await pg.connect();
  try {
    const schemaIdent = `"${PG_SCHEMA.replace(/"/g, '""')}"`;
    await pg.query(`SET search_path TO ${schemaIdent}, public;`);

    const siteRes = await pg.query('SELECT id FROM sites ORDER BY "createdAt" ASC LIMIT 1;');
    if (siteRes.rows.length === 0) {
      throw new Error(`No default site found in ${PG_SCHEMA}.sites. Initialize Wiki.js v3 schema first.`);
    }
    const siteId = siteRes.rows[0].id;

    // 1. Groups
    const groupIdMap = new Map();
    if (tableExistsMaria('groups')) {
      const rows = queryMariaJson(
        "SELECT JSON_OBJECT('id', id, 'name', name, 'permissions', permissions, 'pageRules', pageRules, 'redirectOnLogin', redirectOnLogin, 'isSystem', isSystem) FROM `groups`;"
      );
      let migrated = 0;
      for (const r of rows) {
        const gid = deterministicUuid('group', r.id);
        groupIdMap.set(String(r.id), gid);
        const perms = typeof r.permissions === 'string' ? JSON.parse(r.permissions || '[]') : (r.permissions || []);
        const rules = typeof r.pageRules === 'string' ? JSON.parse(r.pageRules || '[]') : (r.pageRules || []);
        const res = await pg.query(
          `INSERT INTO groups (id, name, permissions, rules, "redirectOnLogin", "isSystem")
           VALUES ($1, $2, $3::jsonb, $4::jsonb, $5, $6)
           ON CONFLICT (id) DO NOTHING;`,
          [gid, r.name || `Group ${r.id}`, JSON.stringify(perms), JSON.stringify(rules), r.redirectOnLogin || '', Boolean(r.isSystem)]
        );
        migrated += res.rowCount || 0;
      }
      report.tables.groups = { source: rows.length, inserted: migrated };
    }

    // 2. Users
    const userIdMap = new Map();
    if (tableExistsMaria('users')) {
      const rows = queryMariaJson(
        "SELECT JSON_OBJECT('id', id, 'email', email, 'name', name, 'password', password, 'providerKey', providerKey, 'isSystem', isSystem, 'isActive', isActive) FROM `users`;"
      );
      let migrated = 0;
      for (const r of rows) {
        if (!r.email) continue;
        const email = String(r.email).trim().toLowerCase();
        const existing = await pg.query('SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1;', [email]);
        if (existing.rows.length > 0) {
          userIdMap.set(String(r.id), existing.rows[0].id);
          continue;
        }
        const uid = deterministicUuid('user', r.id);
        userIdMap.set(String(r.id), uid);
        const auth = {
          provider: r.providerKey || 'local',
          password: r.password || '',
        };
        const meta = {
          migratedFromV2: true,
          legacyId: r.id,
          isActive: Boolean(r.isActive),
          isSystem: Boolean(r.isSystem),
        };
        const res = await pg.query(
          `INSERT INTO users (id, email, name, auth, meta)
           VALUES ($1, $2, $3, $4::jsonb, $5::jsonb)
           ON CONFLICT (email) DO NOTHING;`,
          [uid, email, r.name || email, JSON.stringify(auth), JSON.stringify(meta)]
        );
        migrated += res.rowCount || 0;
      }
      report.tables.users = { source: rows.length, inserted: migrated };
    }

    // 3. UserGroups
    if (tableExistsMaria('userGroups')) {
      const rows = queryMariaJson(
        "SELECT JSON_OBJECT('userId', userId, 'groupId', groupId) FROM `userGroups`;"
      );
      let migrated = 0;
      for (const r of rows) {
        const uid = userIdMap.get(String(r.userId));
        const gid = groupIdMap.get(String(r.groupId));
        if (!uid || !gid) continue;
        const res = await pg.query(
          `INSERT INTO "userGroups" ("userId", "groupId") VALUES ($1, $2) ON CONFLICT DO NOTHING;`,
          [uid, gid]
        );
        migrated += res.rowCount || 0;
      }
      report.tables.userGroups = { source: rows.length, inserted: migrated };
    }

    // 4. Tags
    const tagRows = tableExistsMaria('tags')
      ? queryMariaJson("SELECT JSON_OBJECT('id', id, 'tag', tag, 'title', title) FROM `tags`;")
      : [];
    let tagsMigrated = 0;
    const tagNameById = new Map();
    for (const r of tagRows) {
      if (!r.tag) continue;
      tagNameById.set(String(r.id), r.tag);
      const tid = deterministicUuid('tag', r.id);
      const res = await pg.query(
        `INSERT INTO tags (id, tag, "usageCount", "siteId")
         VALUES ($1, $2, 0, $3)
         ON CONFLICT ("siteId", tag) DO NOTHING;`,
        [tid, String(r.tag).slice(0, 255), siteId]
      );
      tagsMigrated += res.rowCount || 0;
    }
    if (tagRows.length > 0) {
      report.tables.tags = { source: tagRows.length, inserted: tagsMigrated };
    }

    // Page -> tag names map
    const pageTagsMap = new Map();
    if (tableExistsMaria('pageTags')) {
      const ptRows = queryMariaJson("SELECT JSON_OBJECT('pageId', pageId, 'tagId', tagId) FROM `pageTags`;");
      for (const pt of ptRows) {
        const tagName = tagNameById.get(String(pt.tagId));
        if (!tagName) continue;
        const key = String(pt.pageId);
        if (!pageTagsMap.has(key)) pageTagsMap.set(key, []);
        pageTagsMap.get(key).push(tagName);
      }
    }

    // 5. Pages
    if (tableExistsMaria('pages')) {
      const defaultUserRes = await pg.query('SELECT id FROM users ORDER BY "createdAt" ASC LIMIT 1;');
      const fallbackUserId = defaultUserRes.rows[0]?.id || null;
      if (!fallbackUserId) {
        throw new Error(`No users found in ${PG_SCHEMA}.users; cannot assign authorId/creatorId for migrated pages.`);
      }

      const rows = queryMariaJson(
        "SELECT JSON_OBJECT('id', id, 'path', path, 'hash', hash, 'title', title, 'description', description, 'isPublished', isPublished, 'content', content, 'render', render, 'contentType', contentType, 'editorKey', editorKey, 'localeCode', localeCode, 'authorId', authorId, 'creatorId', creatorId) FROM `pages`;"
      );
      let migrated = 0;
      for (const r of rows) {
        const pid = deterministicUuid('page', r.id);
        const locale = String(r.localeCode || 'en').slice(0, 255);
        const pagePath = String(r.path || `migrated-${r.id}`).slice(0, 255);
        const hash = String(r.hash || crypto.createHash('sha1').update(`${locale}:${pagePath}`).digest('hex')).slice(0, 255);
        const publishState = r.isPublished ? 'published' : 'draft';
        const tags = pageTagsMap.get(String(r.id)) || [];
        const contentType = String(r.contentType || 'markdown').slice(0, 255);
        const editor = String(r.editorKey || contentType || 'markdown').slice(0, 255);
        const authorId = userIdMap.get(String(r.authorId)) || fallbackUserId;
        const creatorId = userIdMap.get(String(r.creatorId)) || authorId;
        const config = {
          migratedFromV2: true,
        };
        const res = await pg.query(
          `INSERT INTO pages (id, locale, path, hash, title, description, "publishState", config, content, render, tags, editor, "contentType", "authorId", "creatorId", "siteId")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, $11::text[], $12, $13, $14, $15, $16)
           ON CONFLICT DO NOTHING;`,
          [
            pid,
            locale,
            pagePath,
            hash,
            String(r.title || pagePath).slice(0, 255),
            r.description ? String(r.description).slice(0, 255) : null,
            publishState,
            JSON.stringify(config),
            r.content || '',
            r.render || '',
            tags,
            editor,
            contentType,
            authorId,
            creatorId,
            siteId,
          ]
        );
        migrated += res.rowCount || 0;
      }
      report.tables.pages = { source: rows.length, inserted: migrated };
    }

    report.completedAt = new Date().toISOString();
    report.status = 'ok';
    fs.mkdirSync(REPORT_FILE.split('/').slice(0, -1).join('/'), { recursive: true });
    fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report));
  } finally {
    await pg.end();
  }
}

main().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
