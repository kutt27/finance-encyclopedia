import json

# Read the cards.json file
with open('cards.json', 'r', encoding='utf-8') as f:
    cards = json.load(f)

# Enhanced explanations for various financial terms
enhanced_explanations = {
    "Annuity": """<p><strong>Annuity</strong> is a financial product that provides a series of equal payments made at regular intervals over a specified period of time.</p>
<p><strong>What is it:</strong> An annuity can be an investment vehicle, insurance product, or retirement income stream. Common examples include pension payments, mortgage payments, and retirement annuities.</p>
<p><strong>Types:</strong></p>
<ul>
<li><strong>Ordinary Annuity:</strong> Payments occur at the end of each period</li>
<li><strong>Annuity Due:</strong> Payments occur at the beginning of each period</li>
</ul>
<p><strong>Equation (Present Value of Ordinary Annuity):</strong></p>
<p>$$PVA = PMT \\times \\frac{1 - (1 + r)^{-n}}{r}$$</p>
<ul>
<li><em>PVA</em> = Present Value of Annuity</li>
<li><em>PMT</em> = Payment amount per period</li>
<li><em>r</em> = Interest rate per period</li>
<li><em>n</em> = Number of periods</li>
</ul>
<p><strong>Future Value of Annuity:</strong></p>
<p>$$FVA = PMT \\times \\frac{(1 + r)^n - 1}{r}$$</p>
<p><strong>Important Details:</strong> Annuities are fundamental to retirement planning, loan amortization, and bond valuation. The timing of payments (ordinary vs. due) significantly affects calculations.</p>""",
    
    "Perpetuity": """<p><strong>Perpetuity</strong> is a type of annuity that provides an infinite series of identical cash flows with no end date.</p>
<p><strong>What is it:</strong> A perpetuity is a theoretical financial instrument that pays a constant amount forever. While true perpetuities are rare, some financial instruments approximate this behavior, such as certain preferred stocks and consols (perpetual bonds issued by governments).</p>
<p><strong>Equation (Present Value of Perpetuity):</strong></p>
<p>$$PV = \\frac{PMT}{r}$$</p>
<ul>
<li><em>PV</em> = Present Value of Perpetuity</li>
<li><em>PMT</em> = Periodic payment amount</li>
<li><em>r</em> = Discount rate or interest rate per period</li>
</ul>
<p><strong>Growing Perpetuity:</strong> When payments grow at a constant rate <em>g</em>:</p>
<p>$$PV = \\frac{PMT}{r - g}$$</p>
<p>Note: This formula requires <em>r</em> &gt; <em>g</em> to be valid.</p>
<p><strong>Important Details:</strong> Perpetuities are used in valuation models, particularly the Gordon Growth Model for stock valuation. The concept assumes stable cash flows indefinitely, which is a simplification in practice.</p>""",
    
    "Present Value of an Annuity (PVA)": """<p><strong>Present Value of an Annuity (PVA)</strong> calculates the current worth of a series of equal future payments, discounted at a specific interest rate.</p>
<p><strong>What is it:</strong> PVA determines how much a stream of future payments is worth in today's dollars. It's crucial for evaluating loan payments, lease agreements, pension plans, and insurance settlements.</p>
<p><strong>Equation (Ordinary Annuity):</strong></p>
<p>$$PVA = PMT \\times \\frac{1 - (1 + r)^{-n}}{r}$$</p>
<p>Alternative form: $$PVA = PMT \\times \\left[\\frac{1 - \\frac{1}{(1+r)^n}}{r}\\right]$$</p>
<ul>
<li><em>PVA</em> = Present Value of Annuity</li>
<li><em>PMT</em> = Payment amount per period</li>
<li><em>r</em> = Discount/interest rate per period</li>
<li><em>n</em> = Total number of payment periods</li>
</ul>
<p><strong>Annuity Due Formula:</strong> If payments occur at the beginning of each period:</p>
<p>$$PVA_{due} = PMT \\times \\frac{1 - (1 + r)^{-n}}{r} \\times (1 + r)$$</p>
<p><strong>Important Details:</strong> PVA is higher when payments occur at the beginning of periods (annuity due) versus the end (ordinary annuity). Used extensively in mortgage calculations, bond pricing, and capital budgeting decisions.</p>""",
    
    "Payback Period": """<p><strong>Payback Period</strong> is the length of time required for an investment to generate cash flows sufficient to recover its initial cost.</p>
<p><strong>What is it:</strong> A simple capital budgeting metric that measures how long it takes to "pay back" the initial investment. It's a measure of liquidity risk and investment recovery time.</p>
<p><strong>Calculation:</strong></p>
<p>$$\\text{Payback Period} = \\frac{\\text{Initial Investment}}{\\text{Annual Cash Flow}}$$</p>
<p>(For uniform cash flows)</p>
<p>For non-uniform cash flows, sum the cash flows year by year until the initial investment is recovered:</p>
<p>$$\\text{Payback Period} = \\text{Year before full recovery} + \\frac{\\text{Unrecovered cost}}{\\text{Cash flow in recovery year}}$$</p>
<p><strong>Advantages:</strong></p>
<ul>
<li>Simple and easy to understand</li>
<li>Focuses on liquidity and risk</li>
<li>Quick screening tool for projects</li>
</ul>
<p><strong>Disadvantages:</strong></p>
<ul>
<li>Ignores time value of money</li>
<li>Ignores cash flows after payback</li>
<li>No consideration of profitability beyond recovery</li>
</ul>
<p><strong>Important Details:</strong> Shorter payback periods are generally preferred as they indicate faster capital recovery. However, this metric should not be used alone for investment decisions as it doesn't consider total profitability or the time value of money.</p>""",
    
    "Discounted Payback Period": """<p><strong>Discounted Payback Period</strong> is the time required for the discounted cash flows from an investment to repay its initial outlay, accounting for the time value of money.</p>
<p><strong>What is it:</strong> An improvement over the standard payback period, this metric discounts future cash flows to present value before calculating the recovery time, providing a more accurate assessment of investment risk.</p>
<p><strong>Calculation Process:</strong></p>
<ol>
<li>Discount each future cash flow to present value: $$PV_{CF} = \\frac{CF_t}{(1 + r)^t}$$</li>
<li>Cumulate the discounted cash flows</li>
<li>Determine when cumulative discounted cash flows equal the initial investment</li>
</ol>
<p><strong>Formula:</strong></p>
<p>$$\\text{Discounted Payback} = \\text{Year before recovery} + \\frac{\\text{Remaining cost}}{\\text{Discounted CF in next year}}$$</p>
<p>Where:
<ul>
<li><em>CF<sub>t</sub></em> = Cash flow in year <em>t</em></li>
<li><em>r</em> = Discount rate (cost of capital)</li>
<li><em>t</em> = Time period</li>
</ul>
</p>
<p><strong>Advantages over Simple Payback:</strong></p>
<ul>
<li>Considers time value of money</li>
<li>More realistic assessment of recovery time</li>
<li>Better risk evaluation</li>
</ul>
<p><strong>Important Details:</strong> The discounted payback period will always be longer than the simple payback period because discounted cash flows are worth less. Still doesn't account for cash flows beyond the payback point, so should be used alongside NPV and IRR for comprehensive analysis.</p>""",
    
    "Profitability Index (PI)": """<p><strong>Profitability Index (PI)</strong>, also called the Benefit-Cost Ratio, measures the ratio of the present value of future cash flows to the initial investment cost.</p>
<p><strong>What is it:</strong> PI is a capital budgeting tool that ranks projects by their value creation per dollar invested, making it useful for comparing projects of different sizes or when capital is rationed.</p>
<p><strong>Equation:</strong></p>
<p>$$PI = \\frac{PV\\text{ of Future Cash Flows}}{\\text{Initial Investment}} = \\frac{\\sum_{t=1}^{n} \\frac{CF_t}{(1+r)^t}}{C_0}$$</p>
<p>Alternative formulation using NPV:</p>
<p>$$PI = \\frac{NPV + \\text{Initial Investment}}{\\text{Initial Investment}} = 1 + \\frac{NPV}{C_0}$$</p>
<ul>
<li><em>CF<sub>t</sub></em> = Cash flow at time <em>t</em></li>
<li><em>r</em> = Discount rate</li>
<li><em>n</em> = Project life</li>
<li><em>C<sub>0</sub></em> = Initial investment (negative)</li>
</ul>
<p><strong>Decision Rule:</strong></p>
<ul>
<li>PI &gt; 1: Project creates value (accept)</li>
<li>PI = 1: Project breaks even</li>
<li>PI &lt; 1: Project destroys value (reject)</li>
</ul>
<p><strong>Important Details:</strong> PI is particularly useful when capital is limited and you need to rank competing projects. Higher PI values indicate better value per dollar invested. Consistent with NPV for accept/reject decisions, but can rank projects differently than NPV when choosing among mutually exclusive options.</p>"""
}

# Continue adding enhanced explanations for more cards...
# This is a starting template showing the pattern

print(f"Total cards to enhance: {len(cards)}")
print("Enhanced explanations prepared for:")
for key in enhanced_explanations.keys():
    print(f"  - {key}")
