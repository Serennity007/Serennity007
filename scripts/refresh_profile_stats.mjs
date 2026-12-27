#!/usr/bin/env node
/**
 * Refresh assets/stats-dark.svg and assets/stats-light.svg from the public
 * GitHub API. No dependencies; Node.js 20+.
 *
 * Usage:
 *   node scripts/refresh_profile_stats.mjs
 *
 * Optional environment variables:
 *   GITHUB_TOKEN   avoids the low anonymous rate limit (set automatically in Actions)
 *   PROFILE_LOGIN  defaults to Serennity007
 *
 * Counts only original, non-fork public repositories for stars / forks / repo
 * totals. The repository total is labelled as public repos, not products:
 * many entries are curated lists, snapshots and small experiments.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets');
const LOGIN = process.env.PROFILE_LOGIN || 'Serennity007';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
const API = 'https://api.github.com';
const STATS_START = '<!-- stats-line:start -->';
const STATS_END = '<!-- stats-line:end -->';

const HEADERS = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'serennity-profile-stats',
  'X-GitHub-Api-Version': '2022-11-28'
};
if (TOKEN) HEADERS.Authorization = `Bearer ${TOKEN}`;

function esc(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

async function getJSON(url) {
  const response = await fetch(url, { headers: HEADERS });
  if (!response.ok) {
    throw new Error(`GitHub API ${response.status} for ${url}: ${(await response.text()).slice(0, 200)}`);
  }
  return { data: await response.json(), link: response.headers.get('link') || '' };
}

function nextLink(linkHeader) {
  const match = linkHeader.match(/<([^>]+)>;\s*rel="next"/);
  return match ? match[1] : null;
}

async function collectStats() {
  const { data: user } = await getJSON(`${API}/users/${LOGIN}`);
  let url = `${API}/users/${LOGIN}/repos?per_page=100&type=owner&sort=updated`;
  const repos = [];
  while (url) {
    const { data, link } = await getJSON(url);
    if (!Array.isArray(data)) throw new Error('Unexpected repositories response');
    repos.push(...data);
    url = nextLink(link);
  }

  const original = repos.filter((repo) => !repo.fork && !repo.private);
  const languageCounts = new Map();
  for (const repo of original) {
    if (!repo.language) continue;
    languageCounts.set(repo.language, (languageCounts.get(repo.language) || 0) + 1);
  }
  const topLanguages = [...languageCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  return {
    login: user.login,
    followers: user.followers,
    publicReposAll: user.public_repos,
    originalRepos: original.length,
    stars: original.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0),
    forks: original.reduce((sum, repo) => sum + (repo.forks_count || 0), 0),
    topLanguages,
    syncedAt: new Date().toISOString().slice(0, 10)
  };
}

const THEMES = {
  dark: {
    bgA: '#0d1928', bgB: '#080f19', border: '#223247', text: '#f1f5f9', muted: '#8195aa', faint: '#6f8399',
    cyan: '#22d3ee', violet: '#a78bfa', amber: '#fbbf24', line: '#dbeafe', chipBg: '#0e1c2d', chipBorder: '#283d55'
  },
  light: {
    bgA: '#ffffff', bgB: '#f5f8fb', border: '#d0d7de', text: '#1f2328', muted: '#57606a', faint: '#6e7781',
    cyan: '#0e7490', violet: '#6d28d9', amber: '#b45309', line: '#1f2328', chipBg: '#eef4f8', chipBorder: '#d4dde6'
  }
};

function renderStats(stats, themeName) {
  const t = THEMES[themeName];
  const W = 1120;
  const H = 150;
  const metrics = [
    { label: 'FOLLOWERS', value: stats.followers, color: t.cyan, x: 28 },
    { label: 'STARS', value: stats.stars, color: t.violet, x: 160 },
    { label: 'FORKS', value: stats.forks, color: t.amber, x: 276 },
    { label: 'PUBLIC REPOS', value: stats.originalRepos, color: t.text, x: 394 }
  ];

  const metricsSvg = metrics.map((item) => `
    <text x="${item.x}" y="74" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Arial, sans-serif" font-size="37" font-weight="800" letter-spacing="-.7" fill="${item.color}">${esc(item.value)}</text>
    <text x="${item.x + 1}" y="94" font-family="JetBrains Mono, Consolas, monospace" font-size="9.3" font-weight="600" letter-spacing="1.05" fill="${t.muted}">${esc(item.label)}</text>`).join('');

  let chipX = 606;
  const langChips = stats.topLanguages.map((item) => {
    const text = `${item.name.toUpperCase()} ${item.count}`;
    const width = Math.round(text.length * 5.8 + 19);
    const x = chipX;
    chipX += width + 6;
    return `<rect x="${x}" y="60" width="${width}" height="25" rx="7" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/><text x="${x + width / 2}" y="76.5" text-anchor="middle" font-family="JetBrains Mono, Consolas, monospace" font-size="9.2" font-weight="600" letter-spacing=".45" fill="${t.muted}">${esc(item.name.toUpperCase())}<tspan fill="${t.cyan}" font-weight="700"> ${esc(item.count)}</tspan></text>`;
  }).join('');

  const footnote = 'Original, non-fork public repos only — tools, curated lists & snapshots, not counted as standalone products. Synced daily.';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="stats-title-${themeName} stats-desc-${themeName}">
  <title id="stats-title-${themeName}">GitHub profile signal for @${esc(stats.login)}</title>
  <desc id="stats-desc-${themeName}">${esc(stats.followers)} followers, ${esc(stats.stars)} stars, ${esc(stats.forks)} forks and ${esc(stats.originalRepos)} original non-fork public repositories. Top languages: ${esc(stats.topLanguages.map((item) => `${item.name} ${item.count}`).join(', '))}. Synced ${esc(stats.syncedAt)}.</desc>
  <defs>
    <linearGradient id="bg-${themeName}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.bgA}"/><stop offset="1" stop-color="${t.bgB}"/></linearGradient>
    <linearGradient id="edge-${themeName}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${t.cyan}" stop-opacity=".9"/><stop offset="1" stop-color="${t.violet}" stop-opacity=".35"/></linearGradient>
    <radialGradient id="glow-${themeName}" cx="92%" cy="0%" r="55%"><stop offset="0" stop-color="${t.cyan}" stop-opacity="${themeName === 'dark' ? '.12' : '.08'}"/><stop offset="1" stop-color="${t.cyan}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="17" fill="url(#bg-${themeName})" stroke="${t.border}" stroke-width="1.5"/>
  <rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="17" fill="url(#glow-${themeName})"/>
  <rect x="24" y="1" width="170" height="2" rx="1" fill="url(#edge-${themeName})"/>
  <text x="26" y="28" font-family="JetBrains Mono, Consolas, monospace" font-size="10" font-weight="700" letter-spacing="1.35" fill="${t.cyan}">GITHUB SIGNAL / @${esc(stats.login.toUpperCase())}</text>
  <text x="1094" y="28" text-anchor="end" font-family="JetBrains Mono, Consolas, monospace" font-size="9.2" letter-spacing=".65" fill="${t.faint}">SYNCED ${esc(stats.syncedAt)} · AUTO-REFRESHED DAILY</text>
  ${metricsSvg}
  <line x1="574" y1="42" x2="574" y2="96" stroke="${t.muted}" stroke-opacity=".22" stroke-width="1"/>
  <text x="606" y="48" font-family="JetBrains Mono, Consolas, monospace" font-size="9.3" font-weight="600" letter-spacing="1.05" fill="${t.muted}">TOP LANGUAGES · BY REPO COUNT</text>
  ${langChips}
  <line x1="26" y1="112" x2="1094" y2="112" stroke="${t.muted}" stroke-opacity=".16" stroke-width="1"/>
  <text x="26" y="133" font-family="JetBrains Mono, Consolas, monospace" font-size="9.2" letter-spacing=".1" fill="${t.faint}">${esc(footnote)}</text>
</svg>
`;
}

function statsLine(stats, lang) {
  const langs = lang === 'zh'
    ? stats.topLanguages.map((item) => `${item.name} ${item.count}`).join('、')
    : stats.topLanguages.map((item) => `${item.name} ${item.count}`).join(', ');
  if (lang === 'zh') {
    return `**实时数据：** ${stats.followers} 位关注者 · ${stats.stars} Star · ${stats.forks} Fork · ${stats.originalRepos} 个原创非 fork 公开仓库 · 主要语言：${langs}。`;
  }
  return `**Live signal:** ${stats.followers} followers · ${stats.stars} stars · ${stats.forks} forks · ${stats.originalRepos} original non-fork public repos · top languages: ${langs}.`;
}

function updateReadmeStats(stats) {
  const changed = [];
  for (const [file, lang] of [['README.md', 'en'], ['README.zh.md', 'zh']]) {
    const full = path.join(ROOT, file);
    const text = readFileSync(full, 'utf8');
    const startCount = text.split(STATS_START).length - 1;
    const endCount = text.split(STATS_END).length - 1;
    if (startCount !== 1 || endCount !== 1 || text.indexOf(STATS_END) < text.indexOf(STATS_START)) {
      throw new Error(`${file}: expected exactly one ordered pair of ${STATS_START} / ${STATS_END}`);
    }
    const a = text.indexOf(STATS_START) + STATS_START.length;
    const b = text.indexOf(STATS_END);
    const next = `${text.slice(0, a)}\n${statsLine(stats, lang)}\n${text.slice(b)}`;
    if (next !== text) {
      writeFileSync(full, next, 'utf8');
      changed.push(file);
    }
  }
  return changed;
}

const stats = await collectStats();
if (!stats.topLanguages.length) throw new Error('No languages found; refusing to write empty stats');
mkdirSync(OUT, { recursive: true });
for (const themeName of Object.keys(THEMES)) {
  const file = path.join(OUT, `stats-${themeName}.svg`);
  writeFileSync(file, renderStats(stats, themeName), 'utf8');
  console.log(`wrote ${path.relative(ROOT, file)}`);
}
const changedReadmes = updateReadmeStats(stats);
console.log(changedReadmes.length ? `updated text stats: ${changedReadmes.join(', ')}` : 'README text stats already current');
console.log(JSON.stringify(stats, null, 2));
