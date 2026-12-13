"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  BarChart3,
  ChevronRight,
  HelpCircle,
  LockKeyhole,
  PackageCheck,
  RotateCcw,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UploadCloud,
} from "lucide-react";

const styles = new Proxy(
  {} as Record<string, string>,
  { get: (_target, key) => (typeof key === "string" ? key : "") },
);

type Sku = "CH-50" | "PK-200" | "JM-200";
type Method = "naive" | "sma3" | "wma" | "ses" | "holt" | "linear";

type Product = {
  sku: Sku;
  name: string;
  nameHi: string;
  unit: string;
  unitHi: string;
  series: number[];
  price: number;
  cost: number;
  setup: number;
  lead: number;
  shelf: number;
  opening: number;
};

const BASE_MONTHS = [
  "Dec-25",
  "Jan-26",
  "Feb-26",
  "Mar-26",
  "Apr-26",
  "May-26",
  "Jun-26",
  "Jul-26",
  "Aug-26",
  "Sep-26",
  "Oct-26",
  "Nov-26",
];

const PRODUCTS: Record<Sku, Product> = {
  "CH-50": {
    sku: "CH-50",
    name: "Chips (50 g pack)",
    nameHi: "चिप्स (50 ग्राम पैक)",
    unit: "packs",
    unitHi: "पैक",
    series: [185, 198, 210, 225, 240, 255, 270, 285, 300, 290, 275, 310],
    price: 30,
    cost: 18,
    setup: 250,
    lead: 7,
    shelf: 90,
    opening: 120,
  },
  "PK-200": {
    sku: "PK-200",
    name: "Pickle (200 g jar)",
    nameHi: "अचार (200 ग्राम जार)",
    unit: "jars",
    unitHi: "जार",
    series: [65, 68, 72, 75, 82, 88, 95, 102, 110, 105, 98, 115],
    price: 80,
    cost: 48,
    setup: 300,
    lead: 10,
    shelf: 180,
    opening: 65,
  },
  "JM-200": {
    sku: "JM-200",
    name: "Jam (200 g jar)",
    nameHi: "जैम (200 ग्राम जार)",
    unit: "jars",
    unitHi: "जार",
    series: [58, 62, 65, 70, 74, 80, 86, 92, 98, 94, 90, 102],
    price: 70,
    cost: 42,
    setup: 300,
    lead: 10,
    shelf: 180,
    opening: 55,
  },
};

const METHOD_NAMES: Record<Method, string> = {
  naive: "Naive (Last Month)",
  sma3: "3-Mo Average",
  wma: "Weighted Avg",
  ses: "Exp. Smoothing",
  holt: "Holt Trend",
  linear: "Linear Trend",
};

function forecastAll(series: number[], alpha = 0.5, beta = 0.3) {
  const n = series.length;
  const naive = series[n - 1];
  const sma3 = (series[n - 1] + series[n - 2] + series[n - 3]) / 3;
  const wma =
    0.5 * series[n - 1] + 0.3 * series[n - 2] + 0.2 * series[n - 3];

  let ses = series[0];
  for (let i = 1; i < n; i++) {
    ses = alpha * series[i] + (1 - alpha) * ses;
  }

  let level = series[0];
  let trend = series[1] - series[0];
  for (let i = 1; i < n; i++) {
    const previousLevel = level;
    level = alpha * series[i] + (1 - alpha) * (level + trend);
    trend = beta * (level - previousLevel) + (1 - beta) * trend;
  }

  let sx = 0;
  let sy = 0;
  let sxx = 0;
  let sxy = 0;
  for (let i = 0; i < n; i++) {
    sx += i;
    sy += series[i];
    sxx += i * i;
    sxy += i * series[i];
  }
  const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  const linear = (sy - slope * sx) / n + slope * n;

  return { naive, sma3, wma, ses, holt: level + trend, linear };
}

