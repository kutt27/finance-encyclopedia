#!/usr/bin/env node
/**
 * One-shot migration: cards_enhanced.json -> src/content/concepts/*.md
 *
 * - dedupes repeated titles (keeps the richest explanation)
 * - converts card HTML to Markdown (math is protected during conversion)
 * - strips templated boilerplate and flags those cards for rewrite
 * - maps legacy flat topics onto the canonical 8-domain / 25-section taxonomy
 * - emits content-source/migration-report.md
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { domains } from '../src/data/taxonomy.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(root, 'content-source/cards_enhanced.json');
const OUT = join(root, 'src/content/concepts');
const REPORT = join(root, 'content-source/migration-report.md');

// ---- legacy topic -> canonical section id -------------------------------
const TOPIC_TO_SECTION = {
  Finance: 'tvm-capital-budgeting',
  'Corporate Finance': 'corp-finance-decisions',
  'Financial Markets': 'markets-instruments',
  'Financial Statements': 'statements-architecture',
  'Financial Metrics': 'liquidity-profitability-solvency',
  'Valuation Ratios': 'valuation-ratios',
  'Valuation Methodologies': 'valuation-methodologies',
  'Investment Banking': 'ma-process',
  'Capital Markets': 'capital-markets',
  'Financial Risk': 'risk-typology',
  'Banking & Regulation': 'banking-regulatory-frameworks',
  Macroeconomics: 'macro-indicators-policy',
  Microeconomics: 'micro-foundations',
  'Bond Characteristics': 'bond-characteristics',
  'Bond Risk': 'bond-characteristics',
  'Interest Rate Risk': 'interest-rate-risk',
  Derivatives: 'derivative-instruments',
  Options: 'options-mechanics',
  'Options Greeks': 'options-greeks',
  'Options Strategy': 'hedging-strategy',
  'Risk Strategies': 'hedging-strategy',
  Taxation: 'tax-types',
};

// title-level overrides where a legacy topic spans several sections
const TITLE_TO_SECTION = {
  'Bulge Bracket Investment Banks': 'ib-categories',
  'Middle Market Investment Banks': 'ib-categories',
  'Boutique Investment Banks': 'ib-categories',
  'Elite Boutiques': 'ib-categories',
};

// taxation sub-bucket: these belong to the principles section, not tax types
const TAX_PRINCIPLE_TITLES = new Set(
  [
    'Gross Income',
    'Adjusted Gross Income (AGI)',
    'Pre-tax Adjustments',
    'Standard Deduction',
    'Itemized Deductions',
    'Taxable Income',
    'Marginal Tax Rate',
    'Effective Tax Rate',
    'Tax Evasion',
    'Tax Avoidance',
    'Tax Haven',
    'Deductible',
    'Ability-to-Pay Principle',
    'Benefits Received Principle',
  ].map(norm)
);

function norm(s) {
  return s.toLowerCase().replace(/\s+/g, ' ').trim();
}

// ---- HTML -> Markdown ---------------------------------------------------
function htmlToMarkdown(html) {
  if (!html) return '';

  // 1. protect math ($...$ and $$...$$) behind tokens so tag/emphasis
  //    conversion can never corrupt LaTeX contents.
  const math = [];
  let s = html.replace(/\$\$[\s\S]*?\$\$|\$[^$\n]+\$/g, (m) => {
    math.push(m);
    return `\u0000M${math.length - 1}\u0000`;
  });

  s = s
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div)>/gi, '\n\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<li[^>]*>/gi, '- ')
    .replace(/<ul[^>]*>|<\/ul>/gi, '\n')
    .replace(/<ol[^>]*>|<\/ol>/gi, '\n')
    .replace(/<strong[^>]*>|<\/strong>/gi, '**')
    .replace(/<b[^>]*>|<\/b>/gi, '**')
    .replace(/<em[^>]*>|<\/em>/gi, '*')
    .replace(/<i[^>]*>|<\/i>/gi, '*')
    .replace(/<[^>]+>/g, ''); // any remaining tags

  // decode a few entities
  s = s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"');

  // collapse whitespace: no line may end in spaces, max one blank line
  s = s
    .split('\n')
    .map((l) => l.replace(/[ \t]+$/g, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\s+|\s+$/g, '');

  // restore math
  s = s.replace(/\u0000M(\d+)\u0000/g, (_, i) => math[Number(i)]);

  // The source authored inline math as $$x$$ too. Short single-line blocks
  // that are not real equations become inline $x$ so sentences stay whole.
  s = s.replace(/\$\$([^$\n]{1,80})\$\$/g, (m, inner) => {
    if (/\\sum|\\frac|\\int|\\prod|\\left|\\right|\\begin|\\partial/.test(inner)) return m;
    return `$${inner}$`;
  });

  // tidy emphasis artefacts around math (after inline conversion so the
  // delimiters are single-dollar and these rules can see them)
  s = s.replace(/\*\s*(\$\$[\s\S]*?\$\$)\s*\*/g, '$1');
  // stray '>' left by the old enhancement script: "time >$$t$$" -> "time $t$"
  s = s.replace(/(\w)\s*>\s*(?=\$)/g, '$1 ');
  // emphasis wrapper stranded around a stray '>' e.g. "*>$t$*" -> "$t$"
  s = s.replace(/[*_]\s*>\s*(?=\$)/g, '');
  s = s.replace(/(\$[^$\n]+\$)\s*[*_]+/g, '$1');
  s = s.replace(/[*_]+\s*(\$[^$\n]+\$)/g, '$1');

  // Any remaining display math gets room to breathe, but only if it already
  // occupies a line or is a genuine equation (so prose is not fragmented).
  s = s
    .split('\n')
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed.includes('$$')) return line;
      if (/^\$\$[\s\S]*\$\$$/.test(trimmed)) return `\n${trimmed}\n`;
      return line;
    })
    .join('\n');

  s = s.replace(/\n{3,}/g, '\n\n').trim();
  return s;
}

