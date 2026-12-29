#!/usr/bin/env node
/**
 * Build the eight project cards embedded in the profile README.
 * Pure Node.js: no install step. Run `node scripts/build_project_cards.mjs`.
 *
 * Copy rules for this repo:
 *  - only describe features that exist in the linked public repository;
 *  - do not invent user numbers, benchmark wins, returns or funding;
 *  - keep every card dark so it reads on both GitHub themes.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets');
const W = 600;
const H = 240;

const cards = [
  {
    slug: 'murmurbay',
    kicker: '01 / FLAGSHIP · MULTI-AGENT SIMULATION',
    title: 'MurmurBay',
    titleSize: 30,
    desc: [
      'One sentence in, a bay of self-interested residents out.',
      '12 agents, 4 scenarios, 24-seed scans and counterfactual stones.',
      'Zero runtime deps. Optional LLM voices never change the verdict.'
    ],
    chips: ['LIVE DEMO', 'ZERO RUNTIME DEPS', '35 TESTS'],
    accent: '#ffb268',
    accent2: '#70e2d3',
    motif: 'network'
  },
  {
    slug: 'quant',
    repo: 'awesome-stock-quant-skills',
    kicker: '02 / QUANT RESEARCH · AGENT SKILLS',
    title: 'awesome-stock-quant-skills',
    titleSize: 21,
    desc: [
      'Investment research as Agent Skills and Python: screening, factor',
      'ranking, multi-framework consensus and cost-aware backtesting.',
      '38 original Skills · 40 scripts · a one-command offline demo.'
    ],
    chips: ['CSV INPUT', 'PERCENTILE RANKS', 'TRADING COSTS'],
    accent: '#fbbf24',
    accent2: '#34d399',
    motif: 'candles'
  },
  {
    slug: 'xss-audit',
    repo: 'xss-audit-desktop',
    kicker: '03 / SECURITY · SOURCE REVIEW',
    title: 'xss-audit-desktop',
    titleSize: 25,
    desc: [
      'Bilingual desktop app + CLI for source review: bounded JS / TS /',
      'Python AST flow evidence, local triage, HTML & SARIF reports.',
      'Optional AI review with your own API key.'
    ],
    chips: ['DESKTOP + CLI', 'AST FLOW', 'SARIF'],
    accent: '#f87171',
    accent2: '#22d3ee',
    motif: 'shield'
  },
  {
    slug: 'agent-trace',
    repo: 'agent-trace',
    kicker: '04 / DEVTOOLS · AGENT OBSERVABILITY',
    title: 'agent-trace',
    titleSize: 28,
    desc: [
      'See where your coding agent\'s tokens go. Local analytics for',
      'Claude, Cursor and Kimi Code: tokens, tool health, cost estimate.',
      'One command, local logs, no dashboard account.'
    ],
    chips: ['CLI', 'npx READY', 'LOCAL LOGS'],
    accent: '#a78bfa',
    accent2: '#22d3ee',
    motif: 'trace'
  },
  {
    slug: 'paper-zh',
    repo: 'paper-zh-translation',
    kicker: '05 / RESEARCH TOOLING · PDF LAYOUT',
    title: 'paper-zh-translation',
    titleSize: 23,
    desc: [
      'Maps supplied Chinese translations back into the original',
      'PDF coordinates — two columns, figures and formulas stay put.',
      'Ships with a layout pitfalls checklist and end-to-end self-check.'
    ],
    chips: ['PDF COORDINATES', 'SKILL', 'SELF-CHECK'],
    accent: '#60a5fa',
    accent2: '#fde68a',
    motif: 'paper'
  },
  {
    slug: 'agent-memory',
    repo: 'awesome-agent-memory',
    kicker: '06 / CURATED ATLAS · AGENT MEMORY',
    title: 'awesome-agent-memory',
    titleSize: 23,
    desc: [
      'A bilingual map of memory layers, temporal graphs, benchmarks',
      'and papers for LLM agents — 33 entries with live link checks.',
      'For people designing what an agent remembers and forgets.'
    ],
    chips: ['33 ENTRIES', 'BILINGUAL', 'LINK CHECKS'],
    accent: '#34d399',
    accent2: '#a78bfa',
    motif: 'memory'
  },
  {
    slug: 'futures',
    repo: 'taotao-futures-research',
    kicker: '07 / MARKET RESEARCH · REPRODUCIBLE NOTES',
    title: 'taotao-futures-research',
    titleSize: 23,
    desc: [
      'Sector-based futures research with public daily bars, explicit',
      'common windows and snapshot checks. Real data records and',
      'rerunnable examples make the calculation itself reviewable.'
    ],
    chips: ['PYTHON', 'COMMON WINDOWS', 'RERUNNABLE'],
    accent: '#fb923c',
    accent2: '#38bdf8',
    motif: 'futures'
  },
  {
    slug: 'stock-rss',
    repo: 'serenity-stock-rss',
    kicker: '08 / PERSONAL TOOLING · OBSIDIAN RSS',
    title: 'serenity-stock-rss',
    titleSize: 25,
    desc: [
      'A five-theme finance RSS reader for Obsidian: US stocks, AI,',
      'semiconductors, gold and BTC — 45 tested sources in one vault.',
      'Derived from Qiaomu AI RSS; built for a calm daily reading flow.'
    ],
    chips: ['5 THEMES', '45 SOURCES', 'OBSIDIAN'],
    accent: '#f472b6',
    accent2: '#38bdf8',
    motif: 'rss'
  }
];

// Chinese-language copies for the same eight cards (README.zh.md).
// They keep the repository titles, order, motifs, accent colours and facts.
const zhCopy = {
  murmurbay: {
    kicker: '01 / 旗舰项目 · 多智能体舆论沙盘',
    desc: [
      '丢一句话进湾里，看十二位各怀心事的居民把它传成什么。',
      '4 套精选场景、24 个邻近种子的平行湾宇宙与反事实石头。',
      '零运行时依赖；可选 LLM 配音只改台词，不改判词。'
    ],
    chips: ['在线试玩', '零运行时依赖', '35 项测试']
  },
  quant: {
    kicker: '02 / 量化研究 · AGENT SKILLS',
    desc: [
      '把投研做成 Agent Skills 与 Python：财务筛选、因子排序、',
      '多框架共识与含成本回测，串成可复核的研究流程。',
      '38 个原创 Skills · 40 个脚本 · 一条命令跑离线示例。'
    ],
    chips: ['CSV 输入', '百分位排名', '交易成本核算']
  },
  'xss-audit': {
    kicker: '03 / 安全审计 · 源码审查',
    desc: [
      '中英双语的桌面应用与 CLI：导入公开 GitHub 仓库，',
      '用 JS/TS/Python AST 保留有限流向证据，本地 triage，',
      '输出 HTML / SARIF 报告，可选自带 Key 的 AI 复核。'
    ],
    chips: ['桌面 + CLI', 'AST 流向', 'SARIF']
  },
  'agent-trace': {
    kicker: '04 / 开发者工具 · AGENT 可观测性',
    desc: [
      '看清编码 Agent 的 token 花在哪：本地分析 Claude、',
      'Cursor、Kimi Code 会话的用量、工具健康与成本估算。',
      '一条命令读本地日志，不需要账号或看板。'
    ],
    chips: ['CLI', 'npx 即用', '本地日志']
  },
  'paper-zh': {
    kicker: '05 / 科研工具 · PDF 版面',
    desc: [
      '保留版面坐标的论文中文翻译 Skill：把已有译文逐页写回',
      '原始 PDF，双栏、图表与公式位置不动。',
      '附 13 个排版坑清单与端到端自检。'
    ],
    chips: ['PDF 坐标', 'SKILL', '端到端自检']
  },
  'agent-memory': {
    kicker: '06 / 双语合集 · AGENT 记忆',
    desc: [
      'Agent 记忆层、时序图谱、评测基准与论文的双语地图，',
      '33 个条目，逐项检查链接，附 9 项测试。',
      '写给正在设计“Agent 该记住什么、忘记什么”的人。'
    ],
    chips: ['33 个条目', '中英双语', '链接检查']
  },
  futures: {
    kicker: '07 / 市场研究 · 可复现实例',
    desc: [
      '按板块研究期货：公开日线取数、共同区间与信息时点、',
      '快照校验，附实际取数记录与可重跑例子。',
      '让计算过程本身可被复核，而不只是结论。'
    ],
    chips: ['PYTHON', '共同区间', '可重跑']
  },
  'stock-rss': {
    kicker: '08 / 个人工具 · OBSIDIAN RSS',
    desc: [
      '直接流进 Obsidian 的五主题财经 RSS：美股、AI、',
      '半导体、黄金与 BTC，45 个实测源装进一个库。',
      '基于 Qiaomu AI RSS 改造，为安静的每日阅读而做。'
    ],
    chips: ['5 大主题', '45 个源', 'OBSIDIAN']
  }
};

function esc(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function motif(name, a, b) {
  switch (name) {
    case 'network':
      return `
        <circle r="73" fill="none" stroke="${b}" stroke-opacity=".12" stroke-dasharray="2 8"/>
        <circle r="54" fill="none" stroke="${b}" stroke-opacity=".13"/>
        <g stroke="#dbeafe" stroke-opacity=".25" stroke-width="1">
          <path d="M-48-33 L6-47 L52-16 L36 38 L-18 47 L-56 8 Z"/>
          <path d="M-48-33 L-12-4 M6-47 L-12-4 M52-16 L24 6 M36 38 L24 6 M-18 47 L-12-4 M-56 8 L-12-4 M24 6 L-12-4"/>
        </g>
        <g>
          <circle cx="-48" cy="-33" r="7" fill="#0b1727" stroke="${b}" stroke-width="2"/>
          <circle cx="6" cy="-47" r="6" fill="#0b1727" stroke="${a}" stroke-width="2"/>
          <circle cx="52" cy="-16" r="8" fill="#0b1727" stroke="${a}" stroke-width="2"/>
          <circle cx="36" cy="38" r="6" fill="#0b1727" stroke="${b}" stroke-width="2"/>
          <circle cx="-18" cy="47" r="8" fill="#0b1727" stroke="${b}" stroke-width="2"/>
          <circle cx="-56" cy="8" r="5" fill="${a}" fill-opacity=".7"/>
          <circle cx="-12" cy="-4" r="14" fill="#0b1727" stroke="${a}" stroke-width="2.5"/>
          <circle cx="-12" cy="-4" r="5" fill="${a}"/>
        </g>
        <path d="M-68 62 Q-36 50 -8 62 T46 60 T78 58" fill="none" stroke="${b}" stroke-opacity=".35" stroke-width="1.4"/>`;
    case 'candles':
      return `
        <g stroke="#cbd5e1" stroke-opacity=".08">
          <path d="M-70-44 H70 M-70-14 H70 M-70 16 H70 M-70 46 H70"/>
          <path d="M-52-56 V58 M-22-56 V58 M8-56 V58 M38-56 V58"/>
        </g>
        <g stroke-width="1.6">
          <path d="M-54-20 V38" stroke="${b}"/><rect x="-61" y="-10" width="14" height="30" rx="2.5" fill="${b}" fill-opacity=".75"/>
          <path d="M-34-44 V22" stroke="${a}"/><rect x="-41" y="-34" width="14" height="40" rx="2.5" fill="${a}" fill-opacity=".8"/>
          <path d="M-13-12 V44" stroke="${b}"/><rect x="-20" y="-2" width="14" height="28" rx="2.5" fill="${b}" fill-opacity=".65"/>
          <path d="M8-34 V20" stroke="${a}"/><rect x="1" y="-26" width="14" height="32" rx="2.5" fill="${a}" fill-opacity=".78"/>
          <path d="M29-52 V8" stroke="${b}"/><rect x="22" y="-46" width="14" height="36" rx="2.5" fill="${b}" fill-opacity=".72"/>
          <path d="M50-42 V-2" stroke="${a}"/><rect x="43" y="-36" width="14" height="24" rx="2.5" fill="${a}" fill-opacity=".85"/>
        </g>
        <path d="M-62 32 L-34-8 L-4 8 L26-28 L58-48" fill="none" stroke="#f8fafc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="3 6" opacity=".75"/>
        <path d="M46-50 L60-49 L56-36" fill="none" stroke="#f8fafc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`;
    case 'shield':
      return `
        <circle r="70" fill="${a}" fill-opacity=".06"/>
        <path d="M0-62 L50-43 V3 C50 33 27 52 0 63 C-27 52-50 33-50 3 V-43 Z" fill="#0b1727" stroke="${a}" stroke-width="2.2"/>
        <path d="M0-50 L39-35 V2 C39 26 21 41 0 51 C-21 41-39 26-39 2 V-35 Z" fill="none" stroke="${b}" stroke-opacity=".45" stroke-width="1" stroke-dasharray="2 5"/>
        <text x="0" y="10" text-anchor="middle" font-family="JetBrains Mono, Consolas, monospace" font-size="24" font-weight="700" fill="#f1f5f9">&lt;/&gt;</text>
        <g stroke="${b}" stroke-width="1.4" fill="none" opacity=".8">
          <path d="M-66-30 H-50 M-66-30 V-20 M66 26 H50 M66 26 V16"/>
          <circle cx="62" cy="-34" r="3" fill="${b}" stroke="none"/>
        </g>
        <circle cx="51" cy="38" r="5" fill="${a}" fill-opacity=".85"/>
        <path d="M48 35 L54 41 M54 35 L48 41" stroke="#0b1727" stroke-width="1.4" stroke-linecap="round"/>`;
    case 'trace':
      return `
        <rect x="-68" y="-52" width="136" height="104" rx="13" fill="#091320" stroke="#334155" stroke-width="1.5"/>
        <line x1="-68" y1="-30" x2="68" y2="-30" stroke="#334155" stroke-width="1"/>
        <circle cx="-55" cy="-41" r="3.2" fill="#f87171"/><circle cx="-45" cy="-41" r="3.2" fill="#fbbf24"/><circle cx="-35" cy="-41" r="3.2" fill="#34d399"/>
        <g fill="${b}" fill-opacity=".78">
          <rect x="-52" y="2" width="8" height="26" rx="2"/><rect x="-38" y="-10" width="8" height="38" rx="2"/><rect x="-24" y="-18" width="8" height="46" rx="2"/><rect x="-10" y="-4" width="8" height="32" rx="2"/>
        </g>
        <g fill="${a}" fill-opacity=".82">
          <rect x="6" y="-24" width="8" height="52" rx="2"/><rect x="20" y="-12" width="8" height="40" rx="2"/><rect x="34" y="4" width="8" height="24" rx="2"/><rect x="48" y="-6" width="8" height="34" rx="2"/>
        </g>
        <path d="M-54 18 L-38 0 L-24-12 L-8-4 L8-28 L22-16 L38 10 L52-12 L64-4" fill="none" stroke="#f8fafc" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>
        <rect x="-58" y="40" width="45" height="5" rx="2.5" fill="#334155"/><rect x="38" y="40" width="24" height="5" rx="2.5" fill="${a}" fill-opacity=".7"/>`;
    case 'paper':
      return `
        <g transform="rotate(7 20 -8)">
          <rect x="-2" y="-60" width="86" height="106" rx="5" fill="#0b1727" stroke="${b}" stroke-opacity=".42" stroke-width="1.4"/>
        </g>
        <g transform="rotate(-5 -12 4)">
          <rect x="-66" y="-56" width="118" height="110" rx="6" fill="#0d1a2c" stroke="${a}" stroke-width="1.8"/>
          <g fill="${b}" fill-opacity=".55">
            <rect x="-54" y="-44" width="42" height="5" rx="2"/><rect x="-54" y="-32" width="44" height="2.5" rx="1.2"/><rect x="-54" y="-25" width="38" height="2.5" rx="1.2"/><rect x="-54" y="-18" width="43" height="2.5" rx="1.2"/><rect x="-54" y="-11" width="34" height="2.5" rx="1.2"/>
            <rect x="0" y="-44" width="39" height="5" rx="2" fill="${a}"/><rect x="0" y="-32" width="40" height="2.5" rx="1.2"/><rect x="0" y="-25" width="34" height="2.5" rx="1.2"/><rect x="0" y="-18" width="38" height="2.5" rx="1.2"/><rect x="0" y="-11" width="28" height="2.5" rx="1.2"/>
            <rect x="-54" y="4" width="38" height="2.5" rx="1.2"/><rect x="-54" y="11" width="44" height="2.5" rx="1.2"/><rect x="-54" y="18" width="40" height="2.5" rx="1.2"/><rect x="-54" y="25" width="33" height="2.5" rx="1.2"/>
            <rect x="0" y="4" width="38" height="2.5" rx="1.2"/><rect x="0" y="11" width="40" height="2.5" rx="1.2"/><rect x="0" y="18" width="30" height="2.5" rx="1.2"/>
          </g>
          <line x1="-4" y1="-50" x2="-4" y2="36" stroke="${a}" stroke-opacity=".25" stroke-dasharray="2 4"/>
          <path d="M-74-41 H-66 M-74-41 V-33 M70-24 H62 M70-24 V-32" fill="none" stroke="${a}" stroke-width="1.5" opacity=".85"/>
        </g>`;
    case 'memory':
      return `
        <ellipse cx="0" cy="38" rx="65" ry="20" fill="${b}" fill-opacity=".05" stroke="${b}" stroke-opacity=".28" stroke-dasharray="3 5"/>
        <ellipse cx="0" cy="8" rx="62" ry="20" fill="${b}" fill-opacity=".07" stroke="${b}" stroke-opacity=".38"/>
        <ellipse cx="0" cy="-22" rx="56" ry="19" fill="${a}" fill-opacity=".07" stroke="${a}" stroke-opacity=".52"/>
        <g stroke="#dbeafe" stroke-opacity=".28" stroke-width="1.2">
          <path d="M-42-14 L-42 40 M-10-4 L-10 48 M26-16 L26 40 M48-22 L48 35"/>
        </g>
        <g>
          <circle cx="-42" cy="-16" r="6.5" fill="#0b1727" stroke="${a}" stroke-width="2"/><circle cx="-10" cy="-5" r="7.5" fill="#0b1727" stroke="${a}" stroke-width="2"/><circle cx="26" cy="-17" r="6" fill="#0b1727" stroke="${b}" stroke-width="2"/><circle cx="48" cy="-22" r="5.5" fill="#0b1727" stroke="${a}" stroke-width="2"/>
          <circle cx="-42" cy="38" r="5.5" fill="#0b1727" stroke="${b}" stroke-width="2"/><circle cx="-10" cy="47" r="6.5" fill="${b}" fill-opacity=".78"/><circle cx="26" cy="39" r="6" fill="#0b1727" stroke="${b}" stroke-width="2"/><circle cx="48" cy="35" r="5" fill="#0b1727" stroke="${a}" stroke-width="2"/>
        </g>
        <path d="M-52-46 C-20-64 26-64 56-44" fill="none" stroke="${a}" stroke-opacity=".55" stroke-width="1.4" stroke-dasharray="2 5"/>
        <path d="M50-52 L57-44 L47-41" fill="none" stroke="${a}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>`;
    case 'futures':
      return `
        <g stroke="#cbd5e1" stroke-opacity=".09"><path d="M-68-44 H68 M-68-14 H68 M-68 16 H68 M-68 46 H68"/><path d="M-50-56 V58 M-18-56 V58 M14-56 V58 M46-56 V58"/></g>
        <path d="M-64 42 L-64 30 L-42 30 L-42 16 L-22 16 L-22 25 L-2 25 L-2 2 L18 2 L18-12 L38-12 L38-24 L58-24 L58-40 L68-40 V58 H-64 Z" fill="${a}" fill-opacity=".14"/>
        <path d="M-64 42 L-64 30 L-42 30 L-42 16 L-22 16 L-22 25 L-2 25 L-2 2 L18 2 L18-12 L38-12 L38-24 L58-24 L58-40 L68-40" fill="none" stroke="${a}" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round"/>
        <g fill="${b}" fill-opacity=".65">
          <rect x="-57" y="20" width="8" height="30" rx="2"/><rect x="-31" y="6" width="8" height="42" rx="2"/><rect x="-9" y="-8" width="8" height="48" rx="2"/><rect x="27" y="-22" width="8" height="42" rx="2"/><rect x="49" y="-30" width="8" height="38" rx="2"/>
        </g>
        <g fill="#f8fafc"><circle cx="-42" cy="16" r="2.6"/><circle cx="-2" cy="2" r="2.6"/><circle cx="38" cy="-12" r="2.6"/><circle cx="58" cy="-24" r="2.6"/></g>`;
    case 'rss':
    default:
      return `
        <circle r="71" fill="${a}" fill-opacity=".06"/>
        <g fill="none" stroke="${a}" stroke-width="3.2" stroke-linecap="round">
          <path d="M-34 26 A 44 44 0 0 1 10-18" opacity=".45"/>
          <path d="M-34 8 A 26 26 0 0 1 -8-18" opacity=".72"/>
          <path d="M-34-10 A 8 8 0 0 1 -26-18" opacity=".95"/>
        </g>
        <circle cx="-32" cy="-18" r="5" fill="${a}"/>
        <g fill="#0b1727" stroke="${b}" stroke-width="1.6">
          <circle cx="30" cy="-34" r="6" stroke="${a}"/><circle cx="54" cy="-12" r="6" stroke="${b}"/><circle cx="54" cy="24" r="6" stroke="${a}"/><circle cx="22" cy="46" r="6" stroke="${b}"/><circle cx="-8" cy="38" r="5" stroke="${a}"/>
        </g>
        <path d="M30-34 L54-12 L54 24 L22 46" fill="none" stroke="${b}" stroke-opacity=".5" stroke-width="1.3"/>
        <path d="M-12 62 Q16 50 38 58 T72 52" fill="none" stroke="${b}" stroke-opacity=".4" stroke-width="1.5"/>`;
  }
}

function visualUnits(text) {
  let units = 0;
  for (const ch of String(text)) {
    units += /[\u2014\u2018-\u201F\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF\u3000-\u303F]/.test(ch) ? 1 : 0.55;
  }
  return units;
}

function buildCard(card, { lang = 'en', idSuffix = '' } = {}) {
  const { slug, repo = card.slug, kicker, title, titleSize, desc, chips, accent: a, accent2: b, motif: motifName } = card;
  const idBase = idSuffix ? `${slug}-${idSuffix}` : slug;
  const isZh = lang === 'zh';
  const SANS_EN = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Arial, sans-serif";
  const SANS_ZH = "'Noto Sans SC', 'Source Han Sans SC', 'PingFang SC', 'Microsoft YaHei', -apple-system, sans-serif";
  const MONO = "JetBrains Mono, 'Cascadia Code', Consolas, 'Noto Sans SC', monospace";
  const textFont = isZh ? SANS_ZH : SANS_EN;
  const lineHeight = isZh ? 22 : 20.5;

  for (const line of desc) {
    if (isZh && visualUnits(line) > 30.5) {
      throw new Error(`${slug}-zh: description line is ${visualUnits(line).toFixed(1)} units (max 30.5): ${line}`);
    }
    if (!isZh && line.length > 65) {
      throw new Error(`${slug}: description line is ${line.length} chars (max 65): ${line}`);
    }
  }
  let chipX = 26;
  const chipMarkup = chips.map((chip) => {
    const width = Math.round(isZh ? visualUnits(chip) * 10.1 + 20 : chip.length * 5.8 + 20);
    const x = chipX;
    chipX += width + 7;
    return `<rect x="${x}" y="176" width="${width}" height="24" rx="7" fill="${a}" fill-opacity=".1" stroke="${a}" stroke-opacity=".38" stroke-width="1"/><text x="${x + width / 2}" y="192" text-anchor="middle" font-family="${isZh ? SANS_ZH : 'JetBrains Mono, Consolas, monospace'}" font-size="${isZh ? 10.2 : 9}" font-weight="600" letter-spacing="${isZh ? '.2' : '.8'}" fill="${a}">${esc(chip)}</text>`;
  }).join('');
  if (chipX > 448) throw new Error(`${slug}: chips overflow (${chipX}px)`);

  const descMarkup = desc.map((line, index) => {
    const y = 105 + index * lineHeight;
    return `<text x="26" y="${Number.isInteger(y) ? y : y.toFixed(1)}" font-family="${textFont}" font-size="${isZh ? 13.2 : 13}" fill="#a9bacc">${esc(line)}</text>`;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="title-${idBase} desc-${idBase}">
  <title id="title-${idBase}">${esc(title)}</title>
  <desc id="desc-${idBase}">${esc(desc.join(isZh ? '' : ' '))}</desc>
  <defs>
    <clipPath id="clip-${idBase}"><rect width="${W}" height="${H}" rx="18"/></clipPath>
    <linearGradient id="bg-${idBase}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d1928"/><stop offset="1" stop-color="#080f19"/></linearGradient>
    <linearGradient id="edge-${idBase}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${a}" stop-opacity=".9"/><stop offset="1" stop-color="${b}" stop-opacity=".35"/></linearGradient>
    <radialGradient id="glow-${idBase}" cx="86%" cy="28%" r="62%"><stop offset="0" stop-color="${a}" stop-opacity=".16"/><stop offset=".58" stop-color="${a}" stop-opacity=".04"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient>
    <pattern id="grid-${idBase}" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" fill="none" stroke="#e2e8f0" stroke-opacity=".032" stroke-width="1"/></pattern>
  </defs>
  <g clip-path="url(#clip-${idBase})">
    <rect width="${W}" height="${H}" fill="url(#bg-${idBase})"/>
    <rect width="${W}" height="${H}" fill="url(#grid-${idBase})"/>
    <rect width="${W}" height="${H}" fill="url(#glow-${idBase})"/>
    <rect x="0" y="0" width="220" height="2" fill="url(#edge-${idBase})"/>
    <text x="26" y="34" font-family="${isZh ? MONO : 'JetBrains Mono, Consolas, monospace'}" font-size="${isZh ? 9.9 : 9.5}" font-weight="600" letter-spacing="${isZh ? '.9' : '1.25'}" fill="${a}">${esc(kicker)}</text>
    <circle cx="563" cy="28" r="13" fill="#0d1a2a" stroke="#33475f" stroke-width="1.2"/>
    <path d="M558 33 L568 23 M561.5 23 H568 V29.5" fill="none" stroke="#dbe7f3" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="26" y="77" font-family="${textFont}" font-size="${titleSize}" font-weight="800" letter-spacing="-.4" fill="#f3f7fb">${esc(title)}</text>
    ${descMarkup}
    ${chipMarkup}
    <text x="26" y="222" font-family="JetBrains Mono, Consolas, monospace" font-size="9.2" letter-spacing=".2" fill="#6f8399">github.com/Serennity007/${esc(repo)}</text>
    <g transform="translate(516 124)">${motif(motifName, a, b)}</g>
  </g>
  <rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="18" fill="none" stroke="#223247" stroke-width="1.5"/>
</svg>
`;
}

mkdirSync(OUT, { recursive: true });
let written = 0;
for (const card of cards) {
  const file = path.join(OUT, `card-${card.slug}.svg`);
  const enSvg = buildCard(card, { lang: 'en' });
  writeFileSync(file, enSvg, 'utf8');
  console.log(`wrote ${path.relative(ROOT, file)} (${Buffer.byteLength(enSvg)} bytes)`);
  written += 1;

  const copy = zhCopy[card.slug];
  if (!copy) throw new Error(`Missing Chinese card copy for ${card.slug}`);
  const zhSuffix = card.slug.endsWith('-zh') ? 'cn' : 'zh';
  const zhFile = path.join(OUT, `card-${card.slug}-${zhSuffix}.svg`);
  const zhSvg = buildCard({ ...card, ...copy }, { lang: 'zh', idSuffix: zhSuffix });
  writeFileSync(zhFile, zhSvg, 'utf8');
  console.log(`wrote ${path.relative(ROOT, zhFile)} (${Buffer.byteLength(zhSvg)} bytes)`);
  written += 1;
}
console.log(`Built ${written} project cards (${cards.length} English + ${cards.length} Chinese).`);
