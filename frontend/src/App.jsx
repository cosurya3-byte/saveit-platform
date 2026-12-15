import React, { useEffect, useState } from "react";
import {
  TrendingUp, ShieldCheck, PieChart, Layers, Sparkles, Lock, Globe,
  GitFork, Play, RefreshCw, ArrowUpRight, CheckCircle2, Wallet, X, Activity, Plus
} from "lucide-react";

const API_BASE = import.meta.env.VITE_SAVEIT_API_URL || "http://localhost:8010";

const RISK_PROFILES = {
  Conservative: {
    label: "Conservative",
    cashBuffer: 30,
    safetyScore: 94,
    desc: "Keeps 30% safe cash cushion and tighter stop-losses for steady peace of mind.",
  },
  Balanced: {
    label: "Balanced",
    cashBuffer: 15,
    safetyScore: 88,
    desc: "85% invested across top-rated leaders with 15% cash reserve for market dips.",
  },
  Growth: {
    label: "Growth",
    cashBuffer: 5,
    safetyScore: 79,
    desc: "95% deployed into high-momentum leaders to maximize upside during uptrends.",
  },
};

const INITIAL_INSIGHTS = {
  market_weather: {
    mood: "Healthy Uptrend",
    badge: "Good Time to Invest",
    advice: "Market trend is steady and calm. Ideal conditions to stay invested in top-rated large-cap leaders.",
    tone: "emerald",
  },
  portfolio_health: {
    safety_score: 88,
    invested_pct: 85.0,
    cash_buffer_pct: 15.0,
    max_1day_risk_pct: 1.25,
    reward_to_risk_score: 2.35,
    worst_past_dip_pct: -4.8,
  },
  picks: [
    { ticker: "HDFCBANK.NS", clean_name: "HDFCBANK", sector: "Banking & Finance", last_price: 1742.5, allocation_pct: 22.0, allocated_amount: 220000, suggested_qty: 126, expected_5d_gain_pct: 2.45, safety_stop_loss: 1672.0, profit_target: 1875.0, action: "BUY" },
    { ticker: "RELIANCE.NS", clean_name: "RELIANCE", sector: "Energy & Retail", last_price: 1295.4, allocation_pct: 19.0, allocated_amount: 190000, suggested_qty: 146, expected_5d_gain_pct: 2.10, safety_stop_loss: 1244.0, profit_target: 1392.0, action: "BUY" },
    { ticker: "INFY.NS", clean_name: "INFY", sector: "IT Services", last_price: 1885.2, allocation_pct: 17.0, allocated_amount: 170000, suggested_qty: 90, expected_5d_gain_pct: 2.85, safety_stop_loss: 1808.0, profit_target: 2025.0, action: "BUY" },
    { ticker: "M&M.NS", clean_name: "M&M", sector: "Automobiles", last_price: 3045.0, allocation_pct: 14.5, allocated_amount: 145000, suggested_qty: 47, expected_5d_gain_pct: 2.30, safety_stop_loss: 2920.0, profit_target: 3270.0, action: "BUY" },
    { ticker: "BHARTIARTL.NS", clean_name: "BHARTIARTL", sector: "Telecom", last_price: 1640.8, allocation_pct: 12.5, allocated_amount: 125000, suggested_qty: 76, expected_5d_gain_pct: 1.95, safety_stop_loss: 1575.0, profit_target: 1760.0, action: "BUY" },
  ],
  performance_curve: [
    { day: "W1", saveit: 100.0, nifty: 100.0 },
    { day: "W2", saveit: 102.4, nifty: 101.1 },
    { day: "W3", saveit: 104.9, nifty: 101.8 },
    { day: "W4", saveit: 107.8, nifty: 103.0 },
    { day: "W5", saveit: 111.2, nifty: 104.2 },
    { day: "W6", saveit: 114.6, nifty: 105.1 },
  ],
};

