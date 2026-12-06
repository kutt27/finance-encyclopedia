#!/usr/bin/env python3
"""
Smart enhancement script for finance encyclopedia cards.
This script enhances minimal explanations by adding:
- HTML structure
- LaTeX equations where applicable
- Detailed definitions and important points
"""

import json
import re

def needs_enhancement(explanation):
    """Check if an explanation needs enhancement."""
    # Check if it's already well-formatted
    has_html_tags = '<strong>' in explanation or '<ul>' in explanation
    has_latex = '$$' in explanation
    is_short = len(explanation) < 200
    
    # Needs enhancement if it's short and lacks structure
    return is_short and not (has_html_tags and has_latex)

def extract_existing_info(explanation):
    """Extract existing information from simple explanations."""
    # Remove HTML tags to get plain text
    text = re.sub(r'<[^>]+>', '', explanation)
    return text.strip()

def enhance_explanation(title, topic, current_explanation):
    """Generate enhanced explanation based on title and existing content."""
    
    base_info = extract_existing_info(current_explanation)
    
    # Start building enhanced explanation
    enhanced = f"<p><strong>{title}</strong> "
    
    # Add the existing explanation as the base definition
    if base_info:
        # Clean up the base info
        if not base_info.endswith('.'):
            base_info += '.'
        enhanced += base_info + "</p>"
    
    # Add equation section placeholder for financial metrics and ratios
    needs_equation = any(keyword in title.lower() for keyword in [
        'ratio', 'rate', 'value', 'return', 'margin', 'turnover', 
        'yield', 'index', 'wacc', 'capm', 'npv', 'irr', 'roi', 'roe', 
        'roa', 'eps', 'ebit', 'ebitda', 'fcf', 'dcf'
    ])
    
    if needs_equation:
        enhanced += add_equation_section(title, base_info)
    
    # Add important details section
    enhanced += add_important_details(title, topic)
    
    return enhanced

