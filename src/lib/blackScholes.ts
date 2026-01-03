// Black-Scholes Option Pricing Model Calculations

// Standard normal cumulative distribution function
export function normCDF(x: number): number {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x) / Math.sqrt(2);

  const t = 1.0 / (1.0 + p * x);
  const y = 1.0 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

  return 0.5 * (1.0 + sign * y);
}

// Standard normal probability density function
export function normPDF(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

// Calculate d1 and d2 for Black-Scholes
export function calculateD1D2(
  S: number, // Stock price
  K: number, // Strike price
  T: number, // Time to expiration (years)
  r: number, // Risk-free rate
  sigma: number // Volatility
): { d1: number; d2: number } {
  const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
  const d2 = d1 - sigma * Math.sqrt(T);
  return { d1, d2 };
}

// Black-Scholes Call Price
export function callPrice(
  S: number,
  K: number,
  T: number,
  r: number,
  sigma: number
): number {
  if (T <= 0) return Math.max(0, S - K);
  const { d1, d2 } = calculateD1D2(S, K, T, r, sigma);
  return S * normCDF(d1) - K * Math.exp(-r * T) * normCDF(d2);
}

// Black-Scholes Put Price
export function putPrice(
  S: number,
  K: number,
  T: number,
  r: number,
  sigma: number
): number {
  if (T <= 0) return Math.max(0, K - S);
  const { d1, d2 } = calculateD1D2(S, K, T, r, sigma);
  return K * Math.exp(-r * T) * normCDF(-d2) - S * normCDF(-d1);
}

// Greeks Calculations
export interface Greeks {
  delta: number;
  gamma: number;
  theta: number;
  vega: number;
  rho: number;
}

// Call Delta: ∂C/∂S
export function callDelta(S: number, K: number, T: number, r: number, sigma: number): number {
  if (T <= 0) return S > K ? 1 : 0;
  const { d1 } = calculateD1D2(S, K, T, r, sigma);
  return normCDF(d1);
}

// Put Delta: ∂P/∂S
export function putDelta(S: number, K: number, T: number, r: number, sigma: number): number {
  if (T <= 0) return S < K ? -1 : 0;
  const { d1 } = calculateD1D2(S, K, T, r, sigma);
  return normCDF(d1) - 1;
}

// Gamma: ∂²C/∂S² (same for call and put)
export function gamma(S: number, K: number, T: number, r: number, sigma: number): number {
  if (T <= 0) return 0;
  const { d1 } = calculateD1D2(S, K, T, r, sigma);
  return normPDF(d1) / (S * sigma * Math.sqrt(T));
}

// Call Theta: ∂C/∂t (negative, as time decreases value)
export function callTheta(S: number, K: number, T: number, r: number, sigma: number): number {
  if (T <= 0) return 0;
  const { d1, d2 } = calculateD1D2(S, K, T, r, sigma);
  const term1 = -(S * normPDF(d1) * sigma) / (2 * Math.sqrt(T));
  const term2 = -r * K * Math.exp(-r * T) * normCDF(d2);
  return (term1 + term2) / 365; // Per day
}

// Put Theta: ∂P/∂t
export function putTheta(S: number, K: number, T: number, r: number, sigma: number): number {
  if (T <= 0) return 0;
  const { d1, d2 } = calculateD1D2(S, K, T, r, sigma);
  const term1 = -(S * normPDF(d1) * sigma) / (2 * Math.sqrt(T));
  const term2 = r * K * Math.exp(-r * T) * normCDF(-d2);
  return (term1 + term2) / 365; // Per day
}

// Vega: ∂C/∂σ (same for call and put)
export function vega(S: number, K: number, T: number, r: number, sigma: number): number {
  if (T <= 0) return 0;
  const { d1 } = calculateD1D2(S, K, T, r, sigma);
  return (S * normPDF(d1) * Math.sqrt(T)) / 100; // Per 1% change in volatility
}

// Call Rho: ∂C/∂r
export function callRho(S: number, K: number, T: number, r: number, sigma: number): number {
  if (T <= 0) return 0;
  const { d2 } = calculateD1D2(S, K, T, r, sigma);
  return (K * T * Math.exp(-r * T) * normCDF(d2)) / 100; // Per 1% change in rate
}

// Put Rho: ∂P/∂r
export function putRho(S: number, K: number, T: number, r: number, sigma: number): number {
  if (T <= 0) return 0;
  const { d2 } = calculateD1D2(S, K, T, r, sigma);
  return (-K * T * Math.exp(-r * T) * normCDF(-d2)) / 100; // Per 1% change in rate
}

// Calculate all Greeks for a call option
export function callGreeks(S: number, K: number, T: number, r: number, sigma: number): Greeks {
  return {
    delta: callDelta(S, K, T, r, sigma),
    gamma: gamma(S, K, T, r, sigma),
    theta: callTheta(S, K, T, r, sigma),
    vega: vega(S, K, T, r, sigma),
    rho: callRho(S, K, T, r, sigma),
  };
}

// Calculate all Greeks for a put option
export function putGreeks(S: number, K: number, T: number, r: number, sigma: number): Greeks {
  return {
    delta: putDelta(S, K, T, r, sigma),
    gamma: gamma(S, K, T, r, sigma),
    theta: putTheta(S, K, T, r, sigma),
    vega: vega(S, K, T, r, sigma),
    rho: putRho(S, K, T, r, sigma),
  };
}

// Generate price data for visualization
export function generatePriceData(
  K: number,
  T: number,
  r: number,
  sigma: number,
  minS: number,
  maxS: number,
  steps: number = 100
): Array<{ stockPrice: number; callPrice: number; putPrice: number; intrinsicCall: number; intrinsicPut: number }> {
  const data = [];
  const stepSize = (maxS - minS) / steps;
  
  for (let i = 0; i <= steps; i++) {
    const S = minS + i * stepSize;
    data.push({
      stockPrice: S,
      callPrice: callPrice(S, K, T, r, sigma),
      putPrice: putPrice(S, K, T, r, sigma),
      intrinsicCall: Math.max(0, S - K),
      intrinsicPut: Math.max(0, K - S),
    });
  }
  
  return data;
}

// Generate time decay data
export function generateTimeDecayData(
  S: number,
  K: number,
  r: number,
  sigma: number,
  maxT: number,
  steps: number = 100
): Array<{ daysToExpiry: number; callPrice: number; putPrice: number }> {
  const data = [];
  
  for (let i = steps; i >= 0; i--) {
    const T = (maxT * i) / steps;
    const days = Math.round(T * 365);
    data.push({
      daysToExpiry: days,
      callPrice: callPrice(S, K, T, r, sigma),
      putPrice: putPrice(S, K, T, r, sigma),
    });
  }
  
  return data.reverse();
}

// Generate Greeks sensitivity data
export function generateGreeksSensitivity(
  K: number,
  T: number,
  r: number,
  sigma: number,
  minS: number,
  maxS: number,
  steps: number = 100
): Array<{
  stockPrice: number;
  callDelta: number;
  putDelta: number;
  gamma: number;
  callTheta: number;
  putTheta: number;
  vega: number;
}> {
  const data = [];
  const stepSize = (maxS - minS) / steps;
  
  for (let i = 0; i <= steps; i++) {
    const S = minS + i * stepSize;
    const cGreeks = callGreeks(S, K, T, r, sigma);
    const pGreeks = putGreeks(S, K, T, r, sigma);
    
    data.push({
      stockPrice: S,
      callDelta: cGreeks.delta,
      putDelta: pGreeks.delta,
      gamma: cGreeks.gamma,
      callTheta: cGreeks.theta,
      putTheta: pGreeks.theta,
      vega: cGreeks.vega,
    });
  }
  
  return data;
}

// Generate volatility smile data
export function generateVolatilityData(
  S: number,
  K: number,
  T: number,
  r: number,
  minSigma: number,
  maxSigma: number,
  steps: number = 50
): Array<{ volatility: number; callPrice: number; putPrice: number }> {
  const data = [];
  const stepSize = (maxSigma - minSigma) / steps;
  
  for (let i = 0; i <= steps; i++) {
    const sigma = minSigma + i * stepSize;
    data.push({
      volatility: sigma * 100,
      callPrice: callPrice(S, K, T, r, sigma),
      putPrice: putPrice(S, K, T, r, sigma),
    });
  }
  
  return data;
}

