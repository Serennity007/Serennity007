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
  check(!/Beijing Institute of Technology|北京理工大学|Tsinghua University|Peking University|清华大学|北京大学/.test(text), `${name}: a specific university name is not allowed for the current AI PhD identity`);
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
check(en.includes('AI PhD student at a 985 university in Beijing'), 'README.md: missing current identity "AI PhD student at a 985 university in Beijing"');
check(zh.includes('帝都 985 在读 AI PhD'), 'README.zh.md: missing current identity "帝都 985 在读 AI PhD"');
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

// Hero must stay present, accessible, and free of the removed graduate-school detail.
check(terminal.includes('role="img"') && terminal.includes('aria-labelledby="heroTitle heroDesc"'), 'terminal.svg: missing image role/label');
check(terminal.includes('Zhengtao') || terminal.includes('ZHENGTAO'), 'terminal.svg: missing name');
check(!/Beijing Institute of Technology|北京理工大学|Tsinghua University|Peking University|GUZHOU UNIVERSITY/.test(terminal), 'terminal.svg: removed university / typo returned');
check(terminal.includes('AI PhD Student') && terminal.includes('Beijing 985'), 'terminal.svg: missing current AI PhD identity');
check(terminal.includes('National Scholarship') && terminal.includes('murmurbay v0.2.0'), 'terminal.svg: selected-signal content changed unexpectedly');
check(terminalZh.includes('role="img"') && terminalZh.includes('aria-labelledby="heroTitle heroDesc"'), 'terminal-zh.svg: missing image role/label');
check(terminalZh.includes('梁正涛') && terminalZh.includes('帝都 985 在读 AI PhD'), 'terminal-zh.svg: missing localized name / current AI PhD identity');
check(terminalZh.includes('国家奖学金') && terminalZh.includes('murmurbay v0.2.0'), 'terminal-zh.svg: missing localized signals');
check(!/Beijing Institute of Technology|北京理工大学|Tsinghua University|Peking University|清华大学|北京大学|GUZHOU UNIVERSITY|undefined|NaN/.test(terminalZh), 'terminal-zh.svg: removed detail or placeholder returned');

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
