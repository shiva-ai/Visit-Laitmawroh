"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  BarChart3,
  ChevronRight,
  FileSpreadsheet,
  HelpCircle,
  LockKeyhole,
  PackageCheck,
  RotateCcw,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { INVENTORY_WORKBOOK_URL } from "@/lib/site";

const styles = new Proxy(
  {} as Record<string, string>,
  { get: (_target, key) => (typeof key === "string" ? key : "") },
);

type Sku = "CH-50" | "PK-200" | "JM-200";
type Method = "naive" | "sma3" | "wma" | "ses" | "holt" | "linear";
type JanuaryForecast = {
  actual: number;
  method: Method;
  forecast: number;
};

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

type InventoryPolicy = {
  q: number;
  ss: number;
  rop: number;
  batchesPerYear: number;
  daysToSellBatch: number;
  shelfLifeFeasible: boolean;
  annualOrderingCost: number;
  annualCycleStockHolding: number;
  annualSafetyStockHolding: number;
  totalAnnualCost: number;
  averageInventory: number;
  averageInventoryValue: number;
  inventoryTurns: number;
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

  function makePolicy(
    qValue: number,
    safetyStockValue: number,
    reorderPointValue: number,
  ): InventoryPolicy {
    const q = Math.round(qValue);
    const safetyStock = Math.round(safetyStockValue);
    const reorderPoint = Math.round(reorderPointValue);
    const batchesPerYear = annual / q;
    const daysToSellBatch = q / daily;
    const annualOrderingCost = Math.round(batchesPerYear * product.setup);
    const annualCycleStockHolding = Math.round((q / 2) * holding);
    const annualSafetyStockHolding = Math.round(safetyStock * holding);
    const averageInventory = q / 2 + safetyStock;
    const totalAnnualCost = Math.round(
      (annual / q) * product.setup + averageInventory * holding,
    );

    return {
      q,
      ss: safetyStock,
      rop: reorderPoint,
      batchesPerYear,
      daysToSellBatch,
      shelfLifeFeasible: daysToSellBatch <= 0.5 * product.shelf,
      annualOrderingCost,
      annualCycleStockHolding,
      annualSafetyStockHolding,
      totalAnnualCost,
      averageInventory,
      averageInventoryValue: Math.round(averageInventory * product.cost),
      inventoryTurns: annual / averageInventory,
    };
  }

  const baseline = makePolicy(eoq, baselineSs, baselineRop);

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
    monthlyStdDev: sd,
    holdingCostPerUnit: holding,
    baseline,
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
  const [decemberSales, setDecemberSales] = useState<Record<Sku, string>>({
    "CH-50": "",
    "PK-200": "",
    "JM-200": "",
  });
  const [januaryForecasts, setJanuaryForecasts] =
    useState<Record<Sku, JanuaryForecast> | null>(null);
  const [status, setStatus] = useState("");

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

  function calculateJanuaryForecast(event: FormEvent) {
    event.preventDefault();
    const actuals = {
      "CH-50": Number(decemberSales["CH-50"]),
      "PK-200": Number(decemberSales["PK-200"]),
      "JM-200": Number(decemberSales["JM-200"]),
    };
    if (
      productSkus.some(
        (sku) =>
          decemberSales[sku].trim() === "" ||
          !Number.isInteger(actuals[sku]) ||
          actuals[sku] < 0,
      )
    ) {
      setStatus("Enter a non-negative whole-number sales value for all three products.");
      return;
    }

    const hasDecemberSales = months[months.length - 1] === "Dec-26";
    const updatedSeries = (sku: Sku) =>
      hasDecemberSales
        ? [...series[sku].slice(0, -1), actuals[sku]]
        : [...series[sku], actuals[sku]];
    const nextSeries: Record<Sku, number[]> = {
      "CH-50": updatedSeries("CH-50"),
      "PK-200": updatedSeries("PK-200"),
      "JM-200": updatedSeries("JM-200"),
    };
    const forecastFor = (sku: Sku): JanuaryForecast => {
      const evaluation = evaluateProduct(
        PRODUCTS[sku],
        nextSeries[sku],
        alpha,
        beta,
      );
      return {
        actual: actuals[sku],
        method: evaluation.winner.method,
        forecast: Math.round(evaluation.winnerForecast),
      };
    };

    setSeries(nextSeries);
    if (!hasDecemberSales) {
      setMonths((current) => [...current, "Dec-26"]);
    }
    setJanuaryForecasts({
      "CH-50": forecastFor("CH-50"),
      "PK-200": forecastFor("PK-200"),
      "JM-200": forecastFor("JM-200"),
    });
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
    setDecemberSales({ "CH-50": "", "PK-200": "", "JM-200": "" });
    setJanuaryForecasts(null);
    setStatus("");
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
  const productSkus = Object.keys(PRODUCTS) as Sku[];
  const formatMoney = (value: number) => `₹${value.toLocaleString("en-IN")}`;
  const formatUnitMoney = (value: number) =>
    `₹${value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const inputRows: { label: string; values: Record<Sku, string> }[] = [
    { label: "Annual demand (units)", values: { "CH-50": evaluations["CH-50"].annual.toLocaleString("en-IN"), "PK-200": evaluations["PK-200"].annual.toLocaleString("en-IN"), "JM-200": evaluations["JM-200"].annual.toLocaleString("en-IN") } },
    { label: "Daily demand (units/day)", values: { "CH-50": evaluations["CH-50"].daily.toFixed(2), "PK-200": evaluations["PK-200"].daily.toFixed(2), "JM-200": evaluations["JM-200"].daily.toFixed(2) } },
    { label: "Ordering / setup cost per batch (₹)", values: { "CH-50": formatMoney(PRODUCTS["CH-50"].setup), "PK-200": formatMoney(PRODUCTS["PK-200"].setup), "JM-200": formatMoney(PRODUCTS["JM-200"].setup) } },
    { label: "Unit production cost (₹)", values: { "CH-50": formatUnitMoney(PRODUCTS["CH-50"].cost), "PK-200": formatUnitMoney(PRODUCTS["PK-200"].cost), "JM-200": formatUnitMoney(PRODUCTS["JM-200"].cost) } },
    { label: "Holding cost per unit per year (₹)", values: { "CH-50": formatUnitMoney(evaluations["CH-50"].holdingCostPerUnit), "PK-200": formatUnitMoney(evaluations["PK-200"].holdingCostPerUnit), "JM-200": formatUnitMoney(evaluations["JM-200"].holdingCostPerUnit) } },
    { label: "Lead time (days)", values: { "CH-50": "7", "PK-200": "10", "JM-200": "10" } },
    { label: "Shelf life (days)", values: { "CH-50": "90", "PK-200": "180", "JM-200": "180" } },
    { label: "Service level Z (95%)", values: { "CH-50": "1.65", "PK-200": "1.65", "JM-200": "1.65" } },
    { label: "Std. dev. of monthly demand (units)", values: { "CH-50": evaluations["CH-50"].monthlyStdDev.toFixed(2), "PK-200": evaluations["PK-200"].monthlyStdDev.toFixed(2), "JM-200": evaluations["JM-200"].monthlyStdDev.toFixed(2) } },
    { label: "RMSE of selected forecast (units/month)", values: { "CH-50": evaluations["CH-50"].winner.rmse.toFixed(2), "PK-200": evaluations["PK-200"].winner.rmse.toFixed(2), "JM-200": evaluations["JM-200"].winner.rmse.toFixed(2) } },
    { label: "Max share of shelf life a batch may take to sell", values: { "CH-50": "50%", "PK-200": "50%", "JM-200": "50%" } },
    { label: "Periodic review interval T (days)", values: { "CH-50": "30", "PK-200": "30", "JM-200": "30" } },
    { label: "Opening stock (units)", values: { "CH-50": PRODUCTS["CH-50"].opening.toLocaleString("en-IN"), "PK-200": PRODUCTS["PK-200"].opening.toLocaleString("en-IN"), "JM-200": PRODUCTS["JM-200"].opening.toLocaleString("en-IN") } },
  ];
  const baselinePolicyRows: {
    label: string;
    value: (policy: InventoryPolicy) => string;
  }[] = [
    { label: "Batch size Q (units)", value: (policy) => policy.q.toLocaleString("en-IN") },
    { label: "Safety stock (units)", value: (policy) => policy.ss.toLocaleString("en-IN") },
    { label: "Reorder point (units)", value: (policy) => policy.rop.toLocaleString("en-IN") },
    { label: "Batches per year", value: (policy) => policy.batchesPerYear.toFixed(1) },
    { label: "Days to sell one batch", value: (policy) => policy.daysToSellBatch.toFixed(1) },
    { label: "Shelf-life feasible?", value: (policy) => policy.shelfLifeFeasible ? "Yes" : "No" },
    { label: "Annual ordering / setup cost (₹)", value: (policy) => formatMoney(policy.annualOrderingCost) },
    { label: "Annual cycle-stock holding cost (₹)", value: (policy) => formatMoney(policy.annualCycleStockHolding) },
    { label: "Annual safety-stock holding cost (₹)", value: (policy) => formatMoney(policy.annualSafetyStockHolding) },
    { label: "Total annual inventory cost (₹)", value: (policy) => formatMoney(policy.totalAnnualCost) },
    { label: "Average inventory (units)", value: (policy) => Math.round(policy.averageInventory).toLocaleString("en-IN") },
    { label: "Average inventory value (₹)", value: (policy) => formatMoney(policy.averageInventoryValue) },
    { label: "Inventory turns per year", value: (policy) => policy.inventoryTurns.toFixed(1) },
  ];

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
            </div>
            <div className={styles.actions}>
              <a
                className={styles.workbookButton}
                href={INVENTORY_WORKBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FileSpreadsheet size={15} aria-hidden="true" />
                Inventory Management Workbook
              </a>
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
            <svg className={styles.salesChart} viewBox={`0 0 ${chartWidth} ${chartHeight}`} role="img" aria-label="Sales history for all products">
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
            <div className={styles.stockProductButtons} role="group" aria-label="Choose a product for its stock policy">
              {productSkus.map((sku) => (
                <button
                  type="button"
                  key={sku}
                  aria-pressed={activeSku === sku}
                  onClick={() => selectSku(sku)}
                >
                  {sku === "CH-50" ? "Potato chips" : sku === "PK-200" ? "Pickle" : "Jam"}
                </button>
              ))}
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

        <section className={styles.policySection}>
          <div className={styles.cardHeading}>
            <div>
              <h2>Inventory Policy</h2>
              <p>Workbook inputs and baseline EOQ policy for all three products</p>
            </div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardHeading}>
              <h3>Inventory policy summary</h3>
            </div>
            <div className={styles.tableScroll}>
              <table>
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Product</th>
                    <th>Annual Demand, latest 12 months (units)</th>
                    <th>Daily Demand</th>
                    <th>Unit Cost (₹)</th>
                    <th>Annual Holding Cost/unit (₹)</th>
                    <th>Order/Setup Cost (₹)</th>
                    <th>EOQ (units)</th>
                    <th>Safety Stock (units)</th>
                    <th>Reorder Point (units)</th>
                    <th>Opening Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {productSkus.map((sku) => {
                    const product = PRODUCTS[sku];
                    const evaluation = evaluations[sku];
                    return (
                      <tr key={sku}>
                        <td><strong className={styles.primaryText}>{sku}</strong></td>
                        <td>{isHindi ? product.nameHi : product.name}</td>
                        <td>{evaluation.annual.toLocaleString("en-IN")}</td>
                        <td>{evaluation.daily.toFixed(1)}</td>
                        <td>{product.cost.toFixed(1)}</td>
                        <td>{evaluation.holdingCostPerUnit.toFixed(1)}</td>
                        <td>{product.setup.toFixed(1)}</td>
                        <td>{evaluation.baseline.q.toFixed(1)}</td>
                        <td>{evaluation.baseline.ss.toFixed(1)}</td>
                        <td>{evaluation.baseline.rop.toFixed(1)}</td>
                        <td>{product.opening}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardHeading}>
              <h3>Inputs</h3>
            </div>
            <div className={styles.tableScroll}>
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    {productSkus.map((sku) => (
                      <th key={sku}>{sku} · {isHindi ? PRODUCTS[sku].nameHi : PRODUCTS[sku].name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {inputRows.map((row) => (
                    <tr key={row.label}>
                      <td>{row.label}</td>
                      {productSkus.map((sku) => <td key={sku}>{row.values[sku]}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardHeading}>
              <h3>Baseline policy</h3>
            </div>
            <div className={styles.tableScroll}>
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    {productSkus.map((sku) => (
                      <th key={sku}>{sku} · {isHindi ? PRODUCTS[sku].nameHi : PRODUCTS[sku].name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {baselinePolicyRows.map((row) => (
                    <tr key={row.label} className={row.label.startsWith("Total annual") ? styles.policyTotal : ""}>
                      <td>{row.label}</td>
                      {productSkus.map((sku) => (
                        <td key={sku}>{row.value(evaluations[sku].baseline)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className={`${styles.card} ${styles.entryCard}`}>
          <div>
            <h2>Enter December 2026 sales</h2>
            <p>
              Enter actual units sold for all three products to calculate
              January 2027 forecasts. Values update on this page only and
              aren&apos;t saved to the backend.
            </p>
          </div>
          <form onSubmit={calculateJanuaryForecast}>
            <div className={styles.salesInputs}>
              {productSkus.map((sku) => (
                <label key={sku}>
                  {sku === "CH-50"
                    ? "Potato chips (50 g pack)"
                    : sku === "PK-200"
                      ? "Pickle (200 g jar)"
                      : "Jam (200 g jar)"}
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    inputMode="numeric"
                    placeholder="Units sold"
                    value={decemberSales[sku]}
                    onChange={(event) => {
                      setDecemberSales((current) => ({
                        ...current,
                        [sku]: event.target.value,
                      }));
                      setJanuaryForecasts(null);
                      setStatus("");
                    }}
                  />
                </label>
              ))}
            </div>
            <div className={styles.entryActions}>
              <button type="submit" className={styles.saveButton}>
                <BarChart3 size={16} /> Calculate Jan-27 forecast
              </button>
              <button type="button" onClick={resetData}><RotateCcw size={15} /> Reset</button>
            </div>
            {status && <div className={styles.entryStatus} role="status">{status}</div>}
          </form>
          {januaryForecasts && (
            <>
              <h2>January 2027 forecast</h2>
              <div className={styles.tableScroll}>
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Dec-26 actual sales (units)</th>
                      <th>Winning method</th>
                      <th>Jan-27 forecast (units)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productSkus.map((sku) => (
                      <tr key={sku}>
                        <td>
                          <strong className={styles.primaryText}>{sku}</strong>
                          {" — "}
                          {sku === "CH-50"
                            ? "Potato chips (50 g pack)"
                            : sku === "PK-200"
                              ? "Pickle (200 g jar)"
                              : "Jam (200 g jar)"}
                        </td>
                        <td>{januaryForecasts[sku].actual.toLocaleString("en-IN")}</td>
                        <td>{METHOD_NAMES[januaryForecasts[sku].method]}</td>
                        <td><strong>{januaryForecasts[sku].forecast.toLocaleString("en-IN")}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