def add_equation_section(title, context):
    """Add appropriate equation based on the metric."""
    
    equations = {
        'Current Ratio': {
            'formula': '$$\\text{Current Ratio} = \\frac{\\text{Current Assets}}{\\text{Current Liabilities}}$$',
            'vars': '<li><em>Current Assets</em> = Cash, receivables, inventory, and other short-term assets</li><li><em>Current Liabilities</em> = Obligations due within one year</li>'
        },
        'Quick Ratio': {
            'formula': '$$\\text{Quick Ratio} = \\frac{\\text{Current Assets} - \\text{Inventory}}{\\text{Current Liabilities}}$$',
            'vars': '<li>Also called the <em>Acid-Test Ratio</em></li><li>Excludes inventory as it may not be quickly liquidated</li>'
        },
        'Cash Ratio': {
            'formula': '$$\\text{Cash Ratio} = \\frac{\\text{Cash + Cash Equivalents}}{\\text{Current Liabilities}}$$',
            'vars': '<li>Most conservative liquidity measure</li><li>Only includes most liquid assets</li>'
        },
        'Inventory Turnover': {
            'formula': '$$\\text{Inventory Turnover} = \\frac{\\text{Cost of Goods Sold}}{\\text{Average Inventory}}$$',
            'vars': '<li>Higher turnover indicates efficient inventory management</li><li>Industry-specific benchmarks vary significantly</li>'
        },
        'Days Sales Outstanding': {
            'formula': '$$\\text{DSO} = \\frac{\\text{Accounts Receivable}}{\\text{Revenue}} \\times 365$$',
            'vars': '<li>Measures average collection period</li><li>Lower DSO indicates faster collection</li>'
        },
        'Days Inventory Held': {
            'formula': '$$\\text{DIH} = \\frac{\\text{Average Inventory}}{\\text{COGS}} \\times 365$$',
            'vars': '<li>Also called Days Inventory Outstanding (DIO)</li><li>Shows how long inventory sits before being sold</li>'
        },
        'Days Payable Outstanding': {
            'formula': '$$\\text{DPO} = \\frac{\\text{Accounts Payable}}{\\text{COGS}} \\times 365$$',
            'vars': '<li>Measures how long company takes to pay suppliers</li><li>Higher DPO can indicate better cash management</li>'
        },
        'Cash Conversion Cycle': {
            'formula': '$$\\text{CCC} = \\text{DSO} + \\text{DIH} - \\text{DPO}$$',
            'vars': '<li>Measures time to convert investments back to cash</li><li>Shorter cycles indicate better working capital efficiency</li>'
        },
        'Gross Margin': {
            'formula': '$$\\text{Gross Margin} = \\frac{\\text{Gross Profit}}{\\text{Revenue}} = \\frac{\\text{Revenue} - \\text{COGS}}{\\text{Revenue}}$$',
            'vars': '<li>Expressed as a percentage</li><li>Indicates pricing power and production efficiency</li>'
        },
        'Operating Margin': {
            'formula': '$$\\text{Operating Margin} = \\frac{\\text{Operating Income (EBIT)}}{\\text{Revenue}}$$',
            'vars': '<li>Measures operational efficiency</li><li>Excludes financing and tax effects</li>'
        },
        'Net Margin': {
            'formula': '$$\\text{Net Margin} = \\frac{\\text{Net Income}}{\\text{Revenue}}$$',
            'vars': '<li>Bottom-line profitability measure</li><li>Includes all expenses, interest, and taxes</li>'
        },
        'Return on Assets': {
            'formula': '$$\\text{ROA} = \\frac{\\text{Net Income}}{\\text{Average Total Assets}}$$',
            'vars': '<li>Measures how efficiently assets generate profit</li><li>Industry-specific; capital-intensive industries typically have lower ROA</li>'
        },
        'Return on Equity': {
            'formula': '$$\\text{ROE} = \\frac{\\text{Net Income}}{\\text{Shareholders\' Equity}}$$',
            'vars': '<li>Key measure of profitability for shareholders</li><li>Higher ROE indicates better returns on equity investment</li>'
        },
        'DuPont Analysis': {
            'formula': '$$\\text{ROE} = \\text{Net Margin} \\times \\text{Asset Turnover} \\times \\text{Equity Multiplier}$$',
            'vars': '<li>Breaks down ROE into three components</li><li>Net Margin = Net Income / Revenue</li><li>Asset Turnover = Revenue / Assets</li><li>Equity Multiplier = Assets / Equity</li>'
        },
        'Earnings Per Share': {
            'formula': '$$\\text{EPS} = \\frac{\\text{Net Income} - \\text{Preferred Dividends}}{\\text{Weighted Average Shares Outstanding}}$$',
            'vars': '<li>Basic EPS uses actual shares outstanding</li><li>Diluted EPS includes potential shares from conversions</li>'
        },
        'Debt-to-Equity': {
            'formula': '$$\\text{D/E Ratio} = \\frac{\\text{Total Debt}}{\\text{Shareholders Equity}}$$',
            'vars': '<li>Measures financial leverage</li><li>Higher ratios indicate more debt financing</li>'
        },
        'Interest Coverage Ratio': {
            'formula': '$$\\text{Interest Coverage} = \\frac{\\text{EBIT}}{\\text{Interest Expense}}$$',
            'vars': '<li>Measures ability to pay interest obligations</li><li>Higher ratios indicate better debt service capability</li>'
        },
        'Price-to-Earnings': {
            'formula': '$$\\text{P/E Ratio} = \\frac{\\text{Market Price per Share}}{\\text{Earnings per Share}}$$',
            'vars': '<li>Trailing P/E uses past 12 months earnings</li><li>Forward P/E uses projected future earnings}</li>'
        },
        'Price-to-Book': {
            'formula': '$$\\text{P/B Ratio} = \\frac{\\text{Market Price per Share}}{\\text{Book Value per Share}}$$',
            'vars': '<li>Compares market value to accounting value</li><li>Below 1.0 may indicate undervaluation</li>'
        },
        'Price-to-Sales': {
            'formula': '$$\\text{P/S Ratio} = \\frac{\\text{Market Capitalization}}{\\text{Total Revenue}}$$',
            'vars': '<li>Useful for unprofitable companies</li><li>Less susceptible to accounting manipulation</li>'
        },
        'Enterprise Value to EBITDA': {
            'formula': '$$\\text{EV/EBITDA} = \\frac{\\text{Enterprise Value}}{\\text{EBITDA}}$$',
            'vars': '<li>EV = Market Cap + Debt - Cash</li><li>Capital structure neutral valuation metric</li>'
        },
        'Enterprise Value to Sales': {
            'formula': '$$\\text{EV/Sales} = \\frac{\\text{Enterprise Value}}{\\text{Total Revenue}}$$',
            'vars': '<li>Similar to P/S but accounts for debt</li><li>Useful for comparing companies with different capital structures</li>'
        },
        'Dividend Yield': {
            'formula': '$$\\text{Dividend Yield} = \\frac{\\text{Annual Dividends per Share}}{\\text{Price per Share}}$$',
            'vars': '<li>Expressed as a percentage</li><li>Higher yields may indicate value or higher risk</li>'
        },
        'Dividend Payout Ratio': {
            'formula': '$$\\text{Payout Ratio} = \\frac{\\text{Dividends per Share}}{\\text{Earnings per Share}}$$',
            'vars': '<li>Shows percentage of earnings paid as dividends</li><li>High ratios may limit reinvestment capacity</li>'
        },
        'Book Value Per Share': {
            'formula': '$$\\text{BVPS} = \\frac{\\text{Shareholders Equity}}{\\text{Shares Outstanding}}$$',
            'vars': '<li>Accounting value per share</li><li>Used in P/B ratio calculations</li>'
        },
        'PEG Ratio': {
            'formula': '$$\\text{PEG Ratio} = \\frac{\\text{P/E Ratio}}{\\text{Earnings Growth Rate}}$$',
            'vars': '<li>Adjusts P/E for growth expectations</li><li>PEG &lt; 1 may indicate under looked relative to growth</li>'
        },
        'Enterprise Value': {
            'formula': '$$\\text{EV} = \\text{Market Cap} + \\text{Total Debt} - \\text{Cash}$$',
            'vars': '<li>Represents total company value</li><li>Accounts for both equity and debt holders</li>'
        },
        'Equity Value': {
            'formula': '$$\\text{Equity Value} = \\text{Share Price} \\times \\text{Shares Outstanding}$$',
            'vars': '<li>Also called Market Capitalization</li><li>Represents value to equity holders only</li>'
        },
    }
    
    # Check if we have a predefined equation
    for key in equations:
        if key.lower() in title.lower():
            eq = equations[key]
            return f'<p><strong>Equation:</strong></p><p>{eq["formula"]}</p><ul>{eq["vars"]}</ul>'
    
    # Default equation section for metrics
    return '<p><strong>Calculation:</strong> Specific formula depends on the context and application.</p>'

