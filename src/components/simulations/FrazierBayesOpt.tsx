'use client';

import React, { useState, useMemo } from 'react';
import { RefreshCw, Sparkles, HelpCircle } from 'lucide-react';

// Math helpers
function erf(x: number): number {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p  = 0.3275911;

  const sign = x < 0 ? -1 : 1;
  const t = Math.abs(x);
  const tmp = 1.0 + p * t;
  const d = 1.0 - (((((a5 / tmp + a4) / tmp + a3) / tmp + a2) / tmp + a1) / tmp) * Math.exp(-t * t);
  return sign * d;
}

function normalCDF(x: number): number {
  return 0.5 * (1.0 + erf(x / Math.sqrt(2)));
}

function normalPDF(x: number): number {
  return (1.0 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * x * x);
}

// 3x3 or NxN matrix inversion helper using Gauss-Jordan elimination
function invertMatrix(matrix: number[][]): number[][] | null {
  const n = matrix.length;
  // Create identity matrix
  const adj: number[][] = [];
  for (let i = 0; i < n; i++) {
    adj[i] = [];
    for (let j = 0; j < n; j++) {
      adj[i][j] = i === j ? 1 : 0;
    }
  }

  // Copy original
  const mat = matrix.map(row => [...row]);

  for (let i = 0; i < n; i++) {
    // Find pivot
    let pivotRow = i;
    for (let j = i + 1; j < n; j++) {
      if (Math.abs(mat[j][i]) > Math.abs(mat[pivotRow][i])) {
        pivotRow = j;
      }
    }

    // Swap rows
    if (pivotRow !== i) {
      const tempMat = mat[i];
      mat[i] = mat[pivotRow];
      mat[pivotRow] = tempMat;

      const tempAdj = adj[i];
      adj[i] = adj[pivotRow];
      adj[pivotRow] = tempAdj;
    }

    const pivot = mat[i][i];
    if (Math.abs(pivot) < 1e-9) {
      return null; // Singular matrix
    }

    // Divide row by pivot
    for (let j = 0; j < n; j++) {
      mat[i][j] /= pivot;
      adj[i][j] /= pivot;
    }

    // Eliminate column
    for (let k = 0; k < n; k++) {
      if (k !== i) {
        const factor = mat[k][i];
        for (let j = 0; j < n; j++) {
          mat[k][j] -= factor * mat[i][j];
          adj[k][j] -= factor * adj[i][j];
        }
      }
    }
  }

  return adj;
}