function evaluateProduct(product: Product, series: number[], alpha: number, beta: number) {
  const methods: Method[] = ["naive", "sma3", "wma", "ses", "holt", "linear"];
  const metrics = methods.map((method) => {
    let absPct = 0;
    let squared = 0;
    let count = 0;
    for (let t = 3; t < series.length; t++) {
      const forecast = forecastAll(series.slice(0, t), 0.5, 0.3)[method];
      const actual = series[t];
      absPct += Math.abs(actual - forecast) / actual;
      squared += (actual - forecast) ** 2;
      count++;
    }
    return {
      method,
      mape: (100 * absPct) / count,
      rmse: Math.sqrt(squared / count),
    };
  }).sort((a, b) => a.mape - b.mape);

  const winner = metrics[0];
  const nextForecast = forecastAll(series, alpha, beta);
  const winnerForecast = nextForecast[winner.method];
  const annual = series.slice(-12).reduce((sum, value) => sum + value, 0);
  const daily = annual / 360;
  const holding = 0.2 * product.cost;
  const eoq = Math.sqrt((2 * annual * product.setup) / holding);
  const mean = annual / 12;
  const sd = Math.sqrt(
    series.slice(-12).reduce((sum, value) => sum + (value - mean) ** 2, 0) /
      11,
  );
  const baselineSs = 1.65 * sd * Math.sqrt(product.lead / 30);
  const baselineRop = daily * product.lead + baselineSs;
  const baselineCost =
    (annual / eoq) * product.setup +
    (eoq / 2 + baselineSs) * holding;
  const maxBatch = 0.5 * product.shelf * daily;
  const optimisedQ = Math.min(eoq, maxBatch);
  const optimisedSs =
    1.65 * winner.rmse * Math.sqrt(product.lead / 30);
  const optimisedRop = daily * product.lead + optimisedSs;
  const optimisedCost =
    (annual / optimisedQ) * product.setup +
    (optimisedQ / 2 + optimisedSs) * holding;

  const grid: { a: number; b: number; mape: number }[][] = [];
  let bestHolt = { a: 0.5, b: 0.3, mape: Number.POSITIVE_INFINITY };
  for (let ai = 1; ai <= 9; ai++) {
    const row: { a: number; b: number; mape: number }[] = [];
    for (let bi = 1; bi <= 9; bi++) {
      const a = ai / 10;
      const b = bi / 10;
      let sum = 0;
      let count = 0;
      for (let t = 3; t < series.length; t++) {
        const forecast = forecastAll(series.slice(0, t), a, b).holt;
        sum += Math.abs(series[t] - forecast) / series[t];
        count++;
      }
      const mape = (100 * sum) / count;
      row.push({ a, b, mape });
      if (mape < bestHolt.mape) bestHolt = { a, b, mape };
    }
    grid.push(row);
  }

  return {
    metrics,
    winner,
    nextForecast,
    winnerForecast,
    annual,
    daily,
    baseline: {
      q: Math.round(eoq),
      ss: Math.round(baselineSs),
      rop: Math.round(baselineRop),
      cost: Math.round(baselineCost),
      days: eoq / daily,
    },
    optimised: {
      q: Math.round(optimisedQ),
      ss: Math.round(optimisedSs),
      rop: Math.round(optimisedRop),
      cost: Math.round(optimisedCost),
      savings: Math.max(0, Math.round(baselineCost - optimisedCost)),
    },
    grid,
    bestHolt,
  };
}