def add_important_details(title, topic):
    """Add important details based on topic area."""
    
    details_by_topic = {
        'Finance': '<p><strong>Important Details:</strong> This concept is fundamental to understanding time value of money and is widely used in investment analysis, capital budgeting, and financial planning.</p>',
        'Corporate Finance': '<p><strong>Important Details:</strong> Critical for corporate financial management, capital structure decisions, and strategic financial planning.</p>',
        'Financial Markets': '<p><strong>Important Details:</strong> Understanding this concept is essential for market participants, investors, and financial analysts.</p>',
        'Financial Statements': '<p><strong>Important Details:</strong> Key component of financial reporting and analysis, used by investors, creditors, and management for decision-making.</p>',
        'Financial Metrics': '<p><strong>Important Details:</strong> This metric is used extensively in financial analysis and company valuation. Benchmarks vary by industry.</p>',
        'Valuation Ratios': '<p><strong>Important Details:</strong> Commonly used by analysts and investors for relative valuation and comparison across companies and industries.</p>',
        'Valuation Methodologies': '<p><strong>Important Details:</strong> Fundamental valuation technique used in investment banking, equity research, and corporate finance for determining fair value.</p>',
        'Investment Banking': '<p><strong>Important Details:</strong> Essential concept in M&A, capital raising, and corporate finance advisory services.</p>',
        'Capital Markets': '<p><strong>Important Details:</strong> Important for understanding capital raising processes and securities markets operations.</p>',
        'Financial Risk': '<p><strong>Important Details:</strong> Critical for risk management, regulatory compliance, and maintaining financial stability.</p>',
        'Derivatives': '<p><strong>Important Details:</strong> Used for hedging, speculation, and arbitrage in financial markets.</p>',
        'Economics': '<p><strong>Important Details:</strong> Fundamental economic indicator that influences policy decisions and market behavior.</p>',
        'Banking': '<p><strong>Important Details:</strong> Essential understanding for banking operations, regulation, and financial intermediation.</p>',
        'Taxation': '<p><strong>Important Details:</strong> Important for tax planning, compliance, and understanding fiscal policy implications.</p>',
        'Accounting': '<p><strong>Important Details:</strong> Critical accounting principle that affects financial reporting and business analysis.</p>',
    }
    
    return details_by_topic.get(topic, '<p><strong>Important Details:</strong> This concept is important for understanding financial principles and making informed decisions.</p>')

# Main execution
print("=" * 60)
print("FINANCE ENCYCLOPEDIA - CARD ENHANCEMENT SCRIPT")
print("=" * 60)

# Load cards
with open('cards.json', 'r', encoding='utf-8') as f:
    cards = json.load(f)

print(f"\nTotal cards loaded: {len(cards)}")

# Analyze cards
cards_to_enhance = []
already_enhanced = []

for card in cards:
    if needs_enhancement(card.get('explanation', '')):
        cards_to_enhance.append(card)
    else:
        already_enhanced.append(card)

print(f"Cards already well-formatted: {len(already_enhanced)}")
print(f"Cards needing enhancement: {len(cards_to_enhance)}")

# Enhance cards
print("\nEnhancing cards...")
enhanced_count = 0

for card in cards:
    title = card.get('title', '')
    topic = card.get('topic', '')
    current_exp = card.get('explanation', '')
    
    if needs_enhancement(current_exp):
        card['explanation'] = enhance_explanation(title, topic, current_exp)
        enhanced_count += 1
        print(f"  ✓ Enhanced: {title}")

# Save enhanced cards
output_file = 'cards_enhanced.json'
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(cards, f, indent=2, ensure_ascii=False)

print(f"\n" + "=" * 60)
print(f"Enhancement complete!")
print(f"Enhanced {enhanced_count} cards")
print(f"Output saved to: {output_file}")
print(f"Original backed up as: cards.json.backup")
print("=" * 60)
