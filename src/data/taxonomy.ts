export interface Section {
  id: string;
  title: string;
  blurb: string;
}

export interface Domain {
  id: string;
  numeral: string;
  title: string;
  blurb: string;
  sections: Section[];
}

export const domains: Domain[] = [
  {
    id: 'foundational-finance',
    numeral: 'I',
    title: 'Foundational Finance & Corporate Issuers',
    blurb:
      'Time value of money, capital budgeting, capital structure, and the markets where securities are issued and traded.',
    sections: [
      {
        id: 'tvm-capital-budgeting',
        title: 'TVM & Capital Budgeting',
        blurb: 'Discounting, compounding, and how firms decide which projects to fund.',
      },
      {
        id: 'corp-finance-decisions',
        title: 'Corporate Finance Decisions & Capital Structure',
        blurb: 'Cost of capital, financing mix, payout policy, and working capital.',
      },
      {
        id: 'markets-instruments',
        title: 'Financial Markets & Instruments',
        blurb: 'Primary and secondary markets, equities, bonds, funds, and market structure.',
      },
    ],
  },
  {
    id: 'fundamental-analysis',
    numeral: 'II',
    title: 'Fundamental Analysis & Statements',
    blurb:
      'Reading the three statements, the ratios that summarize them, and the methods used to value a business.',
    sections: [
      {
        id: 'statements-architecture',
        title: 'Financial Statements Architecture',
        blurb: 'Income statement, balance sheet, and cash flow statement, line by line.',
      },
      {
        id: 'liquidity-profitability-solvency',
        title: 'Liquidity, Profitability & Solvency Metrics',
        blurb: 'Turnover, margins, returns, and leverage ratios used in day-to-day analysis.',
      },
      {
        id: 'valuation-ratios',
        title: 'Valuation Ratios',
        blurb: 'Price and enterprise-value multiples used for relative valuation.',
      },
      {
        id: 'valuation-methodologies',
        title: 'Valuation Methodologies',
        blurb: 'DCF, comps, precedent transactions, and asset-based approaches.',
      },
    ],
  },
  {
    id: 'investment-banking',
    numeral: 'III',
    title: 'Investment Banking & Transactions',
    blurb:
      'The M&A process, capital-raising activities, and the firms that run them.',
    sections: [
      {
        id: 'ma-process',
        title: 'M&A Process',
        blurb: 'Targets, acquirers, due diligence, synergies, and deal structures.',
      },
      {
        id: 'capital-markets',
        title: 'Capital Markets Groups & Activities',
        blurb: 'IPOs, follow-ons, underwriting, book building, and syndication.',
      },
      {
        id: 'ib-categories',
        title: 'Investment Banking Categories',
        blurb: 'Bulge bracket, middle market, boutique, and elite boutique firms.',
      },
    ],
  },
  {
    id: 'banking-risk',
    numeral: 'IV',
    title: 'Banking, Risk & Regulation',
    blurb:
      'The risk typology every finance professional must know, plus the regulatory frameworks that govern banks.',
    sections: [
      {
        id: 'risk-typology',
        title: 'Financial Risk Typology',
        blurb: 'Credit, market, liquidity, operational, and systemic risk.',
      },
      {
        id: 'banking-regulatory-frameworks',
        title: 'Banking & Regulatory Frameworks',
        blurb: 'Central banks, Basel capital rules, deposits, KYC/AML.',
      },
    ],
  },
  {
    id: 'economics',
    numeral: 'V',
    title: 'Economics for Decision-Makers',
    blurb:
      'Macro indicators and policy that set the backdrop, and the micro foundations underneath.',
    sections: [
      {
        id: 'macro-indicators-policy',
        title: 'Macroeconomic Indicators & Policy',
        blurb: 'GDP, inflation, employment, policy rates, and the business cycle.',
      },
      {
        id: 'micro-foundations',
        title: 'Microeconomic Foundations',
        blurb: 'Supply and demand, elasticity, market structures, and game theory.',
      },
    ],
  },
  {
    id: 'fixed-income',
    numeral: 'VI',
    title: 'Fixed Income & Interest Rate Structures',
    blurb:
      'Bond mechanics and the measures that quantify a bond\'s sensitivity to rates.',
    sections: [
      {
        id: 'bond-characteristics',
        title: 'Bond Characteristics & Risk Metrics',
        blurb: 'Coupons, yields, credit ratings, and embedded options.',
      },
      {
        id: 'interest-rate-risk',
        title: 'Interest Rate Risk Quantification',
        blurb: 'Duration, convexity, DV01, and key rate duration.',
      },
    ],
  },
  {
    id: 'derivatives',
    numeral: 'VII',
    title: 'Derivatives, Hedging & Risk Quantification',
    blurb:
      'Futures, forwards, options, swaps, the Greeks, and the strategies built on them.',
    sections: [
      {
        id: 'derivative-instruments',
        title: 'Derivative Instruments',
        blurb: 'Futures, forwards, options, swaps, and structured products.',
      },
      {
        id: 'options-mechanics',
        title: 'Options Mechanics & Valuation',
        blurb: 'Payoffs, moneyness, Black-Scholes, and binomial pricing.',
      },
      {
        id: 'options-greeks',
        title: 'Options Greeks',
        blurb: 'Delta, gamma, vega, theta, and rho.',
      },
      {
        id: 'hedging-strategy',
        title: 'Hedging & Strategy',
        blurb: 'Hedging, speculation, arbitrage, and multi-leg option strategies.',
      },
    ],
  },
  {
    id: 'taxation',
    numeral: 'VIII',
    title: 'Taxation & Compliance',
    blurb:
      'Tax principles and the major tax types that shape after-tax returns and deal structures.',
    sections: [
      {
        id: 'tax-principles',
        title: 'Income Classification & Tax Principles',
        blurb: 'Gross income, AGI, deductions, and the principles behind tax design.',
      },
      {
        id: 'tax-types',
        title: 'Major Tax Types & Procedures',
        blurb: 'Income, corporate, capital gains, payroll, estate, and international tax.',
      },
    ],
  },
];

export const sectionsById = new Map<string, { domain: Domain; section: Section }>();
for (const domain of domains) {
  for (const section of domain.sections) {
    sectionsById.set(section.id, { domain, section });
  }
}

export function domainById(id: string): Domain | undefined {
  return domains.find((d) => d.id === id);
}

export function sectionRef(id: string) {
  return sectionsById.get(id);
}

export const sectionCount = sectionsById.size;
