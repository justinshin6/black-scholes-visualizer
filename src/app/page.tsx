"use client";

import { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
  ComposedChart,
} from "recharts";
import {
  callPrice,
  putPrice,
  callGreeks,
  putGreeks,
  generatePriceData,
  generateTimeDecayData,
  generateGreeksSensitivity,
  generateVolatilityData,
} from "@/lib/blackScholes";

type ChartTab = "price" | "greeks" | "timeDecay" | "volatility";

export default function Home() {
  // Input parameters
  const [stockPrice, setStockPrice] = useState(100);
  const [strikePrice, setStrikePrice] = useState(100);
  const [timeToExpiry, setTimeToExpiry] = useState(0.25); // 3 months
  const [riskFreeRate, setRiskFreeRate] = useState(0.05); // 5%
  const [volatility, setVolatility] = useState(0.2); // 20%

  // String states for text inputs to allow free editing
  const [stockPriceInput, setStockPriceInput] = useState("100");
  const [strikePriceInput, setStrikePriceInput] = useState("100");

  // Active chart tab
  const [activeTab, setActiveTab] = useState<ChartTab>("price");

  // Handle text input changes - update string immediately, number on valid input
  const handleStockPriceInput = (value: string) => {
    setStockPriceInput(value);
    const num = parseFloat(value);
    if (!isNaN(num) && num > 0) {
      setStockPrice(num);
    }
  };

  const handleStrikePriceInput = (value: string) => {
    setStrikePriceInput(value);
    const num = parseFloat(value);
    if (!isNaN(num) && num > 0) {
      setStrikePrice(num);
    }
  };

  // Sync text inputs when sliders change
  const handleStockPriceSlider = (value: number) => {
    setStockPrice(value);
    setStockPriceInput(String(value));
  };

  const handleStrikePriceSlider = (value: number) => {
    setStrikePrice(value);
    setStrikePriceInput(String(value));
  };

  // On blur, reset input to current valid value if invalid
  const handleStockPriceBlur = () => {
    const num = parseFloat(stockPriceInput);
    if (isNaN(num) || num <= 0) {
      setStockPriceInput(String(stockPrice));
    }
  };

  const handleStrikePriceBlur = () => {
    const num = parseFloat(strikePriceInput);
    if (isNaN(num) || num <= 0) {
      setStrikePriceInput(String(strikePrice));
    }
  };

  // Calculate option prices
  const call = useMemo(
    () => callPrice(stockPrice, strikePrice, timeToExpiry, riskFreeRate, volatility),
    [stockPrice, strikePrice, timeToExpiry, riskFreeRate, volatility]
  );

  const put = useMemo(
    () => putPrice(stockPrice, strikePrice, timeToExpiry, riskFreeRate, volatility),
    [stockPrice, strikePrice, timeToExpiry, riskFreeRate, volatility]
  );

  // Calculate Greeks
  const callGreeksData = useMemo(
    () => callGreeks(stockPrice, strikePrice, timeToExpiry, riskFreeRate, volatility),
    [stockPrice, strikePrice, timeToExpiry, riskFreeRate, volatility]
  );

  const putGreeksData = useMemo(
    () => putGreeks(stockPrice, strikePrice, timeToExpiry, riskFreeRate, volatility),
    [stockPrice, strikePrice, timeToExpiry, riskFreeRate, volatility]
  );

  // Generate chart data
  const priceData = useMemo(() => {
    const minS = strikePrice * 0.5;
    const maxS = strikePrice * 1.5;
    return generatePriceData(strikePrice, timeToExpiry, riskFreeRate, volatility, minS, maxS);
  }, [strikePrice, timeToExpiry, riskFreeRate, volatility]);

  const timeDecayData = useMemo(
    () => generateTimeDecayData(stockPrice, strikePrice, riskFreeRate, volatility, Math.max(timeToExpiry, 0.5)),
    [stockPrice, strikePrice, riskFreeRate, volatility, timeToExpiry]
  );

  const greeksData = useMemo(() => {
    const minS = strikePrice * 0.5;
    const maxS = strikePrice * 1.5;
    return generateGreeksSensitivity(strikePrice, timeToExpiry, riskFreeRate, volatility, minS, maxS);
  }, [strikePrice, timeToExpiry, riskFreeRate, volatility]);

  const volatilityData = useMemo(
    () => generateVolatilityData(stockPrice, strikePrice, timeToExpiry, riskFreeRate, 0.05, 0.8),
    [stockPrice, strikePrice, timeToExpiry, riskFreeRate]
  );

  const formatNumber = (num: number, decimals: number = 2) => {
    return num.toFixed(decimals);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip bg-[#1a1a24] border border-[#2a2a3a] rounded-lg p-3 shadow-xl">
          <p className="text-sm text-gray-400 mb-2">{label}</p>
          {payload.map((entry: { name: string; value: number; color: string }, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: ${formatNumber(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const tabs: { id: ChartTab; label: string }[] = [
    { id: "price", label: "Option Prices" },
    { id: "greeks", label: "Greeks" },
    { id: "timeDecay", label: "Time Decay" },
    { id: "volatility", label: "Volatility Impact" },
  ];

  return (
    <div className="min-h-screen p-6 lg:p-8">
      {/* Header */}
      <header className="max-w-7xl mx-auto mb-8">
        <h1 className="text-4xl lg:text-5xl font-bold gradient-text mb-2">
          Black-Scholes Visualizer
        </h1>
        <p className="text-gray-400 text-lg">
          Interactive option pricing model with real-time calculations
        </p>
      </header>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Panel */}
        <div className="lg:col-span-4 space-y-4">
          {/* Parameters Card */}
          <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-6 card-glow">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <span className="w-2 h-2 bg-[#00d4aa] rounded-full"></span>
              Parameters
            </h2>

            <div className="space-y-5">
              {/* Stock Price */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm text-gray-400">Stock Price (S)</label>
                  <span className="text-sm font-mono text-[#00d4aa]">${stockPrice}</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="200"
                  step="1"
                  value={stockPrice}
                  onChange={(e) => handleStockPriceSlider(Number(e.target.value))}
                  className="w-full"
                />
                <input
                  type="text"
                  inputMode="decimal"
                  value={stockPriceInput}
                  onChange={(e) => handleStockPriceInput(e.target.value)}
                  onBlur={handleStockPriceBlur}
                  className="w-full mt-2 px-3 py-2 rounded-lg text-sm font-mono"
                />
              </div>

              {/* Strike Price */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm text-gray-400">Strike Price (K)</label>
                  <span className="text-sm font-mono text-[#7c3aed]">${strikePrice}</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="200"
                  step="1"
                  value={strikePrice}
                  onChange={(e) => handleStrikePriceSlider(Number(e.target.value))}
                  className="w-full"
                />
                <input
                  type="text"
                  inputMode="decimal"
                  value={strikePriceInput}
                  onChange={(e) => handleStrikePriceInput(e.target.value)}
                  onBlur={handleStrikePriceBlur}
                  className="w-full mt-2 px-3 py-2 rounded-lg text-sm font-mono"
                />
              </div>

              {/* Time to Expiry */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm text-gray-400">Time to Expiry (T)</label>
                  <span className="text-sm font-mono text-[#f59e0b]">
                    {(timeToExpiry * 365).toFixed(0)} days
                  </span>
                </div>
                <input
                  type="range"
                  min="0.01"
                  max="2"
                  step="0.01"
                  value={timeToExpiry}
                  onChange={(e) => setTimeToExpiry(Number(e.target.value))}
                  className="w-full"
                />
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => setTimeToExpiry(7 / 365)}
                    className="flex-1 px-2 py-1 text-xs bg-[#1a1a24] border border-[#2a2a3a] rounded-lg hover:border-[#00d4aa] transition-colors"
                  >
                    1W
                  </button>
                  <button
                    onClick={() => setTimeToExpiry(30 / 365)}
                    className="flex-1 px-2 py-1 text-xs bg-[#1a1a24] border border-[#2a2a3a] rounded-lg hover:border-[#00d4aa] transition-colors"
                  >
                    1M
                  </button>
                  <button
                    onClick={() => setTimeToExpiry(90 / 365)}
                    className="flex-1 px-2 py-1 text-xs bg-[#1a1a24] border border-[#2a2a3a] rounded-lg hover:border-[#00d4aa] transition-colors"
                  >
                    3M
                  </button>
                  <button
                    onClick={() => setTimeToExpiry(180 / 365)}
                    className="flex-1 px-2 py-1 text-xs bg-[#1a1a24] border border-[#2a2a3a] rounded-lg hover:border-[#00d4aa] transition-colors"
                  >
                    6M
                  </button>
                  <button
                    onClick={() => setTimeToExpiry(1)}
                    className="flex-1 px-2 py-1 text-xs bg-[#1a1a24] border border-[#2a2a3a] rounded-lg hover:border-[#00d4aa] transition-colors"
                  >
                    1Y
                  </button>
                </div>
              </div>

              {/* Risk-Free Rate */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm text-gray-400">Risk-Free Rate (r)</label>
                  <span className="text-sm font-mono text-[#ec4899]">
                    {(riskFreeRate * 100).toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="0.15"
                  step="0.001"
                  value={riskFreeRate}
                  onChange={(e) => setRiskFreeRate(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Volatility */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm text-gray-400">Volatility (σ)</label>
                  <span className="text-sm font-mono text-[#06b6d4]">
                    {(volatility * 100).toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="1"
                  step="0.01"
                  value={volatility}
                  onChange={(e) => setVolatility(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Option Prices Card */}
          <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-6 card-glow">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-[#7c3aed] rounded-full"></span>
              Option Prices
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#0a2e1f] border border-[#10b981]/30 rounded-xl p-4">
                <div className="text-sm text-[#10b981] mb-1">Call Price</div>
                <div className="text-3xl font-bold font-mono text-[#10b981]">
                  ${formatNumber(call)}
                </div>
              </div>
              <div className="bg-[#2e0a0a] border border-[#ef4444]/30 rounded-xl p-4">
                <div className="text-sm text-[#ef4444] mb-1">Put Price</div>
                <div className="text-3xl font-bold font-mono text-[#ef4444]">
                  ${formatNumber(put)}
                </div>
              </div>
            </div>

            {/* Moneyness indicator */}
            <div className="mt-4 p-3 bg-[#1a1a24] rounded-lg">
              <div className="text-xs text-gray-400 mb-1">Moneyness</div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${
                    stockPrice > strikePrice
                      ? "bg-[#10b981]/20 text-[#10b981]"
                      : stockPrice < strikePrice
                      ? "bg-[#ef4444]/20 text-[#ef4444]"
                      : "bg-[#f59e0b]/20 text-[#f59e0b]"
                  }`}
                >
                  {stockPrice > strikePrice
                    ? "In The Money (Call)"
                    : stockPrice < strikePrice
                    ? "Out of The Money (Call)"
                    : "At The Money"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Charts & Greeks Panel */}
        <div className="lg:col-span-8 space-y-4">
          {/* Greeks Display */}
          <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-6 card-glow">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-[#f59e0b] rounded-full"></span>
              The Greeks
            </h2>

            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              {/* Delta */}
              <div className="bg-[#1a1a24] rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">Δ</span>
                  <span className="text-xs text-gray-400">Delta</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm font-mono">
                  <div>
                    <span className="text-[#10b981]">{formatNumber(callGreeksData.delta, 4)}</span>
                  </div>
                  <div>
                    <span className="text-[#ef4444]">{formatNumber(putGreeksData.delta, 4)}</span>
                  </div>
                </div>
              </div>

              {/* Gamma */}
              <div className="bg-[#1a1a24] rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">Γ</span>
                  <span className="text-xs text-gray-400">Gamma</span>
                </div>
                <div className="text-sm font-mono text-[#7c3aed]">
                  {formatNumber(callGreeksData.gamma, 4)}
                </div>
              </div>

              {/* Theta */}
              <div className="bg-[#1a1a24] rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">Θ</span>
                  <span className="text-xs text-gray-400">Theta</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm font-mono">
                  <div>
                    <span className="text-[#10b981]">{formatNumber(callGreeksData.theta, 4)}</span>
                  </div>
                  <div>
                    <span className="text-[#ef4444]">{formatNumber(putGreeksData.theta, 4)}</span>
                  </div>
                </div>
              </div>

              {/* Vega */}
              <div className="bg-[#1a1a24] rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">ν</span>
                  <span className="text-xs text-gray-400">Vega</span>
                </div>
                <div className="text-sm font-mono text-[#06b6d4]">
                  {formatNumber(callGreeksData.vega, 4)}
                </div>
              </div>

              {/* Rho */}
              <div className="bg-[#1a1a24] rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">ρ</span>
                  <span className="text-xs text-gray-400">Rho</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm font-mono">
                  <div>
                    <span className="text-[#10b981]">{formatNumber(callGreeksData.rho, 4)}</span>
                  </div>
                  <div>
                    <span className="text-[#ef4444]">{formatNumber(putGreeksData.rho, 4)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-6 card-glow">
            {/* Chart Tabs */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                    activeTab === tab.id
                      ? "tab-active"
                      : "bg-[#1a1a24] text-gray-400 hover:text-white hover:bg-[#2a2a3a]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Chart Container */}
            <div className="chart-container h-[400px]">
              {activeTab === "price" && (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={priceData}>
                    <defs>
                      <linearGradient id="callGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="putGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
                    <XAxis
                      dataKey="stockPrice"
                      stroke="#6b7280"
                      tickFormatter={(v) => `$${v}`}
                      fontSize={12}
                    />
                    <YAxis stroke="#6b7280" tickFormatter={(v) => `$${v}`} fontSize={12} />
                    <Tooltip content={CustomTooltip} />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="callPrice"
                      stroke="#10b981"
                      fill="url(#callGradient)"
                      strokeWidth={2}
                      name="Call Price"
                    />
                    <Area
                      type="monotone"
                      dataKey="putPrice"
                      stroke="#ef4444"
                      fill="url(#putGradient)"
                      strokeWidth={2}
                      name="Put Price"
                    />
                    <Line
                      type="monotone"
                      dataKey="intrinsicCall"
                      stroke="#10b981"
                      strokeDasharray="5 5"
                      strokeWidth={1}
                      dot={false}
                      name="Intrinsic (Call)"
                    />
                    <Line
                      type="monotone"
                      dataKey="intrinsicPut"
                      stroke="#ef4444"
                      strokeDasharray="5 5"
                      strokeWidth={1}
                      dot={false}
                      name="Intrinsic (Put)"
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              )}

              {activeTab === "greeks" && (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={greeksData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
                    <XAxis
                      dataKey="stockPrice"
                      stroke="#6b7280"
                      tickFormatter={(v) => `$${v}`}
                      fontSize={12}
                    />
                    <YAxis stroke="#6b7280" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1a1a24",
                        border: "1px solid #2a2a3a",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="callDelta"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={false}
                      name="Call Delta"
                    />
                    <Line
                      type="monotone"
                      dataKey="putDelta"
                      stroke="#ef4444"
                      strokeWidth={2}
                      dot={false}
                      name="Put Delta"
                    />
                    <Line
                      type="monotone"
                      dataKey="gamma"
                      stroke="#7c3aed"
                      strokeWidth={2}
                      dot={false}
                      name="Gamma"
                    />
                    <Line
                      type="monotone"
                      dataKey="vega"
                      stroke="#06b6d4"
                      strokeWidth={2}
                      dot={false}
                      name="Vega"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}

              {activeTab === "timeDecay" && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timeDecayData}>
                    <defs>
                      <linearGradient id="callTimeGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="putTimeGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
                    <XAxis
                      dataKey="daysToExpiry"
                      stroke="#6b7280"
                      tickFormatter={(v) => `${v}d`}
                      fontSize={12}
                    />
                    <YAxis stroke="#6b7280" tickFormatter={(v) => `$${v}`} fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1a1a24",
                        border: "1px solid #2a2a3a",
                        borderRadius: "8px",
                      }}
                      labelFormatter={(v) => `${v} days to expiry`}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="callPrice"
                      stroke="#10b981"
                      fill="url(#callTimeGradient)"
                      strokeWidth={2}
                      name="Call Price"
                    />
                    <Area
                      type="monotone"
                      dataKey="putPrice"
                      stroke="#ef4444"
                      fill="url(#putTimeGradient)"
                      strokeWidth={2}
                      name="Put Price"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}

              {activeTab === "volatility" && (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={volatilityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
                    <XAxis
                      dataKey="volatility"
                      stroke="#6b7280"
                      tickFormatter={(v) => `${v}%`}
                      fontSize={12}
                    />
                    <YAxis stroke="#6b7280" tickFormatter={(v) => `$${v}`} fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1a1a24",
                        border: "1px solid #2a2a3a",
                        borderRadius: "8px",
                      }}
                      labelFormatter={(v) => `Volatility: ${v}%`}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="callPrice"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={false}
                      name="Call Price"
                    />
                    <Line
                      type="monotone"
                      dataKey="putPrice"
                      stroke="#ef4444"
                      strokeWidth={2}
                      dot={false}
                      name="Put Price"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Formula Reference */}
          <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-[#ec4899] rounded-full"></span>
              Black-Scholes Formula
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="bg-[#1a1a24] rounded-lg p-4 font-mono">
                <div className="text-[#10b981] mb-2">Call Option:</div>
                <div className="text-gray-300">C = S·N(d₁) - K·e<sup>-rT</sup>·N(d₂)</div>
              </div>
              <div className="bg-[#1a1a24] rounded-lg p-4 font-mono">
                <div className="text-[#ef4444] mb-2">Put Option:</div>
                <div className="text-gray-300">P = K·e<sup>-rT</sup>·N(-d₂) - S·N(-d₁)</div>
              </div>
            </div>
            <div className="mt-4 text-xs text-gray-500">
              Where d₁ = [ln(S/K) + (r + σ²/2)T] / (σ√T) and d₂ = d₁ - σ√T
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto mt-12 pt-6 border-t border-[#2a2a3a] text-center text-sm text-gray-500">
        <p>Built with Next.js, TypeScript & Recharts</p>
      </footer>
    </div>
  );
}
