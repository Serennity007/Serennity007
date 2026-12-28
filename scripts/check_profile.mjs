#!/usr/bin/env node
/**
 * Offline consistency checks for the GitHub profile repository.
 * Run: node scripts/check_profile.mjs
 *
 * Guards the parts that are easy to break when several update jobs touch the
 * READMEs: local image references, the repo-catalog generated block, the
 * auto-refreshed stats text mirrors, project card coverage, and stale claims.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const notices = [];

function check(condition, message) {
  if (!condition) errors.push(message);
}

function read(rel) {
  const full = path.join(ROOT, rel);
  check(existsSync(full), `missing file: ${rel}`);
  return existsSync(full) ? readFileSync(full, 'utf8') : '';
}

function count(text, needle) {
  return text.split(needle).length - 1;
}

function block(text, start, end) {
  const a = text.indexOf(start);
  const b = text.indexOf(end, a + start.length);
  return a === -1 || b === -1 ? null : text.slice(a + start.length, b).trim();
}

const REQUIRED = [
  '.github/terminal.svg',
  '.github/terminal-zh.svg',
  'README.md',
  'README.zh.md',
  'CONTEXT.md',
  'assets/murmurbay-now.jpg',
  'assets/stats-dark.svg',
  'assets/stats-light.svg',
  'scripts/build_project_cards.mjs',
  'scripts/refresh_profile_stats.mjs',
  'scripts/check_profile.mjs',
  '.github/workflows/profile-refresh.yml',
  '.github/workflows/profile-check.yml',
  '.github/workflows/snake.yml'
];
for (const rel of REQUIRED) check(existsSync(path.join(ROOT, rel)), `required file missing: ${rel}`);

const CARD_SLUGS = ['murmurbay', 'quant', 'xss-audit', 'agent-trace', 'paper-zh', 'agent-memory', 'futures', 'stock-rss'];
const zhSuffix = (slug) => (slug.endsWith('-zh') ? 'cn' : 'zh');
// The owner's 2026-12-28 instruction: no personal identity, degree or school
// labels in public profile copy — write about the work directly.
const IDENTITY_BANNED = /AI\s*PhD|985|Education|教育背景|在读博士|AI\s+[Rr]esearcher|AI\s*研究者|开源开发者|Open-Source Builder|Beijing Institute of Technology|北京理工大学|Tsinghua|Peking University|清华|北大/i;
for (const slug of CARD_SLUGS) {
  const rel = `assets/card-${slug}.svg`;
  check(existsSync(path.join(ROOT, rel)), `project card missing: ${rel}`);
  const zhRel = `assets/card-${slug}-${zhSuffix(slug)}.svg`;
  check(existsSync(path.join(ROOT, zhRel)), `Chinese project card missing: ${zhRel}`);
}

const en = read('README.md');
const zh = read('README.zh.md');
const terminal = read('.github/terminal.svg');
const terminalZh = read('.github/terminal-zh.svg');
const statsDark = read('assets/stats-dark.svg');
const statsLight = read('assets/stats-light.svg');

for (const [name, text] of [['README.md', en], ['README.zh.md', zh]]) {
  check(text.length > 5000, `${name}: unexpectedly short`);
  check(!/\bTODO\b|FIXME|undefined|NaN/.test(text), `${name}: contains TODO/FIXME/undefined/NaN`);
  check(!/60\+\s*(?:open-source|开源项目|open source)/i.test(text), `${name}: stale "60+" project claim`);
  check(!/35 Projects|285\+ Prompts|324\/340/.test(text), `${name}: stale banner metrics`);
  check(!IDENTITY_BANNED.test(text), `${name}: identity / degree / school wording must not be written`);
  check(/\]\(README\.md\)|\]\(README\.zh\.md\)/.test(text), `${name}: missing language switcher`);

  // Local image and srcset references must exist.
  const refs = [
    ...[...text.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]),
    ...[...text.matchAll(/srcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((part) => part.trim().split(/\s+/)[0]))
  ].filter((ref) => !/^https?:/i.test(ref));
  for (const ref of new Set(refs)) {
    check(existsSync(path.join(ROOT, ref)), `${name}: local image reference missing: ${ref}`);
  }

  // Localised hero, eight localised cards and text links for mobile / screen readers.
  const isZh = name === 'README.zh.md';
  const heroRef = isZh ? '.github/terminal-zh.svg' : '.github/terminal.svg';
  check(text.includes(`src="${heroRef}"`), `${name}: missing localised hero ${heroRef}`);
  for (const slug of CARD_SLUGS) {
    const cardRef = isZh ? `assets/card-${slug}-${zhSuffix(slug)}.svg` : `assets/card-${slug}.svg`;
    check(text.includes(cardRef), `${name}: missing card ${cardRef}`);
  }
  check(text.includes('Prefer text?') || text.includes('更喜欢纯文字？'), `${name}: missing plain-text project links`);

  // Now must remain single-column for GitHub mobile.
  check(!/## (?:Now|现在)\s*\n\s*<table>/.test(text), `${name}: Now section regressed to a two-column table`);

  // Exactly one ordered repo-catalog generated block.
  check(count(text, '<!-- featured-projects:start -->') === 1 && count(text, '<!-- featured-projects:end -->') === 1
    && text.indexOf('<!-- featured-projects:start -->') < text.indexOf('<!-- featured-projects:end -->'),
  `${name}: featured-projects markers must appear exactly once and in order`);
  check(/<details>\s*<summary><strong>(?:Maintenance shortlist|维护短名单)<\/strong>[\s\S]*?<!-- featured-projects:start -->/.test(text),
    `${name}: synced shortlist is not wrapped in its collapsed details block`);

  // Exactly one ordered stats text mirror.
  check(count(text, '<!-- stats-line:start -->') === 1 && count(text, '<!-- stats-line:end -->') === 1
    && text.indexOf('<!-- stats-line:start -->') < text.indexOf('<!-- stats-line:end -->'),
  `${name}: stats-line markers must appear exactly once and in order`);
  check(!/\*\*\s*\*\*/.test(block(text, '<!-- stats-line:start -->', '<!-- stats-line:end -->') || ''), `${name}: empty stats mirror`);
}