// ---- boilerplate detection ---------------------------------------------
const BOILERPLATE_RES = [
  /<p>\s*<strong>Important Details:<\/strong>[\s\S]*?<\/p>/gi,
  /<p>\s*<strong>Calculation:<\/strong>\s*Specific formula depends on the context and application\.<\/p>/gi,
  /<p>\s*<strong>Important Details:<\/strong>[\s\S]*$/i,
];

function stripBoilerplate(html) {
  let out = html;
  let stripped = false;
  for (const re of BOILERPLATE_RES) {
    if (re.test(out)) {
      stripped = true;
      out = out.replace(re, '');
    }
  }
  return { html: out.trim(), stripped };
}

function extractMath(html) {
  const blocks = [...html.matchAll(/\$\$[\s\S]*?\$\$/g)].map((m) => m[0]);
  const inline = [...html.matchAll(/(?<!\$)\$[^$\n]+\$(?!\$)/g)].map((m) => m[0]);
  return [...blocks, ...inline];
}

function firstSentence(md) {
  const plain = md
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/[*_`>#-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const m = plain.match(/^(.{40,180}?[.!?])\s/);
  return (m ? m[1] : plain.slice(0, 170)).trim();
}

function slugify(title) {
  return title
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function yamlStr(v) {
  return `'${String(v).replace(/'/g, "''")}'`;
}

// concepts that get an interactive calculator (must match the
// registry ids in src/scripts/calculators.ts)
const CALCULATORS = {
  'Net Present Value (NPV)': 'npv',
  'Weighted Average Cost of Capital (WACC)': 'wacc',
  'Current Ratio': 'current-ratio',
  'Terminal Value': 'dcf-terminal',
  'Modified Duration': 'bond-duration',
  'Black-Scholes Model': 'black-scholes',
};

// ---- load + dedupe -----------------------------------------------------
const cards = JSON.parse(readFileSync(SRC, 'utf8'));

const byTitle = new Map();
for (const card of cards) {
  const key = norm(card.title);
  const prev = byTitle.get(key);
  if (!prev) {
    byTitle.set(key, { ...card, _merged: 1 });
  } else {
    prev._merged += 1;
    if ((card.explanation || '').length > (prev.explanation || '').length) {
      byTitle.set(key, { ...card, _merged: prev._merged });
    }
  }
}

const uniqueCards = [...byTitle.values()];
const dupTitles = [...byTitle.entries()].filter(([, c]) => c._merged > 1);

mkdirSync(OUT, { recursive: true });
// Clean previous output so the run is deterministic, but never delete files
// that have been hand-enriched (they no longer contain the TODO placeholders).
function isEnriched(file) {
  try {
    return !readFileSync(file, 'utf8').includes('is being added.');
  } catch {
    return false;
  }
}
const preserved = new Set();
for (const f of readdirSync(OUT)) {
  const full = join(OUT, f);
  if (isEnriched(full)) preserved.add(f);
  else rmSync(full, { force: true });
}

// ---- transform ---------------------------------------------------------
const perSection = {};
let strippedCount = 0;
let formulaCount = 0;
const reviewQueue = [];
const usedSlugs = new Set();
const unmapped = [];
const skippedEnriched = [];

