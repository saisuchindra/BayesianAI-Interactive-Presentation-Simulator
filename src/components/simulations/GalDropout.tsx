'use client';

import React, { useState, useMemo } from 'react';
import { Play, RefreshCw, Layers } from 'lucide-react';

export default function GalDropout() {
  const [dropoutRate, setDropoutRate] = useState<number>(0.3);
  const [numPasses, setNumPasses] = useState<number>(15);
  const [isSampling, setIsSampling] = useState<boolean>(false);
  const [completedPasses, setCompletedPasses] = useState<number>(0);
  const [seed, setSeed] = useState<number>(12);

  // We have a base function: y = sin(x) + noise
  // We want to show prediction passes. Let's model a neural network regression.
  // We'll define a set of data points concentrated in the range [-1.5, 1.5].
  // Outside this range, there are no data points, so model uncertainty (variance of dropout passes) will explode.
  const trainingData = [
    { x: -1.2, y: -0.93 },
    { x: -0.8, y: -0.72 },
    { x: -0.3, y: -0.29 },
    { x: 0.2, y: 0.19 },
    { x: 0.7, y: 0.64 },
    { x: 1.2, y: 0.93 }
  ];

  // Helper to generate deterministic random floats based on seed
  const makeRandom = (localSeed: number) => {
    let s = localSeed;
    return () => {
      const x = Math.sin(s++) * 10000;
      return x - Math.floor(x);
    };
  };

  // Run the forward passes
  const forwardPasses = useMemo(() => {
    const passes: { points: { x: number; y: number }[] }[] = [];
    const pointsCount = 40;
    const minX = -2.5;
    const maxX = 2.5;
    const step = (maxX - minX) / (pointsCount - 1);
    
    const random = makeRandom(seed);

    // To simulate a neural net with dropout, we draw random basis functions (sin, cos, quad) 
    // and randomly drop some out.
    // Let's assume a layer of 6 hidden units: h_j = tanh(w_j * x + b_j)
    // When we run a pass, we randomly zero out each hidden unit with probability equal to dropoutRate.
    const numHidden = 6;
    const weights = [0.8, -1.2, 2.1, -0.5, 1.5, -1.8];
    const biases = [-0.5, 0.8, -1.0, 0.2, 0.5, -0.3];
    const outWeights = [0.6, -0.8, 1.0, 0.5, -0.7, 0.9];

    for (let p = 0; p < numPasses; p++) {
      // Determine active nodes for this pass
      const mask = Array.from({ length: numHidden }, () => random() > dropoutRate);
      
      const pathPoints: { x: number; y: number }[] = [];
      for (let i = 0; i < pointsCount; i++) {
        const x = minX + i * step;
        
        // Compute forward pass with active nodes
        let y = 0;
        let activeCount = 0;
        for (let j = 0; j < numHidden; j++) {
          if (mask[j]) {
            const h = Math.tanh(weights[j] * x + biases[j]);
            y += h * outWeights[j];
            activeCount++;
          }
        }
        
        // Scale prediction to look nice
        // Scaling term to prevent complete collapse when too many nodes drop
        const scaleFactor = activeCount > 0 ? (numHidden / activeCount) : 1;
        y = y * scaleFactor * 0.7;

        pathPoints.push({ x, y });
      }
      passes.push({ points: pathPoints });
    }

    return passes;
  }, [dropoutRate, numPasses, seed]);

  // Compute Mean and Standard Deviation Envelope across all passes
  const uncertaintyStats = useMemo(() => {
    if (forwardPasses.length === 0) return { mean: [], upper: [], lower: [] };
    
    const pointsCount = forwardPasses[0].points.length;
    const meanPoints: { x: number; y: number }[] = [];
    const upperPoints: { x: number; y: number }[] = [];
    const lowerPoints: { x: number; y: number }[] = [];

    for (let i = 0; i < pointsCount; i++) {
      const x = forwardPasses[0].points[i].x;
      const yValues = forwardPasses.map(p => p.points[i].y);
      
      // Calculate Mean
      const sum = yValues.reduce((a, b) => a + b, 0);
      const meanY = sum / yValues.length;
      
      // Calculate Std Dev
      const variance = yValues.reduce((a, b) => a + Math.pow(b - meanY, 2), 0) / yValues.length;
      const stdDev = Math.sqrt(variance);

      meanPoints.push({ x, y: meanY });
      
      // We scale the stdDev slightly to make it highly visible
      upperPoints.push({ x, y: meanY + stdDev * 1.5 });
      lowerPoints.push({ x, y: meanY - stdDev * 1.5 });
    }

    return {
      mean: meanPoints,
      upper: upperPoints,
      lower: lowerPoints
    };
  }, [forwardPasses]);

  // Trigger Sampling Animation
  const runSampling = () => {
    setIsSampling(true);
    setCompletedPasses(0);
    
    let currentPass = 0;
    const interval = setInterval(() => {
      currentPass += 2;
      if (currentPass >= numPasses) {
        clearInterval(interval);
        setCompletedPasses(numPasses);
        setIsSampling(false);
      } else {
        setCompletedPasses(currentPass);
      }
    }, 150);
  };

  // Convert points to SVG coordinates (Width: 360, Height: 180)
  // Range X: [-2.5, 2.5] -> [15, 345]
  // Range Y: [-2.0, 2.0] -> [165, 15]
  const mapX = (x: number) => 180 + x * 66;
  const mapY = (y: number) => 90 - y * 38;

  const svgPaths = useMemo(() => {
    const list = forwardPasses.map(p => {
      let path = `M ${mapX(p.points[0].x)} ${mapY(p.points[0].y)}`;
      for (let i = 1; i < p.points.length; i++) {
        path += ` L ${mapX(p.points[i].x)} ${mapY(p.points[i].y)}`;
      }
      return path;
    });

    // Mean path
    let meanPath = '';
    if (uncertaintyStats.mean.length > 0) {
      meanPath = `M ${mapX(uncertaintyStats.mean[0].x)} ${mapY(uncertaintyStats.mean[0].y)}`;
      for (let i = 1; i < uncertaintyStats.mean.length; i++) {
        meanPath += ` L ${mapX(uncertaintyStats.mean[i].x)} ${mapY(uncertaintyStats.mean[i].y)}`;
      }
    }

    // Shaded envelope path (Upper curve then back along Lower curve)
    let envelopePath = '';
    if (uncertaintyStats.upper.length > 0 && uncertaintyStats.lower.length > 0) {
      envelopePath = `M ${mapX(uncertaintyStats.upper[0].x)} ${mapY(uncertaintyStats.upper[0].y)}`;
      for (let i = 1; i < uncertaintyStats.upper.length; i++) {
        envelopePath += ` L ${mapX(uncertaintyStats.upper[i].x)} ${mapY(uncertaintyStats.upper[i].y)}`;
      }
      // Loop back along the bottom
      for (let i = uncertaintyStats.lower.length - 1; i >= 0; i--) {
        envelopePath += ` L ${mapX(uncertaintyStats.lower[i].x)} ${mapY(uncertaintyStats.lower[i].y)}`;
      }
      envelopePath += ' Z';
    }

    return { list, meanPath, envelopePath };
  }, [forwardPasses, uncertaintyStats]);

  return (
    <div className="flex flex-col gap-6 p-2">
      <div className="flex flex-col gap-2">
        <h4 className="text-md font-bold text-white">Monte Carlo Dropout & Model Uncertainty</h4>
        <p className="text-xs text-zinc-400">
          Dropout at test-time acts as an approximate variational inference in deep learning. Run multiple forward passes with active dropout. Watch how predictive uncertainty is small near training data points and expands in unknown out-of-distribution regions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Controls Column */}
        <div className="md:col-span-4 bg-zinc-950/40 p-4 rounded-xl border border-zinc-800/80 flex flex-col gap-5">
          <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest border-b border-zinc-800 pb-2">Dropout Parameters</span>

          {/* Dropout Rate */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="text-zinc-300">Dropout Rate (p)</span>
              <span className="font-mono text-indigo-400 font-bold bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">{Math.round(dropoutRate*100)}%</span>
            </div>
            <input 
              type="range" min="0.10" max="0.60" step="0.05" value={dropoutRate} 
              onChange={(e) => {
                setDropoutRate(Number(e.target.value));
                setSeed(prev => prev + 1);
              }}
              className="w-full h-1 bg-zinc-800 rounded accent-indigo-500"
            />
          </div>

          {/* Forward Passes */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="text-zinc-300">MC Samples (T)</span>
              <span className="font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">{numPasses} passes</span>
            </div>
            <input 
              type="range" min="5" max="30" step="1" value={numPasses} 
              onChange={(e) => setNumPasses(Number(e.target.value))}
              className="w-full h-1 bg-zinc-800 rounded accent-emerald-500"
            />
          </div>

          <div className="flex gap-2.5 mt-2">
            <button 
              onClick={runSampling}
              disabled={isSampling}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900/40 text-xs font-bold rounded-lg text-white transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              {isSampling ? 'Sampling...' : 'Run MC Dropout'}
            </button>
            <button 
              onClick={() => {
                setSeed(prev => prev + 17);
                setCompletedPasses(0);
              }}
              className="px-3 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 border border-zinc-800 rounded-lg transition-all"
              title="Reseed Network"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Chart Column */}
        <div className="md:col-span-8 bg-zinc-950/20 border border-zinc-800/60 rounded-xl p-5 flex flex-col gap-4">
          <div className="border-b border-zinc-800 pb-2 flex justify-between items-center text-xs font-semibold text-zinc-300">
            <span>Variational Prediction Band</span>
            <div className="flex items-center gap-3 text-[10px]">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-indigo-500/10 border border-indigo-500/35 rounded inline-block"></span> ±1.5σ Envelope</span>
              <span className="flex items-center gap-1"><span className="w-3.5 h-0.5 bg-indigo-400 inline-block"></span> Mean prediction</span>
              <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block"></span> Data</span>
            </div>
          </div>

          <div className="relative w-full h-44 bg-zinc-950/50 rounded-xl border border-zinc-900/80 overflow-hidden">
            <svg width="100%" height="100%" viewBox="0 0 360 180" className="overflow-visible">
              {/* Axes */}
              <line x1="180" y1="0" x2="180" y2="180" stroke="#1f2937" strokeWidth="1" />
              <line x1="0" y1="90" x2="360" y2="90" stroke="#1f2937" strokeWidth="1" />

              {/* Shaded Standard Deviation Envelope */}
              {svgPaths.envelopePath && (
                <path 
                  d={svgPaths.envelopePath} 
                  fill="rgba(99, 102, 241, 0.08)" 
                  stroke="rgba(99, 102, 241, 0.15)"
                  strokeWidth="1"
                  className="transition-all duration-300"
                />
              )}

              {/* Dropout sample lines */}
              {svgPaths.list.map((path, idx) => {
                // If animating, only draw up to completedPasses
                if (isSampling && idx > completedPasses) return null;

                return (
                  <path
                    key={idx}
                    d={path}
                    fill="none"
                    stroke="#06b6d4"
                    strokeWidth="1.2"
                    opacity="0.22"
                    className="transition-all duration-300 animate-in fade-in"
                  />
                );
              })}

              {/* Mean Prediction line */}
              {svgPaths.meanPath && (!isSampling || completedPasses > 2) && (
                <path 
                  d={svgPaths.meanPath} 
                  fill="none" 
                  stroke="#6366f1" 
                  strokeWidth="2.2"
                  className="transition-all duration-300"
                />
              )}

              {/* Training points */}
              {trainingData.map((pt, idx) => (
                <circle
                  key={idx}
                  cx={mapX(pt.x)}
                  cy={mapY(pt.y)}
                  r="4"
                  fill="#10b981"
                  stroke="#000"
                  strokeWidth="1.5"
                />
              ))}

              {/* Highlight Region Labels */}
              <text x="180" y="15" fill="#4b5563" fontSize="8" textAnchor="middle">Training Domain [-1.2, 1.2]</text>
              <text x="40" y="165" fill="#6366f1" fontSize="9" fontWeight="bold" opacity="0.6">High Uncertainty</text>
              <text x="320" y="165" fill="#6366f1" fontSize="9" fontWeight="bold" opacity="0.6" textAnchor="end">High Uncertainty</text>
            </svg>
          </div>

          <div className="text-[10px] text-zinc-500 leading-normal flex items-start gap-2">
            <Layers className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
            <span>
              Notice how the prediction curves all converge nicely near the green training dots, but diverge wildly outside the training boundaries. This lets Bayesian neural networks signal when they encounter data they don't recognize.
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