function PerformanceAreaChart({ curve }) {
  if (!curve || curve.length < 2) return null;
  const w = 520;
  const h = 165;
  const pad = 22;
  const allVals = curve.flatMap((d) => [d.saveit, d.nifty]);
  const minV = Math.min(...allVals) - 0.5;
  const maxV = Math.max(...allVals) + 0.5;
  const toX = (i) => pad + (i / (curve.length - 1)) * (w - pad * 2);
  const toY = (v) => h - pad - ((v - minV) / (maxV - minV || 1)) * (h - pad * 2);

  const saveitPts = curve.map((d, i) => `${toX(i)},${toY(d.saveit)}`).join(" ");
  const niftyPts = curve.map((d, i) => `${toX(i)},${toY(d.nifty)}`).join(" ");
  const areaPath = `M ${toX(0)},${h - pad} L ${curve.map((d, i) => `${toX(i)},${toY(d.saveit)}`).join(" L ")} L ${toX(curve.length - 1)},${h - pad} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44 overflow-visible">
      <defs>
        <linearGradient id="saveitGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#saveitGrad)" />
      <polyline fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="4 4" points={niftyPts} />
      <polyline fill="none" stroke="#10b981" strokeWidth="3" points={saveitPts} />
      {curve.map((d, i) => (
        <g key={d.day}>
          <circle cx={toX(i)} cy={toY(d.saveit)} r="3.5" fill="#10b981" />
          <text x={toX(i)} y={h - 4} textAnchor="middle" className="fill-slate-400 text-[10px]">{d.day}</text>
        </g>
      ))}
    </svg>
  );
}

function AllocationDonut({ picks, cashPct }) {
  const colors = ["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b", "#ec4899"];
  const radius = 54;
  const circ = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex items-center gap-6">
      <svg width="140" height="140" viewBox="0 0 140 140" className="-rotate-90 shrink-0">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#1e293b" strokeWidth="16" />
        {picks.map((p, idx) => {
          const dash = (p.allocation_pct / 100) * circ;
          const el = (
            <circle
              key={p.ticker}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={colors[idx % colors.length]}
              strokeWidth="16"
              strokeDasharray={`${dash} ${circ - dash}`}
              strokeDashoffset={-offset}
            />
          );
          offset += dash;
          return el;
        })}
      </svg>
      <div className="space-y-1.5 text-xs flex-1">
        {picks.map((p, idx) => (
          <div key={p.ticker} className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-slate-200 font-medium">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: colors[idx % colors.length] }} />
              {p.clean_name}
            </span>
            <span className="font-semibold text-white">{p.allocation_pct}%</span>
          </div>
        ))}
        <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-slate-400">
          <span>Safe Cash Reserve</span>
          <span className="font-semibold text-emerald-400">{cashPct}%</span>
        </div>
      </div>
    </div>
  );
}

function MiniStockSparkline({ points, positive = true }) {
  if (!points || points.length < 2) return null;
  const w = 360;
  const h = 120;
  const pad = 10;
  const minV = Math.min(...points);
  const maxV = Math.max(...points);
  const toX = (i) => pad + (i / (points.length - 1)) * (w - pad * 2);
  const toY = (v) => h - pad - ((v - minV) / (maxV - minV || 1)) * (h - pad * 2);
  const stroke = positive ? "#10b981" : "#f43f5e";
  const pts = points.map((v, i) => `${toX(i)},${toY(v)}`).join(" ");
  const area = `M ${toX(0)},${h - pad} L ${points.map((v, i) => `${toX(i)},${toY(v)}`).join(" L ")} L ${toX(points.length - 1)},${h - pad} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-32">
      <defs>
        <linearGradient id="stockSparkGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#stockSparkGrad)" />
      <polyline fill="none" stroke={stroke} strokeWidth="2.5" points={pts} />
    </svg>
  );
}