export default function FrazierBayesOpt() {
  // Observed points
  const [points, setPoints] = useState<{ x: number; y: number }[]>([
    { x: 0.15, y: 0.28 },
    { x: 0.55, y: -0.62 },
    { x: 0.85, y: 0.72 }
  ]);

  // Target true function: f(x) = sin(6x) * cos(3x)
  const trueFunction = (x: number) => {
    return Math.sin(6 * x) * Math.cos(2 * x) - 0.2 * x;
  };

  // GP Constants
  const lengthScale = 0.15;
  const signalVariance = 1.0;
  const noiseVariance = 0.005; // regularization

  // RBF Kernel
  const kernel = (x1: number, x2: number) => {
    return signalVariance * Math.exp(-Math.pow(x1 - x2, 2) / (2 * Math.pow(lengthScale, 2)));
  };

  // Compute GP predictions along a grid
  const gridResolution = 80;
  const gpResult = useMemo(() => {
    const grid: { x: number; yTrue: number; yMean: number; yStd: number; ei: number }[] = [];
    const n = points.length;

    // 1. Build covariance matrix K(X, X) + noise * I
    const K: number[][] = [];
    for (let i = 0; i < n; i++) {
      K[i] = [];
      for (let j = 0; j < n; j++) {
        K[i][j] = kernel(points[i].x, points[j].x) + (i === j ? noiseVariance : 0);
      }
    }

    // 2. Invert covariance matrix
    const K_inv = n > 0 ? invertMatrix(K) : null;
    
    // Find best y value so far (for Expected Improvement)
    const bestY = n > 0 ? Math.max(...points.map(p => p.y)) : 0;

    for (let i = 0; i <= gridResolution; i++) {
      const x = i / gridResolution;
      const yTrue = trueFunction(x);
      
      let yMean = 0;
      let variance = kernel(x, x);
      
      if (n > 0 && K_inv) {
        // Compute K(x_*, X) vector
        const k_star = points.map(p => kernel(x, p.x));
        
        // Compute Mean: k_star^T * K_inv * Y
        let k_star_K_inv = Array(n).fill(0);
        for (let j = 0; j < n; j++) {
          for (let k = 0; k < n; k++) {
            k_star_K_inv[j] += k_star[k] * K_inv[k][j];
          }
        }
        
        yMean = k_star_K_inv.reduce((sum, val, idx) => sum + val * points[idx].y, 0);

        // Compute Variance: K(x_*, x_*) - k_star^T * K_inv * k_star
        let temp = 0;
        for (let j = 0; j < n; j++) {
          temp += k_star_K_inv[j] * k_star[j];
        }
        variance = Math.max(0.0001, kernel(x, x) - temp);
      }

      const yStd = Math.sqrt(variance);

      // Expected Improvement calculation
      let ei = 0;
      if (yStd > 1e-4) {
        const z = (yMean - bestY) / yStd;
        ei = (yMean - bestY) * normalCDF(z) + yStd * normalPDF(z);
      } else {
        ei = 0;
      }

      grid.push({ x, yTrue, yMean, yStd, ei });
    }

    // Find the max Expected Improvement to recommend the next sample point
    let bestEIIdx = 0;
    let maxEI = -1;
    grid.forEach((pt, idx) => {
      if (pt.ei > maxEI) {
        maxEI = pt.ei;
        bestEIIdx = idx;
      }
    });

    const recommendation = grid[bestEIIdx];

    return { grid, recommendation };
  }, [points]);

  // Click handler to add point
  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / rect.width; // 0 to 1
    
    // Map clickX to bounds of x [0, 1]
    const x = Math.min(1.0, Math.max(0.0, clickX));
    const y = trueFunction(x); // Sample from true function
    
    // Add point (up to 15 points max to keep matrix stable)
    if (points.length < 15) {
      setPoints(prev => [...prev, { x, y }]);
    }
  };

  // Convert coordinate x: [0, 1] to SVG horizontal: [15, 385]
  const toSvgX = (x: number) => 15 + x * 370;
  // Convert coordinate y: [-1.2, 1.2] to SVG vertical: [135, 15]
  const toSvgY = (y: number) => 75 - y * 50;

  // Path definitions for SVG
  const svgPaths = useMemo(() => {
    const { grid } = gpResult;
    if (grid.length === 0) return { mean: '', trueFunc: '', envelope: '', ei: '' };

    let meanPath = `M ${toSvgX(grid[0].x)} ${toSvgY(grid[0].yMean)}`;
    let truePath = `M ${toSvgX(grid[0].x)} ${toSvgY(grid[0].yTrue)}`;
    
    let upperEnvelope = `M ${toSvgX(grid[0].x)} ${toSvgY(grid[0].yMean + 2 * grid[0].yStd)}`;
    let lowerEnvelope = ``;

    let maxEIVal = Math.max(...grid.map(g => g.ei), 0.1);
    // EI path scaled to fit the Acquisition box (viewBox height 60)
    // Scale EI: [0, maxEIVal] -> [55, 5]
    const mapEiY = (eiVal: number) => 55 - (eiVal / maxEIVal) * 45;
    let eiPath = `M ${toSvgX(grid[0].x)} ${mapEiY(grid[0].ei)}`;

    for (let i = 1; i < grid.length; i++) {
      meanPath += ` L ${toSvgX(grid[i].x)} ${toSvgY(grid[i].yMean)}`;
      truePath += ` L ${toSvgX(grid[i].x)} ${toSvgY(grid[i].yTrue)}`;
      upperEnvelope += ` L ${toSvgX(grid[i].x)} ${toSvgY(grid[i].yMean + 2 * grid[i].yStd)}`;
      eiPath += ` L ${toSvgX(grid[i].x)} ${mapEiY(grid[i].ei)}`;
    }

    // Loop back for shaded envelope
    for (let i = grid.length - 1; i >= 0; i--) {
      upperEnvelope += ` L ${toSvgX(grid[i].x)} ${toSvgY(grid[i].yMean - 2 * grid[i].yStd)}`;
    }
    upperEnvelope += ' Z';

    return {
      mean: meanPath,
      trueFunc: truePath,
      envelope: upperEnvelope,
      ei: eiPath
    };
  }, [gpResult]);

  return (
    <div className="flex flex-col gap-6 p-2">
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="text-md font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              1-D Gaussian Process & Expected Improvement
            </h4>
            <p className="text-xs text-zinc-400 mt-0.5">
              Click anywhere on the GP regression canvas to "probe" the black-box function. The Gaussian Process updates its posterior mean and confidence envelope in real-time, while the acquisition function points to where you should sample next.
            </p>
          </div>
          <button 
            onClick={() => setPoints([])}
            className="flex items-center gap-1 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 border border-zinc-800 text-xs font-bold rounded"
          >
            <RefreshCw className="w-3 h-3" />
            Clear Probe Points
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* SVG Canvas (8 cols) */}
        <div className="md:col-span-8 flex flex-col gap-4">
          
          {/* Main GP Canvas */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Gaussian Process Surrogate Model (Click to add points)</span>
            <div className="relative w-full h-44 bg-zinc-950/60 rounded-xl border border-zinc-800/80 overflow-hidden cursor-crosshair">
              <svg 
                width="100%" height="100%" viewBox="0 0 400 150" 
                onClick={handleSvgClick}
                className="overflow-visible"
              >
                {/* Horizontal reference line (y=0) */}
                <line x1="0" y1="75" x2="400" y2="75" stroke="#1f2937" strokeWidth="1" />

                {/* Shaded GP Uncertainty Band (2-sigma) */}
                {svgPaths.envelope && (
                  <path 
                    d={svgPaths.envelope} 
                    fill="rgba(99, 102, 241, 0.08)" 
                    stroke="rgba(99, 102, 241, 0.15)"
                    strokeWidth="1"
                    className="transition-all duration-300"
                  />
                )}

                {/* True Ground-Truth function (Dashed line) */}
                <path 
                  d={svgPaths.trueFunc} 
                  fill="none" 
                  stroke="#4b5563" 
                  strokeWidth="1.5" 
                  strokeDasharray="4"
                />

                {/* GP Posterior Mean (Solid purple line) */}
                {svgPaths.mean && (
                  <path 
                    d={svgPaths.mean} 
                    fill="none" 
                    stroke="#6366f1" 
                    strokeWidth="2.5" 
                    className="transition-all duration-300"
                  />
                )}

                {/* Suggested Next Sample Pointer (vertical line) */}
                {gpResult.recommendation && points.length > 0 && (
                  <line 
                    x1={toSvgX(gpResult.recommendation.x)} 
                    y1="0" 
                    x2={toSvgX(gpResult.recommendation.x)} 
                    y2="150" 
                    stroke="#06b6d4" 
                    strokeWidth="1.5" 
                    strokeDasharray="2" 
                  />
                )}

                {/* Clicked sample points */}
                {points.map((pt, idx) => (
                  <circle
                    key={idx}
                    cx={toSvgX(pt.x)}
                    cy={toSvgY(pt.y)}
                    r="5"
                    fill="#10b981"
                    stroke="#000"
                    strokeWidth="1.5"
                    className="animate-in zoom-in duration-200"
                  />
                ))}
              </svg>
            </div>
          </div>

          {/* Acquisition Function Canvas */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Acquisition Function: Expected Improvement (EI)</span>
            <div className="relative w-full h-20 bg-zinc-950/60 rounded-xl border border-zinc-800/80 overflow-hidden">
              <svg width="100%" height="100%" viewBox="0 0 400 60">
                {/* Acquisition Curve */}
                {svgPaths.ei && (
                  <path 
                    d={svgPaths.ei} 
                    fill="none" 
                    stroke="#06b6d4" 
                    strokeWidth="2" 
                    className="transition-all duration-300"
                  />
                )}

                {/* Recommended point mark */}
                {gpResult.recommendation && points.length > 0 && (
                  <>
                    <line 
                      x1={toSvgX(gpResult.recommendation.x)} 
                      y1="0" 
                      x2={toSvgX(gpResult.recommendation.x)} 
                      y2="60" 
                      stroke="#06b6d4" 
                      strokeWidth="1.5" 
                      strokeDasharray="2" 
                    />
                    <circle 
                      cx={toSvgX(gpResult.recommendation.x)} 
                      cy="15" 
                      r="4" 
                      fill="#e11d48" 
                    />
                  </>
                )}
              </svg>
            </div>
          </div>

        </div>

        {/* Legend / Info panel (4 cols) */}
        <div className="md:col-span-4 bg-zinc-950/40 p-5 rounded-xl border border-zinc-800/80 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest border-b border-zinc-800 pb-2">Status & Metrics</span>
            
            <div className="flex flex-col gap-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-500 font-medium">Probe Points:</span>
                <span className="font-mono font-bold text-white">{points.length} / 15</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 font-medium">Surrogate Model:</span>
                <span className="font-semibold text-indigo-400">Gaussian Process</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 font-medium">Kernel Type:</span>
                <span className="font-mono text-zinc-400">Squared Exponential</span>
              </div>
              
              {gpResult.recommendation && points.length > 0 && (
                <div className="bg-zinc-950/80 p-3 rounded-lg border border-zinc-900 mt-2 flex flex-col gap-1.5 font-mono text-[10px] text-zinc-400">
                  <span className="text-emerald-400 font-bold border-b border-zinc-900 pb-1">BO recommendation:</span>
                  <div>Next Query X: <span className="text-white font-bold">{gpResult.recommendation.x.toFixed(3)}</span></div>
                  <div>Max EI Value: <span className="text-cyan-400 font-bold">{gpResult.recommendation.ei.toFixed(4)}</span></div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-zinc-900/30 p-2.5 rounded border border-zinc-800 text-[10px] text-zinc-500 leading-normal flex items-start gap-2">
            <HelpCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
            <span>
              <strong>Dashed line</strong> is the hidden function. <strong>Purple band</strong> is the GP confidence. Expected Improvement measures where the GP expects the function to exceed the current max.
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
