'use client';

import React, { useState, useMemo } from 'react';
import { HelpCircle, RefreshCw } from 'lucide-react';

export default function BlundellUncertainty() {
  const [mean, setMean] = useState<number>(0.8);
  const [std, setStd] = useState<number>(0.2);
  const [seed, setSeed] = useState<number>(1);

  // Toy dataset for regression lines
  const dataPoints = [
    { x: -1.5, y: -1.2 },
    { x: -0.5, y: -0.3 },
    { x: 0, y: 0.1 },
    { x: 0.8, y: 0.7 },
    { x: 1.6, y: 1.3 }
  ];

  // Helper to sample using Box-Muller transform for deterministic pseudo-random values based on seed
  const samples = useMemo(() => {
    const list: number[] = [];
    const count = 10;
    
    // Simple LCG pseudo-random generator
    let currentSeed = seed;
    const random = () => {
      const x = Math.sin(currentSeed++) * 10000;
      return x - Math.floor(x);
    };

    for (let i = 0; i < count; i++) {
      // Box-Muller transform to get standard normal
      const u1 = random();
      const u2 = random();
      const z = Math.sqrt(-2.0 * Math.log(u1 || 0.0001)) * Math.cos(2.0 * Math.PI * u2);
      // Scale by std and shift by mean
      list.push(mean + z * std);
    }
    return list;
  }, [mean, std, seed]);

  // Generate coordinates for weight PDF curve (Gaussian shape)
  const pdfPoints = useMemo(() => {
    const points: { x: number; y: number }[] = [];
    const minW = -3.0;
    const maxW = 3.0;
    const steps = 60;
    const stepSize = (maxW - minW) / steps;

    for (let i = 0; i <= steps; i++) {
      const w = minW + i * stepSize;
      // standard gaussian equation: 1/(std * sqrt(2pi)) * e^-( (w-mean)^2 / 2std^2 )
      const exponent = -Math.pow(w - mean, 2) / (2 * Math.pow(std, 2));
      const y = (1.0 / (std * Math.sqrt(2 * Math.PI))) * Math.exp(exponent);
      points.push({ x: w, y });
    }
    return points;
  }, [mean, std]);

  // Map PDF coordinates to SVG viewBox (300 x 120)
  const svgPdfPath = useMemo(() => {
    if (pdfPoints.length === 0) return '';
    
    // Scale w: [-3, 3] -> [10, 290]
    // Scale y: [0, maxPdfHeight] -> [110, 10]
    const mapX = (w: number) => 150 + w * 45;
    
    // Find max y to scale the height
    const maxY = 1.0 / (std * Math.sqrt(2 * Math.PI));
    const mapY = (val: number) => 110 - (val / Math.max(maxY, 1.0)) * 90;

    let path = `M ${mapX(pdfPoints[0].x)} ${mapY(pdfPoints[0].y)}`;
    for (let i = 1; i < pdfPoints.length; i++) {
      path += ` L ${mapX(pdfPoints[i].x)} ${mapY(pdfPoints[i].y)}`;
    }
    return path;
  }, [pdfPoints, std]);

  return (
    <div className="flex flex-col gap-6 p-2">
      <div className="flex flex-col gap-2">
        <h4 className="text-md font-bold text-white">Weight Uncertainty (Bayes by Backprop)</h4>
        <p className="text-xs text-zinc-400">
          Learn a probability distribution over neural network weights instead of fixed values. Adjust the weight parameter's mean ($\mu$) and standard deviation ($\sigma$). Watch how weight sampling generates diverse linear regression functions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Controls */}
        <div className="md:col-span-4 bg-zinc-950/40 p-4 rounded-xl border border-zinc-800/80 flex flex-col gap-5">
          <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest border-b border-zinc-800 pb-2">Variational Posterior q(w|θ)</span>

          {/* Mean Slider */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="text-zinc-300">Mean Weight: μ</span>
              <span className="font-mono text-indigo-400 font-bold bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">{mean.toFixed(2)}</span>
            </div>
            <input 
              type="range" min="-2" max="2" step="0.1" value={mean} 
              onChange={(e) => setMean(Number(e.target.value))}
              className="w-full h-1 bg-zinc-800 rounded accent-indigo-500"
            />
          </div>

          {/* Std Dev Slider */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="text-zinc-300">Standard Dev: σ (Uncertainty)</span>
              <span className="font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">{std.toFixed(2)}</span>
            </div>
            <input 
              type="range" min="0.08" max="1.5" step="0.02" value={std} 
              onChange={(e) => setStd(Number(e.target.value))}
              className="w-full h-1 bg-zinc-800 rounded accent-emerald-500"
            />
          </div>

          <button 
            onClick={() => setSeed(prev => prev + 1)}
            className="flex items-center justify-center gap-1.5 px-3 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-bold rounded text-white transition-all mt-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Resample Weights
          </button>
        </div>

        {/* Charts Panel */}
        <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Weight PDF chart */}
          <div className="bg-zinc-950/20 border border-zinc-800/60 rounded-xl p-4 flex flex-col gap-3">
            <div className="border-b border-zinc-800 pb-1.5 flex justify-between items-center">
              <span className="text-xs font-bold text-white">Weight Density PDF</span>
              <span className="text-[10px] font-mono text-zinc-500">q(w) ~ N(μ, σ²)</span>
            </div>
            
            <div className="relative w-full h-32 bg-zinc-950/40 rounded-lg overflow-hidden border border-zinc-900/60">
              <svg width="100%" height="100%" viewBox="0 0 300 120" className="overflow-visible">
                {/* Reference Grid */}
                <line x1="150" y1="0" x2="150" y2="110" stroke="#27272a" strokeDasharray="3" />
                <line x1="0" y1="110" x2="300" y2="110" stroke="#3f3f46" />
                
                {/* Bell Curve */}
                <path d={svgPdfPath} fill="none" stroke="#6366f1" strokeWidth="2.5" className="transition-all duration-150" />
                
                {/* Labels */}
                <text x="150" y="118" fill="#52525b" fontSize="8" textAnchor="middle">0</text>
                <text x="60" y="118" fill="#52525b" fontSize="8" textAnchor="middle">-2</text>
                <text x="240" y="118" fill="#52525b" fontSize="8" textAnchor="middle">+2</text>
              </svg>
            </div>
            
            <span className="text-[10px] text-zinc-500 leading-normal">
              High uncertainty (large σ) flattens the curve, indicating a wide range of plausible weight values.
            </span>
          </div>

          {/* Regression plot */}
          <div className="bg-zinc-950/20 border border-zinc-800/60 rounded-xl p-4 flex flex-col gap-3">
            <div className="border-b border-zinc-800 pb-1.5 flex justify-between items-center">
              <span className="text-xs font-bold text-white">Sampled Fits (10 passes)</span>
              <span className="text-[10px] font-mono text-zinc-500">y = w_i * x</span>
            </div>

            <div className="relative w-full h-32 bg-zinc-950/40 rounded-lg overflow-hidden border border-zinc-900/60">
              <svg width="100%" height="100%" viewBox="0 0 200 120">
                {/* Coordinate Grid */}
                <line x1="100" y1="0" x2="100" y2="120" stroke="#18181b" />
                <line x1="0" y1="60" x2="200" y2="60" stroke="#18181b" />

                {/* Regression Lines: y = w*x
                    Map x: [-2, 2] -> [10, 190]
                    Map y: [-2, 2] -> [110, 10]
                */}
                {samples.map((w, idx) => {
                  const x1 = -2;
                  const y1 = w * x1;
                  const x2 = 2;
                  const y2 = w * x2;
                  
                  const mapX = (x: number) => 100 + x * 45;
                  const mapY = (y: number) => 60 - y * 25;

                  return (
                    <line
                      key={idx}
                      x1={mapX(x1)}
                      y1={mapY(y1)}
                      x2={mapX(x2)}
                      y2={mapY(y2)}
                      stroke="#06b6d4"
                      strokeWidth="1.5"
                      opacity="0.25"
                      className="transition-all duration-300"
                    />
                  );
                })}

                {/* Mean line */}
                <line
                  x1={100 + (-2) * 45}
                  y1={60 - (mean * -2) * 25}
                  x2={100 + (2) * 45}
                  y2={60 - (mean * 2) * 25}
                  stroke="#6366f1"
                  strokeWidth="2"
                  className="transition-all duration-300"
                />

                {/* Data Points */}
                {dataPoints.map((pt, idx) => (
                  <circle
                    key={idx}
                    cx={100 + pt.x * 45}
                    cy={60 - pt.y * 25}
                    r="3.5"
                    fill="#10b981"
                    stroke="#000"
                    strokeWidth="1"
                  />
                ))}
              </svg>
            </div>

            <span className="text-[10px] text-zinc-500 leading-normal">
              Cyan lines represent model predictions from different sampled weights. Green dots represent the training data.
            </span>
          </div>

        </div>

      </div>
    </div>
  );
}