for (const card of uniqueCards) {
  const title = card.title;
  const legacyTopic = card.topic;

  let sectionId = TITLE_TO_SECTION[title] || TOPIC_TO_SECTION[legacyTopic];
  if (legacyTopic === 'Taxation' && !TITLE_TO_SECTION[title]) {
    sectionId = TAX_PRINCIPLE_TITLES.has(norm(title)) ? 'tax-principles' : 'tax-types';
  }
  if (!sectionId) {
    unmapped.push(`${title} (topic: ${legacyTopic})`);
    continue;
  }

  const { html: cleaned, stripped } = stripBoilerplate(card.explanation || '');
  if (stripped) strippedCount++;

  const mathBlocks = extractMath(cleaned);
  const formula = mathBlocks[0] || '';
  if (formula) formulaCount++;

  const definitionMd = htmlToMarkdown(cleaned);
  const summary = firstSentence(definitionMd);
  const reviewNeeded = stripped || definitionMd.length < 220;

  let slug = slugify(title);
  if (usedSlugs.has(slug)) {
    let i = 2;
    while (usedSlugs.has(`${slug}-${i}`)) i++;
    slug = `${slug}-${i}`;
  }
  usedSlugs.add(slug);

  const domainId = domains.find((d) => d.sections.some((s) => s.id === sectionId)).id;

  const body = [
    '## Definition',
    '',
    definitionMd,
    '',
    '## Formula',
    '',
    formula || '<p class="todo">Formula section is being expanded.</p>',
    '',
    '## Worked example',
    '',
    '<p class="todo">A worked example is being added.</p>',
    '',
    '## Common pitfalls',
    '',
    '<p class="todo">Common pitfalls are being added.</p>',
    '',
    '## Related concepts',
    '',
    '<p class="todo">Cross-links are being added.</p>',
    '',
  ].join('\n');

  const frontmatter = [
    '---',
    `title: ${yamlStr(title)}`,
    `domain: ${yamlStr(domainId)}`,
    `section: ${yamlStr(sectionId)}`,
    `summary: ${yamlStr(summary)}`,
    `formula: ${yamlStr(formula)}`,
    `tags: [${[domainId, sectionId].map(yamlStr).join(', ')}]`,
    ...(CALCULATORS[title] ? [`calculator: ${yamlStr(CALCULATORS[title])}`] : []),
    `reviewNeeded: ${reviewNeeded}`,
    '---',
    '',
    '',
  ].join('\n');

  const fileName = `${slug}.md`;
  if (preserved.has(fileName)) {
    skippedEnriched.push(title);
  } else {
    writeFileSync(join(OUT, fileName), frontmatter + body, 'utf8');
  }

  perSection[sectionId] = (perSection[sectionId] || 0) + 1;
  if (reviewNeeded) reviewQueue.push({ title, sectionId, slug });
}

// ---- report ------------------------------------------------------------
const skipped = cards.length - uniqueCards.length;
const lines = [];
lines.push('# Migration report');
lines.push('');
lines.push(`- Source cards: **${cards.length}**`);
lines.push(`- After dedupe: **${uniqueCards.length}** (${skipped} duplicate titles collapsed)`);
lines.push(`- Concept files written: **${usedSlugs.size}**`);
lines.push(`- Cards with boilerplate stripped (flagged reviewNeeded): **${strippedCount}**`);
lines.push(`- Cards with a real formula: **${formulaCount}**`);
lines.push('');
lines.push('## Cards per section');
lines.push('');
for (const d of domains) {
  lines.push(`### ${d.numeral}. ${d.title}`);
  for (const s of d.sections) {
    const n = perSection[s.id] || 0;
    lines.push(`- \`${s.id}\` — ${n} card${n === 1 ? '' : 's'}`);
  }
}
lines.push('');
lines.push('## Duplicate titles collapsed');
lines.push('');
for (const [key, c] of dupTitles) {
  lines.push(`- ${c.title} (kept richest of ${c._merged})`);
}
lines.push('');
if (unmapped.length) {
  lines.push('## Unmapped cards (topic not in taxonomy)');
  lines.push('');
  for (const u of unmapped) lines.push(`- ${u}`);
  lines.push('');
}
lines.push('## Rewrite queue (needs real content)');
lines.push('');
lines.push(`${reviewQueue.length} concepts flagged. Grouped by section:`);
lines.push('');
const bySec = {};
for (const r of reviewQueue) (bySec[r.sectionId] ||= []).push(r);
for (const [sec, items] of Object.entries(bySec)) {
  lines.push(`### ${sec} (${items.length})`);
  for (const it of items) lines.push(`- [ ] ${it.title} — \`${it.slug}\``);
  lines.push('');
}
writeFileSync(REPORT, lines.join('\n'), 'utf8');

console.log(`wrote ${usedSlugs.size} concept files`);
if (skippedEnriched.length) {
  console.log(`preserved hand-enriched files: ${skippedEnriched.length}`);
  for (const t of skippedEnriched) console.log(`  = ${t}`);
}
console.log(`stripped boilerplate from ${strippedCount}, formulas found ${formulaCount}`);
console.log(`report: ${REPORT}`);