const enBlock = block(en, '<!-- featured-projects:start -->', '<!-- featured-projects:end -->');
const zhBlock = block(zh, '<!-- featured-projects:start -->', '<!-- featured-projects:end -->');
check(en.includes('I work on agent collaboration, agent safety, and multimodal LLM safety'), 'README.md: missing direct research-focus line');
check(zh.includes('关注智能体协作、智能体安全与多模态大模型安全'), 'README.zh.md: missing direct research-focus line');
check(Boolean(enBlock), 'README.md: featured-projects block not found');
check(Boolean(zhBlock), 'README.zh.md: featured-projects block not found');
const syncedProjects = (text) => [...(text || '').matchAll(/^\| \[([a-z0-9-]+)\]\(https:\/\/github\.com\/Serennity007\//gm)].map((m) => m[1]);
const enSynced = syncedProjects(enBlock);
const zhSynced = syncedProjects(zhBlock);
check(enSynced.length === 6, `featured-projects table must contain six focus projects (got ${enSynced.length})`);
check(zhSynced.length === 6, `README.zh.md featured-projects table must contain six focus projects (got ${zhSynced.length})`);
check(enSynced.join(',') === zhSynced.join(','), 'featured-projects project order differs between English and Chinese READMEs');

// Project cards (English and Chinese) should be well-formed SVG fragments with unique titles.
for (const slug of CARD_SLUGS) {
  for (const suffix of ['', `-${zhSuffix(slug)}`]) {
    const rel = `assets/card-${slug}${suffix}.svg`;
    const svg = read(rel);
    const idBase = `${slug}${suffix}`;
    check(svg.startsWith('<svg ') && svg.trimEnd().endsWith('</svg>'), `${rel}: invalid SVG wrapper`);
    check(svg.includes(`<title id="title-${idBase}">`), `${rel}: missing accessible title`);
    check(!/undefined|NaN|TODO/.test(svg), `${rel}: placeholder value in SVG`);
    if (suffix) check(/[\u4e00-\u9fff]/.test(svg), `${rel}: expected Chinese copy`);
  }
}

// Hero must stay present, accessible, and free of identity/degree/school labels.
check(terminal.includes('role="img"') && terminal.includes('aria-labelledby="heroTitle heroDesc"'), 'terminal.svg: missing image role/label');
check(terminal.includes('Zhengtao') || terminal.includes('ZHENGTAO'), 'terminal.svg: missing name');
check(!IDENTITY_BANNED.test(terminal) && !/GUZHOU UNIVERSITY/.test(terminal), 'terminal.svg: identity / school wording or typo returned');
check(terminal.includes('Agent collaboration') && terminal.includes('Open tools') && terminal.includes('reproducible demos'), 'terminal.svg: missing direct research/build lines');
check(terminal.includes('National Scholarship') && terminal.includes('murmurbay v0.2.0'), 'terminal.svg: selected-signal content changed unexpectedly');
check(terminalZh.includes('role="img"') && terminalZh.includes('aria-labelledby="heroTitle heroDesc"'), 'terminal-zh.svg: missing image role/label');
check(terminalZh.includes('梁正涛') && terminalZh.includes('智能体协作') && terminalZh.includes('开源工具'), 'terminal-zh.svg: missing localized name / direct research-build lines');
check(terminalZh.includes('国家奖学金') && terminalZh.includes('murmurbay v0.2.0'), 'terminal-zh.svg: missing localized signals');
check(!IDENTITY_BANNED.test(terminalZh) && !/GUZHOU UNIVERSITY|undefined|NaN/.test(terminalZh), 'terminal-zh.svg: identity / school wording or placeholder returned');

// Stats SVG + text mirror must agree for all four counters.
const num = (text) => Number(String(text).replace(/,/g, ''));
function countersFromDesc(svg, name) {
  const m = svg.match(/([\d,]+) followers, ([\d,]+) stars, ([\d,]+) forks and ([\d,]+) original non-fork public repositories/);
  check(Boolean(m), `${name}: stats description counters not found`);
  return m ? m.slice(1, 5).map(num) : null;
}
const descValues = countersFromDesc(statsDark, 'assets/stats-dark.svg');
const lightValues = countersFromDesc(statsLight, 'assets/stats-light.svg');
if (descValues && lightValues) check(descValues.join(',') === lightValues.join(','), 'stats-dark.svg and stats-light.svg disagree');

const enMirror = (block(en, '<!-- stats-line:start -->', '<!-- stats-line:end -->') || '').match(/\*\*Live signal:\*\* ([\d,]+) followers · ([\d,]+) stars · ([\d,]+) forks · ([\d,]+) original non-fork public repos/);
const zhMirror = (block(zh, '<!-- stats-line:start -->', '<!-- stats-line:end -->') || '').match(/\*\*实时数据：\*\* ([\d,]+) 位关注者 · ([\d,]+) Star · ([\d,]+) Fork · ([\d,]+) 个原创非 fork 公开仓库/);
check(Boolean(enMirror), 'README.md: stats text mirror has unexpected format');
check(Boolean(zhMirror), 'README.zh.md: stats text mirror has unexpected format');
if (descValues && enMirror) check(descValues.join(',') === enMirror.slice(1, 5).map(num).join(','), 'README.md stats mirror does not match stats-dark.svg (run refresh_profile_stats.mjs)');
if (descValues && zhMirror) check(descValues.join(',') === zhMirror.slice(1, 5).map(num).join(','), 'README.zh.md stats mirror does not match stats-dark.svg (run refresh_profile_stats.mjs)');

// Stats line must sit directly below the stats card picture.
for (const [name, text] of [['README.md', en], ['README.zh.md', zh]]) {
  const pic = text.indexOf('assets/stats-dark.svg');
  const line = text.indexOf('<!-- stats-line:start -->');
  check(pic !== -1 && line > pic && line - pic < 420, `${name}: stats text mirror is not placed under the stats card`);
}

const stats = descValues || [];
if (!errors.length) {
  notices.push(`Profile check OK · 2 READMEs · ${CARD_SLUGS.length * 2} cards (8 EN + 8 ZH) · ${stats.join('/')} (followers/stars/forks/repos)`);
}

for (const line of notices) console.log(line);
if (errors.length) {
  console.error(`\nProfile check FAILED with ${errors.length} problem(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