export function DemandInventoryInsights() {
  const [activeSku, setActiveSku] = useState<Sku>("CH-50");
  const [isHindi, setIsHindi] = useState(false);
  const [liteMode, setLiteMode] = useState(false);
  const [alpha, setAlpha] = useState(0.5);
  const [beta, setBeta] = useState(0.3);
  const [series, setSeries] = useState<Record<Sku, number[]>>({
    "CH-50": [...PRODUCTS["CH-50"].series],
    "PK-200": [...PRODUCTS["PK-200"].series],
    "JM-200": [...PRODUCTS["JM-200"].series],
  });
  const [stock, setStock] = useState<Record<Sku, number>>({
    "CH-50": PRODUCTS["CH-50"].opening,
    "PK-200": PRODUCTS["PK-200"].opening,
    "JM-200": PRODUCTS["JM-200"].opening,
  });
  const [months, setMonths] = useState([...BASE_MONTHS]);
  const [entryMonth, setEntryMonth] = useState("Dec-26");
  const [entryUnits, setEntryUnits] = useState("");
  const [status, setStatus] = useState("");
  const [hasRealEdits, setHasRealEdits] = useState(false);

  const evaluations = useMemo(
    () =>
      Object.fromEntries(
        (Object.keys(PRODUCTS) as Sku[]).map((sku) => [
          sku,
          evaluateProduct(PRODUCTS[sku], series[sku], alpha, beta),
        ]),
      ) as Record<Sku, ReturnType<typeof evaluateProduct>>,
    [alpha, beta, series],
  );

  const activeProduct = PRODUCTS[activeSku];
  const active = evaluations[activeSku];
  const isOrderNow = stock[activeSku] <= active.baseline.rop;
  const daysCover = Math.floor(stock[activeSku] / active.daily);

  function selectSku(sku: Sku) {
    setActiveSku(sku);
  }

  function saveEntry(event: FormEvent) {
    event.preventDefault();
    const units = Number.parseInt(entryUnits, 10);
    if (!Number.isFinite(units) || units < 0) return;
    setSeries((current) => ({
      ...current,
      [activeSku]: [...current[activeSku], units],
    }));
    setMonths((current) => [...current, entryMonth.trim() || "Dec-26"]);
    setHasRealEdits(true);
    setStatus(`Updated ${units} units for ${activeSku} (${entryMonth || "Dec-26"}).`);
    setEntryUnits("");
  }

  function resetData() {
    setSeries({
      "CH-50": [...PRODUCTS["CH-50"].series],
      "PK-200": [...PRODUCTS["PK-200"].series],
      "JM-200": [...PRODUCTS["JM-200"].series],
    });
    setStock({
      "CH-50": PRODUCTS["CH-50"].opening,
      "PK-200": PRODUCTS["PK-200"].opening,
      "JM-200": PRODUCTS["JM-200"].opening,
    });
    setMonths([...BASE_MONTHS]);
    setStatus("");
    setHasRealEdits(false);
  }

  const allValues = [
    ...series["CH-50"],
    ...series["PK-200"],
    ...series["JM-200"],
  ];
  const chartMax = Math.ceil(Math.max(...allValues) * 1.08);
  const chartWidth = 620;
  const chartHeight = 220;
  const chartLeft = 38;
  const chartRight = 20;
  const chartTop = 16;
  const chartBottom = 28;
  const xAt = (index: number) =>
    chartLeft +
    (index / Math.max(1, series["CH-50"].length - 1)) *
      (chartWidth - chartLeft - chartRight);
  const yAt = (value: number) =>
    chartTop +
    (1 - value / chartMax) * (chartHeight - chartTop - chartBottom);
  const pointsFor = (values: number[]) =>
    values.map((value, index) => `${xAt(index)},${yAt(value)}`).join(" ");

  const minHolt = Math.min(...active.grid.flat().map((cell) => cell.mape));
  const maxHolt = Math.max(...active.grid.flat().map((cell) => cell.mape));

  return (
    <main
      id="main-content"
      className={`${styles.page} ${liteMode ? styles.lite : ""}`}
    >
      <div className={styles.shell}>
        <header className={styles.header}>
          <div className={styles.topRow}>
            <div className={styles.badges}>
              <span className={styles.ownerBadge}>
                <LockKeyhole size={14} /> Owner only • /admin/insights
              </span>
              <span className={styles.seedBadge}>
                <Sparkles size={14} />
                {hasRealEdits
                  ? "Sales entries updated in this session."
                  : "Illustrative data. Replace with real sales."}
              </span>
            </div>
            <div className={styles.actions}>
              <button type="button" onClick={() => setIsHindi((value) => !value)}>
                {isHindi ? "हिं / EN" : "EN / हिं"}
              </button>
              <button
                type="button"
                aria-pressed={liteMode}
                onClick={() => setLiteMode((value) => !value)}
              >
                Lite mode
              </button>
            </div>
          </div>
          <div className={styles.titleRow}>
            <div>
              <h1>{isHindi ? "मांग और इन्वेंटरी जानकारी" : "Demand & Inventory Insights"}</h1>
              <p>
                Plain-English forecast for next month, best method per product,
                and exactly when to reorder.
              </p>
            </div>
            <span className={styles.monthBadge}>Dec-26 forecast</span>
          </div>
        </header>

        <section className={styles.assumptions}>
          <BarChart3 size={18} />
          <div>
            <strong>Planning assumptions:</strong>
            <span>
              30 days/month; batch production; no planned backorders; demand is
              approximately independent for safety-stock calculation.
            </span>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeading}>
            <h2>Product catalog &amp; unit economics</h2>
            <span>Prices, costs, lead time &amp; shelf life</span>
          </div>
          <div className={styles.tableCard}>
            <table>
              <thead>
                <tr>
                  <th>SKU &amp; Product</th>
                  <th>Selling price</th>
                  <th>Unit cost</th>
                  <th>Setup cost</th>
                  <th>Lead time</th>
                  <th>Shelf life</th>
                  <th>Opening stock</th>
                  <th>Holding rate</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(PRODUCTS) as Sku[]).map((sku) => {
                  const product = PRODUCTS[sku];
                  return (
                    <tr key={sku}>
                      <td><strong className={styles.primaryText}>{sku}</strong> {isHindi ? product.nameHi : product.name}</td>
                      <td>₹{product.price}</td>
                      <td>₹{product.cost}</td>
                      <td>₹{product.setup}</td>
                      <td>{product.lead} days</td>
                      <td>{product.shelf} days</td>
                      <td>{product.opening}</td>
                      <td>20%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <div className={styles.methodsNote}>
          <Sparkles size={18} />
          Six methods compared (Naive, 3-month SMA, WMA 50/30/20, simple
          exponential smoothing, Holt trend, and linear trend). Best method
          is selected by lowest MAPE.
        </div>

        <section className={styles.section}>
          <h2>Next month at a glance</h2>
          <div className={styles.heroGrid}>
            {(Object.keys(PRODUCTS) as Sku[]).map((sku) => {
              const product = PRODUCTS[sku];
              const evaluation = evaluations[sku];
              const forecast = Math.round(evaluation.winnerForecast);
              const last = series[sku][series[sku].length - 1];
              const pct = ((forecast - last) / last) * 100;
              const isUp = pct >= 0;
              return (
                <button
                  type="button"
                  key={sku}
                  className={`${styles.heroCard} ${sku === activeSku ? styles.activeCard : ""}`}
                  onClick={() => selectSku(sku)}
                >
                  <div>
                    <span>{sku}</span>
                    <h3>{isHindi ? product.nameHi : product.name}</h3>
                    <div className={styles.heroMetric}>
                      <strong>{forecast}</strong>
                      <span className={isUp ? styles.up : styles.down}>
                        {isUp ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                        {isUp ? "+" : ""}{pct.toFixed(1)}%
                      </span>
                    </div>
                    <small>
                      {METHOD_NAMES[evaluation.winner.method]} •{" "}
                      {evaluation.winner.mape.toFixed(2)}% MAPE
                    </small>
                  </div>
                  <ChevronRight size={22} />
                </button>
              );
            })}
          </div>
        </section>

        <div className={styles.tabs} role="tablist" aria-label="Products">
          {(Object.keys(PRODUCTS) as Sku[]).map((sku) => (
            <button
              type="button"
              role="tab"
              key={sku}
              aria-selected={activeSku === sku}
              onClick={() => selectSku(sku)}
              className={activeSku === sku ? styles.activeTab : ""}
            >
              {isHindi
                ? `${PRODUCTS[sku].nameHi} (${sku})`
                : `${PRODUCTS[sku].name} (${sku})`}
            </button>
          ))}
        </div>

        <div className={styles.midGrid}>
          <section className={styles.card}>
            <div className={styles.cardHeading}>
              <div>
                <h2>Sales history (3 products)</h2>
                <p>Actual monthly units sold from Dec-25 to Nov-26</p>
              </div>
              <div className={styles.legend}>
                <span><i className={styles.chips} /> Chips</span>
                <span><i className={styles.pickle} /> Pickle</span>
                <span><i className={styles.jam} /> Jam</span>
              </div>
            </div>
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} role="img" aria-label="Sales history for all products">
              {[0, chartMax / 2, chartMax].map((value) => (
                <g key={value}>
                  <line x1={chartLeft} y1={yAt(value)} x2={chartWidth - chartRight} y2={yAt(value)} className={styles.gridLine} />
                  <text x="4" y={yAt(value) + 4} className={styles.axisText}>{Math.round(value)}</text>
                </g>
              ))}
              <polyline points={pointsFor(series["CH-50"])} className={`${styles.chartLine} ${styles.chipsLine}`} />
              <polyline points={pointsFor(series["PK-200"])} className={`${styles.chartLine} ${styles.pickleLine}`} />
              <polyline points={pointsFor(series["JM-200"])} className={`${styles.chartLine} ${styles.jamLine}`} />
              <text x={chartLeft} y={chartHeight - 6} className={styles.axisText}>{months[0]}</text>
              <text x={xAt(months.length - 1) - 34} y={chartHeight - 6} className={styles.axisText}>{months[months.length - 1]}</text>
            </svg>
          </section>

          <section className={styles.card}>
            <div className={styles.cardHeading}>
              <div>
                <h2>Method showdown</h2>
                <p>Tested on Mar-26 to Nov-26 • lowest error wins</p>
              </div>
              <button type="button" className={styles.helpButton} title="MAPE is the average percentage error — lower is better">
                MAPE <HelpCircle size={14} />
              </button>
            </div>
            <div className={styles.methodBars}>
              {active.metrics.map((metric) => {
                const max = Math.max(...active.metrics.map((item) => item.mape));
                const winner = metric.method === active.winner.method;
                return (
                  <div key={metric.method}>
                    <div className={styles.barLabel}>
                      <span>{METHOD_NAMES[metric.method]} {winner && <b>Best fit</b>}</span>
                      <strong>{metric.mape.toFixed(2)}%</strong>
                    </div>
                    <div className={styles.barTrack}>
                      <div
                        className={winner ? styles.winnerBar : styles.regularBar}
                        style={{ width: `${Math.max(12, (metric.mape / max) * 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <section className={styles.card}>
          <div className={styles.cardHeading}>
            <div>
              <h2>Forecasts for all 3 products</h2>
              <p>Next-month summary &amp; rolling one-month-ahead breakdown</p>
            </div>
          </div>
          <div className={styles.tableScroll}>
            <table>
              <thead>
                <tr>
                  <th>SKU &amp; Product</th>
                  <th>Naive</th><th>SMA-3</th><th>WMA</th><th>SES</th><th>Holt</th><th>Linear</th><th>Winner</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(PRODUCTS) as Sku[]).map((sku) => {
                  const evaluation = evaluations[sku];
                  const forecast = evaluation.nextForecast;
                  return (
                    <tr key={sku} className={sku === activeSku ? styles.selectedRow : ""}>
                      <td><strong className={styles.primaryText}>{sku}</strong> — {isHindi ? PRODUCTS[sku].nameHi : PRODUCTS[sku].name}</td>
                      <td>{forecast.naive.toFixed(1)}</td>
                      <td>{forecast.sma3.toFixed(1)}</td>
                      <td>{forecast.wma.toFixed(1)}</td>
                      <td>{forecast.ses.toFixed(1)}</td>
                      <td>{forecast.holt.toFixed(1)}</td>
                      <td>{forecast.linear.toFixed(1)}</td>
                      <td><strong>{METHOD_NAMES[evaluation.winner.method]}</strong> • {Math.round(evaluation.winnerForecast)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <div className={styles.midGrid}>
          <section className={styles.card}>
            <div className={styles.cardHeading}>
              <div>
                <h2>Holt smoothing sensitivity</h2>
                <p>Slide α / β to test forecast accuracy</p>
              </div>
            </div>
            <div className={styles.sliders}>
              <label>
                Alpha (α) <strong>{alpha.toFixed(1)}</strong>
                <input type="range" min="0.1" max="0.9" step="0.1" value={alpha} onChange={(event) => setAlpha(Number(event.target.value))} />
              </label>
              <label>
                Beta (β) <strong>{beta.toFixed(1)}</strong>
                <input type="range" min="0.1" max="0.9" step="0.1" value={beta} onChange={(event) => setBeta(Number(event.target.value))} />
              </label>
            </div>
            <div className={styles.heatmap}>
              {active.grid.map((row) =>
                row.map((cell) => {
                  const intensity = (cell.mape - minHolt) / Math.max(0.01, maxHolt - minHolt);
                  const isBest = cell.a === active.bestHolt.a && cell.b === active.bestHolt.b;
                  const isCurrent = cell.a === alpha && cell.b === beta;
                  return (
                    <button
                      type="button"
                      key={`${cell.a}-${cell.b}`}
                      onClick={() => { setAlpha(cell.a); setBeta(cell.b); }}
                      className={`${intensity < 0.25 ? styles.heatLow : intensity < 0.55 ? styles.heatMid : styles.heatHigh} ${isBest ? styles.heatBest : ""} ${isCurrent ? styles.heatCurrent : ""}`}
                      title={`α=${cell.a}, β=${cell.b}, MAPE=${cell.mape.toFixed(2)}%`}
                    >
                      {cell.mape.toFixed(1)}
                    </button>
                  );
                }),
              )}
            </div>
            <p className={styles.bestHolt}>Best Holt: α={active.bestHolt.a}, β={active.bestHolt.b} ({active.bestHolt.mape.toFixed(2)}% MAPE)</p>
          </section>

          <section className={styles.card}>
            <div className={styles.cardHeading}>
              <div>
                <h2>Stock &amp; reorder tank</h2>
                <p>Update stock on hand to check if you need to order</p>
              </div>
            </div>
            <div className={`${styles.stockBanner} ${isOrderNow ? styles.orderNow : styles.stockFine}`}>
              <PackageCheck size={18} />
              {isOrderNow ? "Order now — stock is at or below reorder point" : `You're fine for ${Math.max(0, daysCover)} days`}
            </div>
            <label className={styles.stockInput}>
              <span>Stock on hand</span>
              <input
                type="number"
                min="0"
                value={stock[activeSku]}
                onChange={(event) =>
                  setStock((current) => ({
                    ...current,
                    [activeSku]: Math.max(0, Number(event.target.value) || 0),
                  }))
                }
              />
            </label>
            <div className={styles.tank}>
              <div className={styles.tankLabels}>
                <span>0</span><span>ROP: {active.baseline.rop}</span><span>{Math.max(active.baseline.q, active.baseline.rop * 2)}</span>
              </div>
              <div className={styles.tankTrack}>
                <div
                  className={isOrderNow ? styles.tankCritical : styles.tankSafe}
                  style={{ width: `${Math.min(100, (stock[activeSku] / Math.max(active.baseline.q, active.baseline.rop * 2)) * 100)}%` }}
                />
              </div>
            </div>
            <div className={styles.gaugeGrid}>
              <div><span>Reorder point</span><strong>{active.baseline.rop}</strong><small>{activeProduct.lead}d lead time</small></div>
              <div><span>Safety stock</span><strong>{active.baseline.ss}</strong><small>95% service</small></div>
            </div>
          </section>
        </div>

        <section className={styles.card}>
          <div className={styles.cardHeading}>
            <div>
              <h2>Inventory policy</h2>
              <p>Annual demand, EOQ, safety stock &amp; reorder point across all SKUs</p>
            </div>
          </div>
          <div className={styles.tableScroll}>
            <table>
              <thead>
                <tr>
                  <th>SKU</th><th>Product</th><th>Annual demand</th><th>Daily demand</th><th>Unit cost</th><th>EOQ</th><th>Safety stock</th><th>Reorder point</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(PRODUCTS) as Sku[]).map((sku) => {
                  const evaluation = evaluations[sku];
                  return (
                    <tr key={sku} className={sku === activeSku ? styles.selectedRow : ""}>
                      <td><strong className={styles.primaryText}>{sku}</strong></td>
                      <td>{isHindi ? PRODUCTS[sku].nameHi : PRODUCTS[sku].name}</td>
                      <td>{evaluation.annual}</td>
                      <td>{evaluation.daily.toFixed(1)}</td>
                      <td>₹{PRODUCTS[sku].cost}</td>
                      <td>{evaluation.baseline.q}</td>
                      <td>{evaluation.baseline.ss}</td>
                      <td><strong>{evaluation.baseline.rop}</strong></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <div className={styles.bottomGrid}>
          <section className={styles.policySection}>
            <div className={styles.cardHeading}>
              <div>
                <h2>Baseline vs Optimised</h2>
                <p>Batch capped at 50% of shelf life so stock never spoils</p>
              </div>
            </div>
            <div className={styles.policyGrid}>
              <article className={styles.card}>
                <h3>Baseline (EOQ)</h3>
                <dl>
                  <div><dt>Batch size</dt><dd>{active.baseline.q} units</dd></div>
                  <div><dt>Safety stock</dt><dd>{active.baseline.ss} units</dd></div>
                  <div><dt>Reorder point</dt><dd>{active.baseline.rop} units</dd></div>
                  <div><dt>Days to sell batch</dt><dd>{active.baseline.days.toFixed(1)} days</dd></div>
                  <div><dt>Annual inventory cost</dt><dd>₹{active.baseline.cost.toLocaleString()}</dd></div>
                </dl>
              </article>
              <article className={`${styles.card} ${styles.optimisedCard}`}>
                <div className={styles.optimisedHeading}>
                  <h3>Optimised Policy</h3>
                  {active.optimised.savings > 0 && <span>Saves ₹{active.optimised.savings}/yr</span>}
                </div>
                <dl>
                  <div><dt>Batch size</dt><dd>{active.optimised.q} units</dd></div>
                  <div><dt>Safety stock</dt><dd>{active.optimised.ss} units</dd></div>
                  <div><dt>Reorder point</dt><dd>{active.optimised.rop} units</dd></div>
                  <div><dt>Annual inventory cost</dt><dd>₹{active.optimised.cost.toLocaleString()}</dd></div>
                </dl>
              </article>
            </div>
          </section>

          <section className={`${styles.card} ${styles.entryCard}`}>
            <div>
              <h2>Add this month&apos;s sales</h2>
              <p>Add a new monthly entry and recalculate the forecast.</p>
            </div>
            <form onSubmit={saveEntry}>
              <label>
                Month
                <input value={entryMonth} onChange={(event) => setEntryMonth(event.target.value)} />
              </label>
              <label>
                Actual units sold
                <input type="number" min="0" required placeholder="e.g. 315" value={entryUnits} onChange={(event) => setEntryUnits(event.target.value)} />
              </label>
              <div className={styles.entryActions}>
                <button type="submit" className={styles.saveButton}><UploadCloud size={16} /> Save &amp; Recalculate</button>
                <button type="button" onClick={resetData}><RotateCcw size={15} /> Reset</button>
              </div>
              {status && <div className={styles.entryStatus} role="status">{status}</div>}
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
