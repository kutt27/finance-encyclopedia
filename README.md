# Finance Encyclopedia

A structured, persona-first encyclopedia for learning finance — every concept across valuation, accounting, markets, risk, fixed income, derivatives, economics and tax, with guided learning tracks for different professions.

Built with [Astro](https://astro.build). Deploys as a static site to GitHub Pages.

## How it is organised

The site is a three-level taxonomy plus a persona layer on top:

```
Domain  (8)  e.g. "Fundamental Analysis & Statements"
 └─ Section (22)  e.g. "Valuation Methodologies"
     └─ Concept (291)  e.g. "Discounted Cash Flow (DCF) Analysis"

Track  e.g. "Investment Banking / PE / Equity Research"
 └─ ordered list of Sections that form a learning path
```

The single source of truth for the taxonomy is [`src/data/taxonomy.ts`](src/data/taxonomy.ts). Tracks reference sections by id and are validated against it at build time, so a track can never point at a missing module.

## Content

Each concept is a Markdown file in `src/content/concepts/` with frontmatter validated by [`src/content.config.ts`](src/content.config.ts):

```yaml
---
title: 'Net Present Value (NPV)'
domain: 'foundational-finance'
section: 'tvm-capital-budgeting'
summary: 'One-sentence definition shown in lists.'
formula: '$$NPV = \\sum \\frac{C_t}{(1+r)^t} - C_0$$'
tags: ['foundational-finance', 'tvm-capital-budgeting']
calculator: 'npv'          # optional: attaches an interactive calculator
related: [present-value-pv, discount-rate]
reviewNeeded: false        # true = needs real content written
quiz:
  - q: 'Question?'
    options: ['A', 'B', 'C', 'D']
    answer: 0
    why: 'Explanation of the correct answer.'
---
```

Body sections follow a fixed order: **Definition → Formula → Worked example → Common pitfalls → Related concepts**. Sections still being written render a muted "being expanded" note instead of breaking the layout.

### Calculators

Interactive calculators are keyed by the `calculator` frontmatter field and defined in [`src/scripts/calculators.ts`](src/scripts/calculators.ts). Available: `npv`, `wacc`, `current-ratio`, `dcf-terminal`, `bond-duration`, `black-scholes`.

### Progress & quizzes

Progress is stored in `localStorage` only — no accounts. Viewing a concept marks it seen; the quiz records your best score. Progress drives the per-section and per-track bars throughout the site.

## Migrating / regenerating content

The concept files were generated from the legacy `cards_enhanced.json` by [`scripts/migrate-cards.mjs`](scripts/migrate-cards.mjs), which dedupes repeated titles, converts HTML to Markdown, strips templated boilerplate, and maps the old flat topics onto the current taxonomy.

```bash
npm run migrate
```

The script **preserves hand-enriched files** — anything without the "is being added." placeholder is left untouched. It writes a report to `content-source/migration-report.md` listing per-section counts and the rewrite queue.

The original card data and the previous single-page site are kept in `content-source/` and `_legacy/`.

## Development

```bash
npm install
npm run dev      # http://localhost:4321/finance-encyclopedia
npm run build    # static output in dist/
npm run preview  # preview the production build
```

## Project structure

```
src/
  content.config.ts        collections: concepts, tracks
  data/taxonomy.ts         domains → sections (canonical)
  content/concepts/*.md     291 concept pages
  content/tracks/*.yaml     learning tracks
  layouts/BaseLayout.astro  chrome, nav, fonts, surfaces
  components/Calculator.astro, Quiz.astro
  lib/content.ts            collection helpers
  scripts/                  progress, calculators, boot
  pages/
    index.astro             persona-first landing
    tracks/[track].astro    learning path with progress
    domains/...             full taxonomy browser
    concepts/[slug].astro   concept page + calculator + quiz
    glossary.astro          A–Z with live filter
  styles/tokens.css         ink / paper / lime design tokens
```

## Design

The visual system follows `design-template.md`: ink `#0C0C0C`, paper `#ECE8DD`, acid lime `#C8F31D`; Google Sans Flex for type, a mono face for labels and formulas; rules instead of cards, no shadows, no rounded corners. Math is pre-rendered with KaTeX at build time.

## Deployment

Pushes to `main` build with `npm run build` and deploy `dist/` to GitHub Pages via [`.github/workflows/static.yml`](.github/workflows/static.yml).