export default function App() {
  const [tab, setTab] = useState("portfolio");
  const [portfolio, setPortfolio] = useState(null);
  const [insights, setInsights] = useState(INITIAL_INSIGHTS);
  const [liveQuotes, setLiveQuotes] = useState({});
  const [selectedStock, setSelectedStock] = useState(null);
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState("");

  // Upgrade 2: Custom Watchlist + Risk Comfort Profile
  const [watchlist, setWatchlist] = useState(["HDFCBANK.NS", "RELIANCE.NS", "INFY.NS", "M&M.NS", "BHARTIARTL.NS"]);
  const [newTickerInput, setNewTickerInput] = useState("");
  const [riskComfort, setRiskComfort] = useState("Balanced");

  // Strategy Builder
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState("public");
  const [riskStyle, setRiskStyle] = useState("Balanced");
  const [tickersText, setTickersText] = useState("HDFCBANK.NS, RELIANCE.NS, INFY.NS, M&M.NS, BHARTIARTL.NS");
  const [stopLossPct, setStopLossPct] = useState(4.5);
  const [targetPct, setTargetPct] = useState(9.0);

  // Paper Trading
  const [orderTicker, setOrderTicker] = useState("HDFCBANK.NS");
  const [orderSide, setOrderSide] = useState("BUY");
  const [orderQty, setOrderQty] = useState(10);
  const [orderPrice, setOrderPrice] = useState(1742.5);

  const loadAll = async (customTickers = watchlist) => {
    try {
      const joined = customTickers.join(",");
      const [pRes, iRes, qRes] = await Promise.all([
        fetch(`${API_BASE}/api/saveit/portfolio/1`),
        fetch(`${API_BASE}/api/saveit/ideas/feed?user_id=1`),
        fetch(`${API_BASE}/api/saveit/quotes?tickers=${encodeURIComponent(joined)}`),
      ]);
      if (pRes.ok) setPortfolio(await pRes.json());
      if (iRes.ok) {
        const d = await iRes.json();
        setIdeas(d.strategies || []);
      }
      if (qRes.ok) {
        const qd = await qRes.json();
        setLiveQuotes(qd.quotes || {});
      }
    } catch {
      setBanner("Unable to reach SaveIT server on port 8010.");
    }
  };

  const refreshRecommendations = async (customTickers = watchlist) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/saveit/engine/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tickers: customTickers,
          market: "NSE",
          capital: portfolio?.summary?.total_equity || 1000000,
          lookback_days: 90,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setInsights(data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll(watchlist);
    refreshRecommendations(watchlist);
  }, []);

  const handleAddWatchlistTicker = (e) => {
    e.preventDefault();
    let sym = newTickerInput.trim().toUpperCase();
    if (!sym) return;
    if (!sym.includes(".")) sym = `${sym}.NS`;
    if (watchlist.includes(sym)) {
      setNewTickerInput("");
      return;
    }
    if (watchlist.length >= 5) {
      setBanner("Remove one stock first (up to 5 stocks supported per Smart Basket).");
      return;
    }
    const updated = [...watchlist, sym];
    setWatchlist(updated);
    setNewTickerInput("");
    loadAll(updated);
    refreshRecommendations(updated);
  };

  const handleRemoveWatchlistTicker = (sym) => {
    if (watchlist.length <= 1) return;
    const updated = watchlist.filter((t) => t !== sym);
    setWatchlist(updated);
    loadAll(updated);
    refreshRecommendations(updated);
  };

  // Scale weights dynamically based on selected Risk Comfort Profile (Conservative / Balanced / Growth)
  const activeProfile = RISK_PROFILES[riskComfort] || RISK_PROFILES.Balanced;
  const targetEquityRatio = (100 - activeProfile.cashBuffer) / 100;
  const rawPicks = insights?.picks || [];
  const rawSum = rawPicks.reduce((acc, p) => acc + (p.allocation_pct || 0), 0) || 100;
  const totalCapital = portfolio?.summary?.total_equity || 1000000;

  const adjustedPicks = rawPicks.map((p) => {
    const q = liveQuotes[p.ticker];
    const price = q?.price ?? p.last_price;
    const scaledPct = Number(((p.allocation_pct / rawSum) * (100 - activeProfile.cashBuffer)).toFixed(1));
    const allocAmt = Math.round(totalCapital * (scaledPct / 100));
    const qty = Math.max(1, Math.floor(allocAmt / (price || 1)));
    return {
      ...p,
      last_price: price,
      allocation_pct: scaledPct,
      allocated_amount: allocAmt,
      suggested_qty: qty,
    };
  });

  const handleInvestBasket = async () => {
    if (!adjustedPicks.length) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/saveit/paper/deploy-basket`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: 1,
          picks: adjustedPicks,
          source_module: `${riskComfort} Smart Basket`,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setBanner(`Invested in ${data.orders_filled} stocks (${riskComfort} mode) in your Paper Portfolio!`);
        await loadAll(watchlist);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStrategy = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const tickers = tickersText.split(",").map((t) => t.trim().toUpperCase()).filter(Boolean);
      const res = await fetch(`${API_BASE}/api/saveit/strategies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: 1,
          title,
          description,
          visibility,
          market: "NSE",
          tickers,
          risk_style: riskStyle,
          stop_loss_pct: Number(stopLossPct),
          target_pct: Number(targetPct),
        }),
      });
      if (res.ok) {
        setTitle("");
        setDescription("");
        setBanner(`Your strategy is saved as ${visibility.toUpperCase()} in Idea Genius!`);
        await loadAll(watchlist);
        setTab("ideas");
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePaperOrder = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/api/saveit/paper/order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: 1,
        ticker: orderTicker,
        side: orderSide,
        qty: Number(orderQty),
        price: Number(orderPrice),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setBanner(`Order Executed: ${data.side} ${data.qty} shares of ${data.ticker.replace(".NS", "")} at ₹${data.price}`);
      loadAll(watchlist);
    } else {
      setBanner(data.detail || "Order could not be placed");
    }
  };

  const toggleVisibility = async (id, nextVis) => {
    await fetch(`${API_BASE}/api/saveit/strategies/${id}/visibility?visibility=${nextVis}&user_id=1`, { method: "PATCH" });
    loadAll(watchlist);
  };

  const forkStrategy = async (id) => {
    const res = await fetch(`${API_BASE}/api/saveit/ideas/${id}/fork?user_id=1`, { method: "POST" });
    if (res.ok) {
      setBanner("Copied strategy into your Private Vault!");
      loadAll(watchlist);
    }
  };

  const navItems = [
    { id: "portfolio", label: "Portfolio & Risk", icon: PieChart },
    { id: "builder", label: "Strategy Builder", icon: Layers },
    { id: "paper", label: "Paper Trading", icon: TrendingUp },
    { id: "ideas", label: "Idea Genius", icon: Sparkles },
  ];

  const summary = portfolio?.summary || {
    total_equity: 1000000,
    cash_balance: 1000000,
    invested_value: 0,
    current_value: 0,
    unrealized_pnl: 0,
    unrealized_pnl_pct: 0,
    open_positions: 0,
  };

  return (
    <div className="min-h-screen bg-[#070D17] text-slate-100 flex flex-col font-sans">
      {/* Top Groww/Upstox Style Navigation Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-800/90 bg-[#0B1220]/95 backdrop-blur px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center font-black text-slate-950 text-lg">
            S
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-white">SaveIT</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-medium">
                Smart Wealth & Risk Shield
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Simple, protected investing powered by live market intelligence</p>
          </div>
        </div>

        <nav className="flex items-center gap-1.5 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
          {navItems.map((n) => {
            const Icon = n.icon;
            return (
              <button
                key={n.id}
                onClick={() => setTab(n.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition ${
                  tab === n.id
                    ? "bg-emerald-500 text-slate-950 shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-slate-800/70"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {n.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 text-xs">
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2">
            <Wallet className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-400">Wallet:</span>
            <span className="font-bold text-white">₹{summary.cash_balance.toLocaleString()}</span>
          </div>
        </div>
      </header>

      {banner && (
        <div className="bg-emerald-500/15 border-b border-emerald-500/30 px-6 py-2.5 text-xs text-emerald-300 flex items-center justify-between">
          <span className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {banner}
          </span>
          <button onClick={() => setBanner("")} className="text-slate-400 hover:text-white cursor-pointer">Close</button>
        </div>
      )}

      <main className="max-w-7xl w-full mx-auto p-6 space-y-6 flex-1">
        {/* TAB 1: PORTFOLIO & RISK MANAGEMENT DASHBOARD */}
        {tab === "portfolio" && (
          <div className="space-y-6">
            {/* Top Portfolio Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#0E1626] border border-slate-800/90 rounded-2xl p-5">
                <span className="text-xs text-slate-400">Total Portfolio Value</span>
                <div className="text-2xl font-bold text-white mt-1">₹{summary.total_equity.toLocaleString()}</div>
                <div className={`mt-2 flex items-center gap-1 text-xs font-medium ${summary.unrealized_pnl >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>{summary.unrealized_pnl >= 0 ? "+" : ""}₹{summary.unrealized_pnl.toLocaleString()} ({summary.unrealized_pnl_pct}%) overall</span>
                </div>
              </div>

              <div className="bg-[#0E1626] border border-slate-800/90 rounded-2xl p-5">
                <span className="text-xs text-slate-400">Invested in Stocks</span>
                <div className="text-2xl font-bold text-white mt-1">₹{summary.invested_value.toLocaleString()}</div>
                <div className="mt-2 text-xs text-slate-400">
                  Across <strong className="text-slate-200">{summary.open_positions}</strong> active stocks
                </div>
              </div>

              <div className="bg-[#0E1626] border border-slate-800/90 rounded-2xl p-5">
                <span className="text-xs text-slate-400">Portfolio Safety Score</span>
                <div className="text-2xl font-bold text-emerald-400 mt-1">
                  {activeProfile.safetyScore} / 100
                </div>
                <div className="mt-2 flex items-center gap-1 text-xs text-slate-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{activeProfile.cashBuffer}% cash cushion active</span>
                </div>
              </div>

              <div className="bg-[#0E1626] border border-slate-800/90 rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <span className="text-xs text-slate-400">Market Weather Today</span>
                  <div className="text-base font-bold text-emerald-400 mt-1">
                    {insights?.market_weather?.mood || "Healthy Uptrend"}
                  </div>
                </div>
                <button
                  onClick={() => { loadAll(watchlist); refreshRecommendations(watchlist); }}
                  disabled={loading}
                  className="mt-3 w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                  {loading ? "Syncing Live Prices..." : "Refresh Smart Picks"}
                </button>
              </div>
            </div>

            {/* Upgrade 2: Custom Watchlist Bar & Risk Comfort Selector */}
            <div className="bg-[#0E1626] border border-slate-800/90 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                  Your Smart Watchlist (Up to 5 Stocks)
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {watchlist.map((sym) => (
                    <span key={sym} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-200">
                      {sym.replace(".NS", "")}
                      {watchlist.length > 1 && (
                        <button onClick={() => handleRemoveWatchlistTicker(sym)} className="text-slate-500 hover:text-rose-400 cursor-pointer">
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  ))}
                  {watchlist.length < 5 && (
                    <form onSubmit={handleAddWatchlistTicker} className="inline-flex items-center gap-1">
                      <input
                        value={newTickerInput}
                        onChange={(e) => setNewTickerInput(e.target.value)}
                        placeholder="+ Add TCS, ITC..."
                        className="w-32 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500"
                      />
                      <button type="submit" className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 cursor-pointer">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                  Risk Comfort Mode
                </span>
                <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  {Object.keys(RISK_PROFILES).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setRiskComfort(mode)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                        riskComfort === mode
                          ? "bg-emerald-500 text-slate-950"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Market Weather Plain-English Banner */}
            {insights?.market_weather && (
              <div className="bg-gradient-to-r from-emerald-500/10 via-slate-900 to-slate-900 border border-emerald-500/25 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                      {insights.market_weather.badge}
                    </span>
                    <span className="text-sm font-bold text-white">{insights.market_weather.mood}</span>
                  </div>
                  <p className="text-xs text-slate-300">{activeProfile.desc}</p>
                </div>
                <button
                  onClick={handleInvestBasket}
                  disabled={loading}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer transition shadow-sm"
                >
                  Invest {riskComfort} Basket in 1-Click
                </button>
              </div>
            )}

            {/* Charts Row: Growth Curve + Smart Diversification Ring */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-[#0E1626] border border-slate-800/90 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h2 className="text-sm font-bold text-white">SaveIT Smart Portfolio vs NIFTY 50</h2>
                    <p className="text-xs text-slate-400">6-week simulated growth with automatic downside protection</p>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> SaveIT Basket (+14.6%)
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-500" /> NIFTY 50 (+5.1%)
                    </span>
                  </div>
                </div>
                <PerformanceAreaChart curve={insights?.performance_curve} />
              </div>

              <div className="bg-[#0E1626] border border-slate-800/90 rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <h2 className="text-sm font-bold text-white">Smart Diversification Mix</h2>
                  <p className="text-xs text-slate-400 mb-4">{riskComfort} allocation across leaders + safety cash</p>
                  <AllocationDonut
                    picks={adjustedPicks}
                    cashPct={activeProfile.cashBuffer}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 pt-4 mt-4 border-t border-slate-800 text-xs">
                  <div className="bg-slate-900/90 p-2.5 rounded-xl">
                    <span className="text-slate-400 block">Worst Past Dip</span>
                    <strong className="text-white">{insights?.portfolio_health?.worst_past_dip_pct ?? -4.8}%</strong>
                  </div>
                  <div className="bg-slate-900/90 p-2.5 rounded-xl">
                    <span className="text-slate-400 block">Reward-to-Risk</span>
                    <strong className="text-emerald-400">{insights?.portfolio_health?.reward_to_risk_score ?? 2.35}x</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Plain-English Stock Recommendations & Risk Shield Table */}
            <div className="bg-[#0E1626] border border-slate-800/90 rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-sm font-bold text-white">Today's Smart Stock Picks & Safety Levels</h2>
                  <p className="text-xs text-slate-400">
                    Click any company to inspect its 30-day chart, stop-loss cushion, and profit booking target
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-2.5">Company</th>
                      <th>Live Price</th>
                      <th>Expected 5-Day Upside</th>
                      <th>Recommended Share</th>
                      <th>Suggested Amount</th>
                      <th>Safety Stop-Loss</th>
                      <th>Profit Target</th>
                      <th className="text-right">Quick Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {adjustedPicks.map((row) => {
                      const q = liveQuotes[row.ticker];
                      const displayPrice = q?.price ?? row.last_price;
                      const dayChg = q?.change_pct ?? 0.85;
                      return (
                        <tr
                          key={row.ticker}
                          onClick={() => setSelectedStock({ ...row, live_price: displayPrice, day_change_pct: dayChg, history: q?.history })}
                          className="hover:bg-slate-900/70 cursor-pointer transition"
                        >
                          <td className="py-3">
                            <div className="font-bold text-white flex items-center gap-1.5">
                              {row.clean_name}
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-normal">Chart</span>
                            </div>
                            <div className="text-[11px] text-slate-400">{row.sector}</div>
                          </td>
                          <td className="font-medium text-slate-200">
                            <div>₹{displayPrice.toLocaleString()}</div>
                            <div className={`text-[11px] font-semibold ${dayChg >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                              {dayChg >= 0 ? "+" : ""}{dayChg}% today
                            </div>
                          </td>
                          <td className="text-emerald-400 font-semibold">+{row.expected_5d_gain_pct}%</td>
                          <td>
                            <span className="px-2 py-0.5 rounded bg-slate-800 text-white font-semibold">
                              {row.allocation_pct}%
                            </span>
                          </td>
                          <td className="text-slate-200">
                            ₹{row.allocated_amount.toLocaleString()} <span className="text-slate-400">({row.suggested_qty} qty)</span>
                          </td>
                          <td className="text-rose-400 font-medium">₹{row.safety_stop_loss.toLocaleString()}</td>
                          <td className="text-emerald-300 font-medium">₹{row.profit_target.toLocaleString()}</td>
                          <td className="text-right" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => {
                                setOrderTicker(row.ticker);
                                setOrderPrice(displayPrice);
                                setOrderQty(row.suggested_qty || 1);
                                setOrderSide("BUY");
                                setTab("paper");
                              }}
                              className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-semibold cursor-pointer"
                            >
                              Buy in Paper
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: NO-CODE STRATEGY BUILDER */}
        {tab === "builder" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={handleCreateStrategy} className="lg:col-span-2 bg-[#0E1626] border border-slate-800/90 rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-white">Create Your Own Automated Strategy</h2>
                <p className="text-xs text-slate-400">Pick your stocks, set your safety rules, and choose whether to share publicly or keep private</p>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300">Strategy Name</label>
                <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Safe Large-Cap Compounder"
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300">How This Strategy Works (Plain English)</label>
                <textarea required value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
                  placeholder="Explain when this strategy buys, how it protects against market drops, and its profit goal..."
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300">Stocks Included (Up to 5 tickers)</label>
                <input value={tickersText} onChange={(e) => setTickersText(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-mono" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-300">Risk Comfort Level</label>
                  <select value={riskStyle} onChange={(e) => setRiskStyle(e.target.value)}
                    className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm">
                    <option value="Conservative">Conservative (Low Dip)</option>
                    <option value="Balanced">Balanced Growth</option>
                    <option value="Aggressive">High Growth</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300">Auto Stop-Loss (%)</label>
                  <input type="number" step="0.5" value={stopLossPct} onChange={(e) => setStopLossPct(e.target.value)}
                    className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300">Profit Target (%)</label>
                  <input type="number" step="0.5" value={targetPct} onChange={(e) => setTargetPct(e.target.value)}
                    className="w-full mt-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300">Sharing Privacy in Idea Genius</label>
                <div className="grid grid-cols-2 gap-3 mt-1.5">
                  <button
                    type="button"
                    onClick={() => setVisibility("public")}
                    className={`p-3 rounded-xl border text-left cursor-pointer ${
                      visibility === "public" ? "border-emerald-500 bg-emerald-500/10" : "border-slate-800 bg-slate-950"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                      <Globe className="w-3.5 h-3.5 text-emerald-400" /> Public Strategy
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">Visible to all SaveIT members to view and copy</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibility("private")}
                    className={`p-3 rounded-xl border text-left cursor-pointer ${
                      visibility === "private" ? "border-amber-500 bg-amber-500/10" : "border-slate-800 bg-slate-950"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                      <Lock className="w-3.5 h-3.5 text-amber-400" /> Private Vault
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">Only visible to you in your personal workspace</p>
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading} className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer">
                {loading ? "Saving Strategy..." : "Save & Publish Strategy"}
              </button>
            </form>

            <div className="bg-[#0E1626] border border-slate-800/90 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-white">Built-In Protection Rules</h3>
              <div className="space-y-3 text-xs text-slate-300">
                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                  <strong className="text-emerald-400 block mb-1">1. Automatic Crash Shield</strong>
                  Pauses new stock buys and shifts into safe cash whenever overall market volatility spikes.
                </div>
                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                  <strong className="text-emerald-400 block mb-1">2. Smart Cost Filter</strong>
                  Only enters trades when expected upside comfortably beats brokerage and tax costs.
                </div>
                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                  <strong className="text-emerald-400 block mb-1">3. Single-Stock Cap</strong>
                  Prevents over-concentration so one company never puts your entire savings at risk.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PAPER TRADING DESK */}
        {tab === "paper" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form onSubmit={handlePaperOrder} className="bg-[#0E1626] border border-slate-800/90 rounded-2xl p-5 space-y-4">
                <div>
                  <h2 className="text-sm font-bold text-white">Practice Order Ticket (Zero Real Risk)</h2>
                  <p className="text-xs text-slate-400">Test trades with your ₹10,00,000 virtual wallet</p>
                </div>
                <div>
                  <label className="text-xs text-slate-400">Stock Symbol</label>
                  <input value={orderTicker} onChange={(e) => setOrderTicker(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm font-semibold" />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-xs text-slate-400">Action</label>
                    <select value={orderSide} onChange={(e) => setOrderSide(e.target.value)}
                      className="w-full mt-1 px-2 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm font-semibold">
                      <option value="BUY">BUY</option>
                      <option value="SELL">SELL</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Shares</label>
                    <input type="number" value={orderQty} onChange={(e) => setOrderQty(e.target.value)}
                      className="w-full mt-1 px-2 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Price (₹)</label>
                    <input type="number" step="0.05" value={orderPrice} onChange={(e) => setOrderPrice(e.target.value)}
                      className="w-full mt-1 px-2 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm" />
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 text-xs flex justify-between">
                  <span className="text-slate-400">Estimated Order Value</span>
                  <strong className="text-white">₹{(Number(orderQty) * Number(orderPrice)).toLocaleString()}</strong>
                </div>
                <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer">
                  <Play className="w-4 h-4" /> Place Practice {orderSide} Order
                </button>
              </form>

              <div className="lg:col-span-2 bg-[#0E1626] border border-slate-800/90 rounded-2xl p-5">
                <h2 className="text-sm font-bold text-white mb-3">Your Virtual Holdings</h2>
                {portfolio?.positions?.length ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="text-slate-400 border-b border-slate-800">
                        <tr>
                          <th className="py-2">Stock</th>
                          <th>Shares</th>
                          <th>Avg Buy Price</th>
                          <th>Live Value & P&L</th>
                          <th>Safety Stop</th>
                          <th>Source</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {portfolio.positions.map((p) => {
                          const pnl = p.unrealized_pnl ?? 0;
                          return (
                            <tr key={p.id}>
                              <td className="py-2.5 font-bold text-white">{p.ticker.replace(".NS", "")}</td>
                              <td>{p.qty}</td>
                              <td>₹{p.avg_price.toLocaleString()}</td>
                              <td>
                                <div className="font-semibold text-white">₹{(p.current_value ?? p.qty * p.avg_price).toLocaleString()}</div>
                                <div className={`text-[11px] font-semibold ${pnl >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                                  {pnl >= 0 ? "+" : ""}₹{pnl.toLocaleString()} ({p.unrealized_pnl_pct ?? 0}%)
                                </div>
                              </td>
                              <td className="text-rose-400">{p.stop_loss ? `₹${p.stop_loss}` : "—"}</td>
                              <td className="text-slate-400">{p.strategy_title}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 py-8 text-center">
                    No holdings yet. Buy a stock on the left or click "Invest {riskComfort} Basket in 1-Click" on the Portfolio tab.
                  </p>
                )}
              </div>
            </div>

            {portfolio?.orders?.length > 0 && (
              <div className="bg-[#0E1626] border border-slate-800/90 rounded-2xl p-5">
                <h2 className="text-sm font-bold text-white mb-3">Recent Practice Order History</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="py-2">Stock</th>
                        <th>Type</th>
                        <th>Shares</th>
                        <th>Price</th>
                        <th>Total Value</th>
                        <th>Source</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {portfolio.orders.map((o) => (
                        <tr key={o.id}>
                          <td className="py-2 font-semibold text-white">{o.ticker.replace(".NS", "")}</td>
                          <td>
                            <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                              o.side === "BUY" ? "bg-emerald-500/15 text-emerald-400" : "bg-rose-500/15 text-rose-400"
                            }`}>
                              {o.side}
                            </span>
                          </td>
                          <td>{o.qty}</td>
                          <td>₹{o.price.toLocaleString()}</td>
                          <td>₹{o.total_value.toLocaleString()}</td>
                          <td className="text-slate-400">{o.source_module}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: IDEA GENIUS COMMUNITY HUB */}
        {tab === "ideas" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-white">Idea Genius — Community & Personal Strategy Hub</h2>
                <p className="text-xs text-slate-400">
                  Explore public strategies shared by SaveIT members, copy them to your private vault, or manage your own visibility
                </p>
              </div>
              <button
                onClick={() => setTab("builder")}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
              >
                + Share New Idea
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {ideas.map((s) => (
                <div key={s.id} className="bg-[#0E1626] border border-slate-800/90 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-400">Created by <strong className="text-slate-200">{s.author_name}</strong></span>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        s.visibility === "public"
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                      }`}>
                        {s.visibility === "public" ? <Globe className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                        {s.visibility === "public" ? "PUBLIC" : "PRIVATE"}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white mt-2">{s.title}</h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{s.description}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {s.tickers.map((t) => (
                        <span key={t} className="px-2.5 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-semibold text-slate-200">
                          {t.replace(".NS", "")}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex gap-4">
                      <span>Reward/Risk: <strong className="text-emerald-400">{s.verified_sharpe ?? 2.1}x</strong></span>
                      <span>Past Return: <strong className="text-emerald-400">+{s.verified_return_pct ?? 20}%</strong></span>
                      <span>Max Dip: <strong className="text-rose-400">{s.verified_drawdown_pct ?? -5}%</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      {s.author_id === 1 && (
                        <button
                          onClick={() => toggleVisibility(s.id, s.visibility === "public" ? "private" : "public")}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                        >
                          Switch to {s.visibility === "public" ? "Private" : "Public"}
                        </button>
                      )}
                      {s.visibility === "public" && (
                        <button
                          onClick={() => forkStrategy(s.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25 flex items-center gap-1 font-semibold cursor-pointer"
                        >
                          <GitFork className="w-3 h-3" /> Copy Strategy ({s.forks_count})
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* GROWW-STYLE INTERACTIVE STOCK CHART & SAFETY DRAWER */}
      {selectedStock && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end" onClick={() => setSelectedStock(null)}>
          <div
            className="w-full max-w-md bg-[#0B1220] border-l border-slate-800 h-full p-6 overflow-y-auto space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs text-slate-400">{selectedStock.sector}</span>
                <h3 className="text-xl font-bold text-white">{selectedStock.clean_name}</h3>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-extrabold text-white">₹{selectedStock.live_price.toLocaleString()}</span>
                  <span className={`text-xs font-semibold ${selectedStock.day_change_pct >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    {selectedStock.day_change_pct >= 0 ? "+" : ""}{selectedStock.day_change_pct}% Today
                  </span>
                </div>
              </div>
              <button onClick={() => setSelectedStock(null)} className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="flex items-center gap-1.5"><Activity className="w-3.5 h-3.5 text-emerald-400" /> 30-Day Price Trend</span>
                <span>NSE Live</span>
              </div>
              <MiniStockSparkline points={selectedStock.history} positive={selectedStock.day_change_pct >= 0} />
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">SaveIT Protection & Target Range</h4>
              <div className="flex justify-between text-xs">
                <div>
                  <span className="text-slate-400 block">Safety Stop-Loss</span>
                  <strong className="text-rose-400 text-sm">₹{selectedStock.safety_stop_loss.toLocaleString()}</strong>
                </div>
                <div className="text-center">
                  <span className="text-slate-400 block">Current Price</span>
                  <strong className="text-white text-sm">₹{selectedStock.live_price.toLocaleString()}</strong>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block">Profit Target</span>
                  <strong className="text-emerald-400 text-sm">₹{selectedStock.profit_target.toLocaleString()}</strong>
                </div>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden flex">
                <div className="bg-rose-500/70 w-1/3" />
                <div className="bg-emerald-500 w-2/3" />
              </div>
              <p className="text-xs text-slate-300">
                Recommended allocation: <strong className="text-white">{selectedStock.allocation_pct}%</strong> of your portfolio (approx. <strong className="text-emerald-400">{selectedStock.suggested_qty} shares</strong>) with an expected 5-day upside of <strong className="text-emerald-400">+{selectedStock.expected_5d_gain_pct}%</strong>.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => {
                  setOrderTicker(selectedStock.ticker);
                  setOrderPrice(selectedStock.live_price);
                  setOrderQty(selectedStock.suggested_qty || 1);
                  setOrderSide("BUY");
                  setSelectedStock(null);
                  setTab("paper");
                }}
                className="py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
              >
                Buy in Paper Wallet
              </button>
              <button
                onClick={() => {
                  setOrderTicker(selectedStock.ticker);
                  setOrderPrice(selectedStock.live_price);
                  setOrderQty(1);
                  setOrderSide("SELL");
                  setSelectedStock(null);
                  setTab("paper");
                }}
                className="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold cursor-pointer"
              >
                Sell / Exit Position
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
