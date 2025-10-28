// src/lib/quizBank.js
// Scalable, dark-mode friendly quiz bank (Technical + Fundamentals/Macro/Risk)
// with difficulty tags and track builders.

// ---------------------------------------------------------------------------
// Deterministic helpers
// ---------------------------------------------------------------------------
const NOW = Date.now();

function seededRng(seed) {
  let x = seed >>> 0;
  return () => {
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
}

// Interpolate small TradingView-like line series from anchors
export function seriesFromAnchors(
  anchors, // [{x:0..1, y:number}]
  { points = 160, start = NOW - points * 60_000, stepMs = 60_000 } = {}
) {
  const out = [];
  for (let i = 0; i < points; i++) {
    const u = i / (points - 1);
    let j = 0;
    while (j < anchors.length - 1 && anchors[j + 1].x < u) j++;
    const a = anchors[j];
    const b = anchors[Math.min(j + 1, anchors.length - 1)];
    const t = (u - a.x) / Math.max(1e-6, b.x - a.x);
    const s = t * t * (3 - 2 * t); // smoothstep
    const p = a.y + (b.y - a.y) * s;
    out.push({ t: start + i * stepMs, p: +p.toFixed(2) });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Pattern builders (technical shapes)
// ---------------------------------------------------------------------------
// Core set
function bullFlag(b = 100) { return seriesFromAnchors([{x:0,y:b},{x:.22,y:b*1.12},{x:.40,y:b*1.105},{x:.58,y:b*1.095},{x:.72,y:b*1.102},{x:.82,y:b*1.095},{x:1,y:b*1.184}],{points:160,stepMs:180000}); }
function bearFlag(b = 100) { return seriesFromAnchors([{x:0,y:b},{x:.22,y:b*.90},{x:.40,y:b*.905},{x:.60,y:b*.915},{x:.78,y:b*.907},{x:1,y:b*.83}],{points:160,stepMs:180000}); }
function doubleTop(b = 100) { return seriesFromAnchors([{x:0,y:b},{x:.28,y:b*1.10},{x:.42,y:b*1.042},{x:.58,y:b*1.091},{x:.72,y:b*1.048},{x:.86,y:b*1.005},{x:1,y:b*.976}],{points:160,stepMs:360000}); }
function inverseHnS(b = 100) { return seriesFromAnchors([{x:0,y:b},{x:.14,y:b*.95},{x:.28,y:b*.98},{x:.42,y:b*.93},{x:.56,y:b*.985},{x:.70,y:b*.95},{x:.84,y:b*1.00},{x:1,y:b*1.07}],{points:160,stepMs:300000}); }
function headAndShoulders(b = 110) { return seriesFromAnchors([{x:0,y:b*.96},{x:.14,y:b*1.02},{x:.28,y:b*.99},{x:.46,y:b*1.06},{x:.60,y:b*1.00},{x:.74,y:b*1.03},{x:.86,y:b*.99},{x:1,y:b*.93}],{points:160,stepMs:300000}); }
function ascendingTriangle(b = 100) { return seriesFromAnchors([{x:0,y:b*.98},{x:.22,y:b*1.04},{x:.36,y:b*1.02},{x:.50,y:b*1.06},{x:.64,y:b*1.03},{x:.80,y:b*1.07},{x:1,y:b*1.13}],{points:160,stepMs:240000}); }
function descendingTriangle(b = 100) { return seriesFromAnchors([{x:0,y:b*1.02},{x:.22,y:b*.98},{x:.36,y:b*1.00},{x:.50,y:b*.97},{x:.64,y:b*.99},{x:.80,y:b*.96},{x:1,y:b*.91}],{points:160,stepMs:240000}); }
function cupHandle(b = 100) { return seriesFromAnchors([{x:0,y:b*1.01},{x:.18,y:b*.96},{x:.40,y:b*.94},{x:.60,y:b*.99},{x:.75,y:b*.97},{x:.87,y:b*1.01},{x:1,y:b*1.08}],{points:160,stepMs:300000}); }
function fallingWedge(b = 100) { return seriesFromAnchors([{x:0,y:b*1.05},{x:.20,y:b*1.00},{x:.35,y:b*1.02},{x:.55,y:b*.98},{x:.72,y:b*1.00},{x:.88,y:b*.97},{x:1,y:b*1.06}],{points:160,stepMs:240000}); }
function risingWedge(b = 100) { return seriesFromAnchors([{x:0,y:b*.95},{x:.18,y:b},{x:.35,y:b*.99},{x:.55,y:b*1.02},{x:.72,y:b*1.01},{x:.88,y:b*1.03},{x:1,y:b*.96}],{points:160,stepMs:240000}); }
function persistentDown(b = 110) { return seriesFromAnchors([{x:0,y:b},{x:.18,y:b*.97},{x:.35,y:b*.985},{x:.55,y:b*.96},{x:.75,y:b*.94},{x:1,y:b*.90}],{points:160,stepMs:240000}); }
function persistentUp(b = 90) { return seriesFromAnchors([{x:0,y:b},{x:.18,y:b*1.02},{x:.35,y:b*1.03},{x:.55,y:b*1.06},{x:.75,y:b*1.08},{x:1,y:b*1.12}],{points:160,stepMs:240000}); }

// Advanced set (shapes for teaching concepts)
function rsiBullDiv(b = 100) { return seriesFromAnchors([{x:0,y:b*1.02},{x:.18,y:b*.98},{x:.36,y:b*.99},{x:.54,y:b*.965},{x:.72,y:b*.975},{x:1,y:b*1.03}],{points:160,stepMs:180000}); }
function rsiBearDiv(b = 100) { return seriesFromAnchors([{x:0,y:b*.98},{x:.18,y:b*1.02},{x:.36,y:b*1.03},{x:.54,y:b*1.045},{x:.72,y:b*1.04},{x:1,y:b*.99}],{points:160,stepMs:180000}); }
function vwapFadeLong(b = 100) { return seriesFromAnchors([{x:0,y:b*.96},{x:.22,y:b*.97},{x:.44,y:b*.965},{x:.60,y:b*.99},{x:.78,y:b*1.01},{x:1,y:b*1.05}],{points:160,stepMs:120000}); }
function vwapFadeShort(b = 100) { return seriesFromAnchors([{x:0,y:b*1.04},{x:.22,y:b*1.03},{x:.44,y:b*1.035},{x:.60,y:b*1.00},{x:.78,y:b*.985},{x:1,y:b*.95}],{points:160,stepMs:120000}); }
function maPullbackLong(b = 100) { return seriesFromAnchors([{x:0,y:b*1.00},{x:.18,y:b*1.05},{x:.36,y:b*1.035},{x:.54,y:b*1.07},{x:.72,y:b*1.06},{x:1,y:b*1.12}],{points:160,stepMs:180000}); }
function maPullbackShort(b = 100) { return seriesFromAnchors([{x:0,y:b*1.00},{x:.18,y:b*.96},{x:.36,y:b*.975},{x:.54,y:b*.94},{x:.72,y:b*.955},{x:1,y:b*.90}],{points:160,stepMs:180000}); }
function gapAndGo(b = 100) { return seriesFromAnchors([{x:0,y:b},{x:.04,y:b*1.07},{x:.16,y:b*1.09},{x:.40,y:b*1.12},{x:.72,y:b*1.18},{x:1,y:b*1.22}],{points:160,stepMs:60000}); }
function squeezeBreakout(b = 100) { return seriesFromAnchors([{x:0,y:b*1.00},{x:.30,y:b*1.01},{x:.60,y:b*1.005},{x:.72,y:b*1.02},{x:.86,y:b*1.06},{x:1,y:b*1.12}],{points:160,stepMs:90000}); }

// ---------------------------------------------------------------------------
// Explanation text blocks
// ---------------------------------------------------------------------------
const exp = {
  bullFlag: `Bull flags are classic **trend continuations** after an impulse.

**What to look for**
• Strong leg up → tight downward/sideways flag
• Breakout with momentum / volume

**How to trade**
• Entry: break/close above flag
• Stop: under flag lows
• Target: flagpole projected up

**Invalidation**
• Failed breakout + lower highs.`,

  bearFlag: `Bear flags are **downtrend continuations** after a sharp leg down.

**What to look for**
• Strong sell leg → weak upward drift (flag)
• Breakdown with momentum

**How to trade**
• Entry: below flag low
• Stop: above flag high
• Target: pole projected down

**Invalidation**
• Reclaim of flag top + higher highs.`,

  doubleTop: `Two pushes into resistance with rejection → **reversal risk**.

**What to look for**
• Top #1 → pullback → Top #2 near/under #1
• Neckline between tops
• Breakdown confirms

**How to trade**
• Entry: below neckline or on retest
• Stop: above Top #2
• Target: tops→neckline height

**Invalidation**
• Reclaim neckline + higher highs.`,

  invHnS: `Inverse H&S often marks **bear→bull reversal**.

**What to look for**
• L-Shoulder → deeper Head → R-Shoulder near L
• Neckline through shoulder highs
• Breakout with momentum

**How to trade**
• Entry: above neckline / retest
• Stop: under R-Shoulder
• Target: Head→Neckline projected up

**Invalidation**
• Failed breakout back under neckline + lower lows.`,

  hnS: `Head & Shoulders = **distribution & reversal lower**.

**What to look for**
• L-Shoulder → Head → R-Shoulder
• Neckline under shoulders
• Breakdown confirms

**How to trade**
• Entry: breakdown / retest
• Stop: over R-Shoulder
• Target: Head→Neckline down

**Invalidation**
• Reclaim neckline + HH.`,

  ascTri: `Ascending triangle is **bullish continuation** (flat top, rising lows).

**What to look for**
• Repeated taps at resistance
• Higher swing lows squeezing price
• Breakout with volume

**How to trade**
• Entry: breakout / retest
• Stop: below last higher low
• Target: triangle height up

**Invalidation**
• Failure back inside + lower lows.`,

  descTri: `Descending triangle skews **bearish** (flat support, lower highs).

**What to look for**
• Flat support is probed repeatedly
• Lower highs into support
• Breakdown with momentum

**How to trade**
• Entry: breakdown / retest
• Stop: above last lower high
• Target: triangle height down

**Invalidation**
• Strong reclaim that sets higher highs.`,

  cupHandle: `Cup & Handle = **bullish continuation**.

**What to look for**
• Rounded base back to rim
• Shallow handle below resistance
• Breakout through rim

**How to trade**
• Entry: breakout / handle retest
• Stop: under handle low
• Target: cup depth up

**Invalidation**
• Deep handle that undercuts mid-cup / repeated failures at rim.`,

  fallingWedge: `Falling wedge compressions tend to **resolve higher**.

**What to look for**
• Converging down-sloping lines
• Waning downside momentum
• Break above wedge

**How to trade**
• Entry: breakout
• Stop: below wedge lows
• Target: wedge height to supply

**Invalidation**
• Breakdown below base.`,

  risingWedge: `Rising wedge compressions skew **bearish**.

**What to look for**
• Converging up-sloping lines; bounces get weaker
• Breakdown below wedge

**How to trade**
• Entry: breakdown / retest
• Stop: over swing high
• Target: wedge height down

**Invalidation**
• Reclaim + HH above wedge.`,

  trendDown: `Lower highs & lower lows = sellers in control.

**Trade idea**
• Sell rallies into LH zones / breakdowns of recent lows
• Risk above LH; trail stops as lows break`,

  trendUp: `Higher highs & higher lows = buyers in control.

**Trade idea**
• Buy pullbacks into HL zones / MAs / VWAP
• Risk below HL; trail into strength`,

  rsiBullDiv: `**RSI Bullish Divergence**: price prints lower lows while momentum makes higher lows.

**Read**
• Downtrend losing steam; risk of reversal higher.

**Plan**
• Entry: reclaim of prior swing high / trendline break
• Stop: under divergence low
• Target: prior supply / measured move`,

  rsiBearDiv: `**RSI Bearish Divergence**: price higher highs but momentum makes lower highs.

**Read**
• Uptrend momentum wanes; reversal risk up.

**Plan**
• Entry: loss of HL / trendline break
• Stop: over divergence high
• Target: prior demand / MA`,

  vwapLong: `**VWAP Reclaim (Long)**: morning weakness under VWAP; reclaimed later → long bias toward VWAP extensions.`,
  vwapShort:`**VWAP Fade (Short)**: pop above VWAP gets faded back below; short bias until reclaim.`,
  maPbLong: `**MA Pullback Long**: pullback to rising MA then trend resumes.`,
  maPbShort:`**MA Pullback Short**: rally to falling MA then trend resumes down.`,
  gapGo:    `**Gap & Go**: opening gap up with strong follow-through and shallow pullbacks.`,
  squeeze:  `**Volatility Squeeze → Expansion**: compression breaks and volatility expands in breakout direction.`
};

// ---------------------------------------------------------------------------
// Technical catalog (base)
// Each: {key, name, horizon, builder, opts, ans, exp, difficulty}
// ---------------------------------------------------------------------------
const techCatalog = [
  // Beginner
  {key:"trendUp", name:"Persistent Uptrend", horizon:"1H", builder:()=>persistentUp(92),  opts:["Buy","Sell"], ans:0, exp:exp.trendUp, difficulty:"beginner"},
  {key:"trendDown", name:"Persistent Downtrend", horizon:"1H", builder:()=>persistentDown(108), opts:["Buy","Sell"], ans:1, exp:exp.trendDown, difficulty:"beginner"},
  {key:"ascTri", name:"Ascending Triangle", horizon:"2H", builder:()=>ascendingTriangle(98), opts:["Buy","Sell"], ans:0, exp:exp.ascTri, difficulty:"beginner"},
  {key:"descTri", name:"Descending Triangle", horizon:"2H", builder:()=>descendingTriangle(102), opts:["Buy","Sell"], ans:1, exp:exp.descTri, difficulty:"beginner"},
  {key:"bullFlag", name:"Bull Flag", horizon:"1H", builder:()=>bullFlag(100), opts:["Buy","Sell"], ans:0, exp:exp.bullFlag, difficulty:"beginner"},
  {key:"bearFlag", name:"Bear Flag", horizon:"1H", builder:()=>bearFlag(100), opts:["Buy","Sell"], ans:1, exp:exp.bearFlag, difficulty:"beginner"},

  // Intermediate
  {key:"cupHandle", name:"Cup & Handle", horizon:"1D", builder:()=>cupHandle(100), opts:["Buy","Sell"], ans:0, exp:exp.cupHandle, difficulty:"intermediate"},
  {key:"fallingWedge", name:"Falling Wedge", horizon:"1H", builder:()=>fallingWedge(102), opts:["Buy","Sell"], ans:0, exp:exp.fallingWedge, difficulty:"intermediate"},
  {key:"risingWedge", name:"Rising Wedge", horizon:"1H", builder:()=>risingWedge(98), opts:["Buy","Sell"], ans:1, exp:exp.risingWedge, difficulty:"intermediate"},
  {key:"gapGo", name:"Gap & Go", horizon:"5m", builder:()=>gapAndGo(100), opts:["Buy","Sell"], ans:0, exp:exp.gapGo, difficulty:"intermediate"},
  {key:"squeeze", name:"Volatility Squeeze Breakout", horizon:"15m", builder:()=>squeezeBreakout(100), opts:["Buy","Sell"], ans:0, exp:exp.squeeze, difficulty:"intermediate"},
  {key:"maPullbackLong", name:"MA Pullback Long", horizon:"1H", builder:()=>maPullbackLong(100), opts:["Buy","Sell"], ans:0, exp:exp.maPbLong, difficulty:"intermediate"},
  {key:"maPullbackShort", name:"MA Pullback Short", horizon:"1H", builder:()=>maPullbackShort(100), opts:["Buy","Sell"], ans:1, exp:exp.maPbShort, difficulty:"intermediate"},
  {key:"vwapLong", name:"VWAP Reclaim Long", horizon:"5m", builder:()=>vwapFadeLong(100), opts:["Buy","Sell"], ans:0, exp:exp.vwapLong, difficulty:"intermediate"},
  {key:"vwapShort", name:"VWAP Fade Short", horizon:"5m", builder:()=>vwapFadeShort(100), opts:["Buy","Sell"], ans:1, exp:exp.vwapShort, difficulty:"intermediate"},

  // Advanced
  {key:"doubleTop", name:"Double Top", horizon:"4H", builder:()=>doubleTop(100), opts:["Buy","Sell"], ans:1, exp:exp.doubleTop, difficulty:"advanced"},
  {key:"invHnS", name:"Inverse H&S", horizon:"4H", builder:()=>inverseHnS(100), opts:["Buy","Sell"], ans:0, exp:exp.invHnS, difficulty:"advanced"},
  {key:"hnS", name:"Head & Shoulders", horizon:"1D", builder:()=>headAndShoulders(108), opts:["Buy","Sell"], ans:1, exp:exp.hnS, difficulty:"advanced"},
  {key:"rsiBullDiv", name:"RSI Bullish Divergence", horizon:"1H", builder:()=>rsiBullDiv(100), opts:["Buy","Sell"], ans:0, exp:exp.rsiBullDiv, difficulty:"advanced"},
  {key:"rsiBearDiv", name:"RSI Bearish Divergence", horizon:"1H", builder:()=>rsiBearDiv(100), opts:["Buy","Sell"], ans:1, exp:exp.rsiBearDiv, difficulty:"advanced"},
];

// ---------------------------------------------------------------------------
// MCQ pools (Fundamentals / Macro / Risk)
// ---------------------------------------------------------------------------
const FUNDAMENTALS = [
  {q:"Which metric captures profitability per $ of sales?", subtitle:"Fundamentals", options:["Gross Margin","P/E","Free Cash Flow","Current Ratio"], answer:0, explanation:"Gross margin = (Revenue − COGS) / Revenue; profitability relative to sales.", difficulty:"beginner"},
  {q:"A negative operating cash flow with rising revenue most likely indicates…", subtitle:"Accounting", options:["Healthy unit economics","Working-capital drag / investment","Lower capex","No growth"], answer:1, explanation:"Growth often consumes working capital (AR/inventory), pushing OCF negative.", difficulty:"intermediate"},
  {q:"If a company guides down next quarter but beats this quarter, the stock often…", subtitle:"Earnings", options:["Rallies strongly","Moves with bond yields","Falls on forward outlook","Is unchanged"], answer:2, explanation:"Markets discount the future; weak guidance can outweigh a current beat.", difficulty:"beginner"},
  {q:"Which line item is non-cash?", subtitle:"Accounting", options:["Depreciation","Inventory purchases","Capex","Accounts payable reduction"], answer:0, explanation:"Depreciation/amortization are non-cash expenses.", difficulty:"beginner"},
  {q:"All else equal, share buybacks tend to…", subtitle:"Capital Allocation", options:["Dilute EPS","Increase share count","Support EPS by reducing shares","Lower ROE"], answer:2, explanation:"Buybacks reduce share count, mechanically boosting EPS.", difficulty:"beginner"},
  {q:"A high inventory-to-sales ratio rising quickly can signal…", subtitle:"Fundamentals", options:["Strong demand","Potential overstock / slowing demand","Lower write-down risk","Higher margins"], answer:1, explanation:"Inventory piling up vs sales can indicate slowing demand or forecast error.", difficulty:"intermediate"},
  {q:"Which is a valuation multiple?", subtitle:"Valuation", options:["EV/EBITDA","Current ratio","Quick ratio","ROIC"], answer:0, explanation:"EV/EBITDA is a valuation multiple; current/quick are liquidity ratios; ROIC is return.", difficulty:"beginner"},
  {q:"If gross margins compress while revenue grows, which is most plausible?", subtitle:"Fundamentals", options:["Pricing power strengthened","Input costs rose or mix worsened","Operating leverage improved","Share count fell"], answer:1, explanation:"Margin compression with growth often reflects higher inputs, discounts, or mix.", difficulty:"intermediate"},
  {q:"Company with ROIC > WACC is generally…", subtitle:"Valuation", options:["Destroying value","Creating value","Value-neutral","Unprofitable"], answer:1, explanation:"If returns exceed cost of capital, the firm creates value.", difficulty:"beginner"},
  {q:"Rising Days Sales Outstanding (DSO) often implies…", subtitle:"Accounting", options:["Faster collections","Slower collections / credit risk","Higher cash conversion","Lower AR"], answer:1, explanation:"Higher DSO = slower cash collection; potential credit stress.", difficulty:"intermediate"},
  {q:"Stock-based compensation primarily affects…", subtitle:"Accounting", options:["Cash flow from operations now","Share count and per-share metrics","Revenue recognition","Inventory valuation"], answer:1, explanation:"SBC increases share count (dilution), impacting per-share metrics.", difficulty:"intermediate"},
];

const MACRO = [
  {q:"A hawkish central bank stance most closely implies…", subtitle:"Macro", options:["Rate cuts","Rate hikes / tighter policy","QE expansion","Yield-curve control"], answer:1, explanation:"Hawkish = combating inflation via tighter policy.", difficulty:"beginner"},
  {q:"In classic risk-off, which mix is most common?", subtitle:"Macro", options:["Equities ↑, USD ↓, Treasuries ↓","Equities ↓, USD ↑, Treasuries ↑","Equities ↑, Oil ↑, Gold ↓","Equities ↑, USD ↑, Treasuries ↑"], answer:1, explanation:"Risk-off favors USD & Treasuries; equities fall.", difficulty:"beginner"},
  {q:"Yield curve inversion historically tends to precede…", subtitle:"Macro", options:["Immediate strong growth","Recession risk later","Hyperinflation","Commodity supercycle"], answer:1, explanation:"Inversions often precede slowdowns/recessions.", difficulty:"intermediate"},
  {q:"If the dollar strengthens sharply, USD-priced commodities typically…", subtitle:"FX & Commodities", options:["Rise in USD terms","Are unaffected","Fall in USD terms","Rise in all currencies"], answer:2, explanation:"Stronger USD pressures commodities down in USD terms.", difficulty:"beginner"},
  {q:"Sudden widening in credit spreads usually signals…", subtitle:"Credit", options:["Lower credit risk","Improving growth outlook","Rising default risk / risk aversion","Nothing meaningful"], answer:2, explanation:"Wider spreads = more compensation for credit risk; risk-off.", difficulty:"intermediate"},
  {q:"When real yields move higher, long-duration growth equities tend to…", subtitle:"Macro", options:["Outperform strongly","Underperform","Be unaffected","Beat short-duration value"], answer:1, explanation:"Higher real yields raise discount rates, pressuring long-duration equities.", difficulty:"intermediate"},
  {q:"Major OPEC production cut tends to push oil prices…", subtitle:"Commodities", options:["Lower","Flat","Higher","Unchanged"], answer:2, explanation:"Lower supply supports higher prices, ceteris paribus.", difficulty:"beginner"},
  {q:"Softer-than-expected CPI most likely causes…", subtitle:"Macro", options:["Rates up, growth stocks down","Rates down, growth stocks up","USD up, commodities up","No reaction"], answer:1, explanation:"Softer inflation → lower rate expectations → supportive for duration/tech.", difficulty:"intermediate"},
  {q:"Negative output gap (GDP < potential) usually calls for…", subtitle:"Policy", options:["Tightening policy","Neutral stance","Counter-cyclical easing","Capital controls"], answer:2, explanation:"Slack argues for accommodative policy.", difficulty:"beginner"},
  {q:"Improved terms of trade for a commodity exporter tends to make its currency…", subtitle:"FX", options:["Depreciate","Unchanged","Appreciate","Hyperinflate"], answer:2, explanation:"Better export prices vs imports support currency strength.", difficulty:"intermediate"},
];

const RISK_MICRO = [
  {q:"A stock with beta ≈ 1.8 is expected to…", subtitle:"Risk", options:["Move less than index","Move opposite the index","Move ~1.8× with market","No correlation"], answer:2, explanation:"Beta > 1 implies amplified sensitivity to benchmark.", difficulty:"beginner"},
  {q:"ATR primarily measures…", subtitle:"Volatility", options:["Trend direction","Momentum","Volatility / range","Valuation"], answer:2, explanation:"ATR captures typical price range.", difficulty:"beginner"},
  {q:"Very high short interest makes a stock more prone to…", subtitle:"Structure", options:["Short squeeze","Deflation","Currency peg","Higher dividend"], answer:0, explanation:"Crowded shorts can spark squeezes.", difficulty:"beginner"},
  {q:"Slippage refers to…", subtitle:"Execution", options:["Broker fees","Difference between expected and actual fill price","SEC filing delay","Spread capture"], answer:1, explanation:"Slippage = execution shortfall vs intended price.", difficulty:"beginner"},
  {q:"Position sizing by % equity risked per trade aims to…", subtitle:"Risk", options:["Max drawdown","Risk-adjusted consistency","Ignore stops","Double losers"], answer:1, explanation:"Risk-framed sizing targets sustainable drawdowns.", difficulty:"intermediate"},
  {q:"Which order type gives worst price certainty but high execution probability?", subtitle:"Execution", options:["Limit","Market","Stop-limit","Iceberg"], answer:1, explanation:"Market orders fill immediately with uncertain price.", difficulty:"beginner"},
  {q:"A tight bid–ask spread usually indicates…", subtitle:"Microstructure", options:["Illiquidity","Higher liquidity / competition","Halt","Price limits hit"], answer:1, explanation:"Tight spreads suggest ample liquidity.", difficulty:"beginner"},
  {q:"Kelly criterion relates to…", subtitle:"Risk", options:["Optimal bet sizing","Valuation multiples","FX hedging","Accruals"], answer:0, explanation:"Kelly optimizes long-run growth given edge & odds.", difficulty:"advanced"},
  {q:"Sharpe ratio compares returns to…", subtitle:"Risk", options:["Alpha","Drawdown","Volatility (stdev)","Turnover"], answer:2, explanation:"Sharpe = (Return − Rf) / Volatility.", difficulty:"intermediate"},
  {q:"Holding many highly correlated assets mainly reduces…", subtitle:"Portfolio", options:["Idiosyncratic risk","Systematic risk","Alpha decay","Fees"], answer:0, explanation:"Diversification reduces idiosyncratic, not market risk.", difficulty:"beginner"},
];

const MCQ_POOLS = [...FUNDAMENTALS, ...MACRO, ...RISK_MICRO];

// ---------------------------------------------------------------------------
// Filters & spec→question transformer
// ---------------------------------------------------------------------------
function filterByDifficulty(items, allow) {
  if (!allow || allow.length === 0) return items;
  const set = new Set(allow);
  return items.filter((x) => set.has(x.difficulty || "beginner"));
}

function techSpecToQuestion(spec, rnd) {
  const shift = 0.96 + rnd() * 0.08;
  const data = spec.builder().map(d => ({ ...d, p: +(d.p * shift).toFixed(2) }));
  return {
    type: "tech",
    title: "Buy or Sell?",
    subtitle: `${spec.horizon} • ${spec.name}`,
    data,
    options: spec.opts,
    answer: spec.ans,
    explanation: spec.exp.trim(),
    difficulty: spec.difficulty,
    meta: { pattern: spec.key, horizon: spec.horizon }
  };
}

// ---------------------------------------------------------------------------
// Double the technical catalog with light variants (different baselines)
// ---------------------------------------------------------------------------
const techVariants = techCatalog.map((q, i) => ({
  ...q,
  key: q.key + "_v2",
  name: q.name + " (Variant)",
  builder: () => q.builder(i % 2 === 0 ? 95 : 105), // tiny baseline difference
}));

export const fullTechCatalog = [...techCatalog, ...techVariants];

// ---------------------------------------------------------------------------
// Public builders
// ---------------------------------------------------------------------------
export function buildQuizBank(
  count = 100,
  seed = 1337,
  mix = { tech: 0.5, mcq: 0.5, difficulties: ["beginner", "intermediate", "advanced"] }
) {
  const rnd = seededRng(seed);
  const allow = mix.difficulties || ["beginner", "intermediate", "advanced"];
  const techAllowed = filterByDifficulty(fullTechCatalog, allow);
  const mcqAllowed = filterByDifficulty(MCQ_POOLS, allow);

  const out = [];
  const techWeight = mix.tech ?? 0.5;
  for (let i = 0; i < count; i++) {
    const pickTech = (mix.techOnly === true) ? true : rnd() < techWeight;
    if (pickTech) {
      const spec = techAllowed[Math.floor(rnd() * techAllowed.length)];
      out.push(techSpecToQuestion(spec, rnd));
    } else {
      const m = mcqAllowed[Math.floor(rnd() * mcqAllowed.length)];
      out.push({
        type: "mcq",
        title: m.q,
        subtitle: m.subtitle,
        options: m.options,
        answer: m.answer,
        explanation: m.explanation,
        difficulty: m.difficulty,
        meta: { domain: "mcq" }
      });
    }
  }
  return out;
}

/**
 * Build by track.
 * Tracks:
 *  - "beginner-tech" | "intermediate-tech" | "advanced-tech"
 *  - "fundamentals" | "macro" | "risk"
 *  - "mixed-beginner" | "mixed-intermediate" | "mixed-advanced"
 */
export function buildQuizByTrack(track = "mixed-beginner", count = 50, seed = 20251028) {
  const diffs = {
    "beginner-tech":       { tech:1, mcq:0, difficulties:["beginner"], techOnly:true },
    "intermediate-tech":   { tech:1, mcq:0, difficulties:["intermediate"], techOnly:true },
    "advanced-tech":       { tech:1, mcq:0, difficulties:["advanced"], techOnly:true },
    "fundamentals":        { tech:0, mcq:1, difficulties:["beginner","intermediate","advanced"] },
    "macro":               { tech:0, mcq:1, difficulties:["beginner","intermediate","advanced"] },
    "risk":                { tech:0, mcq:1, difficulties:["beginner","intermediate","advanced"] },
    "mixed-beginner":      { tech:0.55, mcq:0.45, difficulties:["beginner"] },
    "mixed-intermediate":  { tech:0.55, mcq:0.45, difficulties:["intermediate"] },
    "mixed-advanced":      { tech:0.55, mcq:0.45, difficulties:["advanced"] },
  }[track] || { tech:0.55, mcq:0.45, difficulties:["beginner","intermediate","advanced"] };

  return buildQuizBank(count, seed, diffs);
}

// Ready-made set you can plug in immediately (200 items; ~55% tech / 45% mcq)
export const QUIZ_PREBUILT_200 = buildQuizBank(200, 20251028, { tech: 0.55, mcq: 0.45 });

// Re-shuffle deterministically without changing content variety
export const reshuffle = (arr, seed = 1) => {
  const rnd = seededRng(seed);
  return [...arr].sort(() => (rnd() - 0.5));
};

// ---------------------------------------------------------------------------
// Default export (so `import quizBank from "../lib/quizBank"` works)
// ---------------------------------------------------------------------------
export default {
  seriesFromAnchors,
  buildQuizBank,
  buildQuizByTrack,
  reshuffle,
  QUIZ_PREBUILT_200,
  fullTechCatalog
};
