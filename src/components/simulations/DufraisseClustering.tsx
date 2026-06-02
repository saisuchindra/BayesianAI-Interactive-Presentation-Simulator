'use client';

import React, { useState, useMemo } from 'react';
import { RefreshCw, Play, CircleDot } from 'lucide-react';

interface Point2D {
  id: number;
  x: number;
  y: number;
  resp1: number; // Responsibility (assignment probability) for cluster 1
  resp2: number; // Responsibility (assignment probability) for cluster 2
}

interface ClusterParams {
  muX: number;
  muY: number;
  sxx: number;
  syy: number;
  sxy: number;
  weight: number;
}

export default function DufraisseClustering() {
  const [points, setPoints] = useState<Point2D[]>(() => [
    // Pre-populate with two loose clusters
    { id: 1, x: 80, y: 70, resp1: 0.8, resp2: 0.2 },
    { id: 2, x: 100, y: 60, resp1: 0.9, resp2: 0.1 },
    { id: 3, x: 75, y: 90, resp1: 0.7, resp2: 0.3 },
    { id: 4, x: 90, y: 80, resp1: 0.8, resp2: 0.2 },
    
    { id: 5, x: 210, y: 130, resp1: 0.2, resp2: 0.8 },
    { id: 6, x: 230, y: 140, resp1: 0.1, resp2: 0.9 },
    { id: 7, x: 200, y: 120, resp1: 0.3, resp2: 0.7 },
    { id: 8, x: 220, y: 110, resp1: 0.2, resp2: 0.8 }
  ]);

  // Initial cluster configurations
  const [cluster1, setCluster1] = useState<ClusterParams>({
    muX: 100, muY: 70, sxx: 400, syy: 400, sxy: 0, weight: 0.5
  });
  const [cluster2, setCluster2] = useState<ClusterParams>({
    muX: 200, muY: 130, sxx: 400, syy: 400, sxy: 0, weight: 0.5
  });

  const [iteration, setIteration] = useState<number>(0);

  // Compute 2D Gaussian density: N(x | mu, Sigma)
  const gaussianDensity = (x: number, y: number, c: ClusterParams) => {
    const dx = x - c.muX;
    const dy = y - c.muY;
    
    // Determinant of covariance matrix Sigma
    const det = c.sxx * c.syy - c.sxy * c.sxy;
    if (det <= 1e-4) return 1e-4; // avoid division by zero
    
    // Inverse matrix elements
    const invSxx = c.syy / det;
    const invSyy = c.sxx / det;
    const invSxy = -c.sxy / det;

    // Exponent: -0.5 * [dx, dy] * Sigma^-1 * [dx, dy]^T
    const exponent = -0.5 * (dx * dx * invSxx + 2 * dx * dy * invSxy + dy * dy * invSyy);
    
    // Density
    return (1.0 / (2 * Math.PI * Math.sqrt(det))) * Math.exp(exponent);
  };

  // Run 1 iteration of EM (Expectation-Maximization) with Bayesian prior regularization
  const runIteration = () => {
    if (points.length === 0) return;

    // 1. E-Step: Recompute responsibilities for each point
    const updatedPoints = points.map(pt => {
      const dens1 = gaussianDensity(pt.x, pt.y, cluster1) * cluster1.weight;
      const dens2 = gaussianDensity(pt.x, pt.y, cluster2) * cluster2.weight;
      
      const sum = dens1 + dens2;
      if (sum === 0) return { ...pt, resp1: 0.5, resp2: 0.5 };
      
      return {
        ...pt,
        resp1: dens1 / sum,
        resp2: dens2 / sum
      };
    });

    // 2. M-Step: Recompute parameters incorporating priors
    // Normal-Inverse-Wishart inspired regularization priors:
    const alpha0 = 2.0;    // Prior weight counts
    const psi0 = 600;      // Prior covariance scale (Psi diagonal components)
    const beta0 = 1.0;     // Prior mean weight
    const priorMeanX = 150; // Grid center X
    const priorMeanY = 100; // Grid center Y

    let sumR1 = 0;
    let sumR2 = 0;
    let sumR1X = 0; let sumR1Y = 0;
    let sumR2X = 0; let sumR2Y = 0;

    updatedPoints.forEach(pt => {
      sumR1 += pt.resp1;
      sumR2 += pt.resp2;
      
      sumR1X += pt.resp1 * pt.x;
      sumR1Y += pt.resp1 * pt.y;
      
      sumR2X += pt.resp2 * pt.x;
      sumR2Y += pt.resp2 * pt.y;
    });

    const totalN = points.length;

    // Cluster 1 updates
    const w1 = (sumR1 + alpha0) / (totalN + 2 * alpha0);
    const mu1X = (sumR1X + beta0 * priorMeanX) / (sumR1 + beta0);
    const mu1Y = (sumR1Y + beta0 * priorMeanY) / (sumR1 + beta0);

    let s1xx = 0; let s1yy = 0; let s1xy = 0;
    updatedPoints.forEach(pt => {
      const dx = pt.x - mu1X;
      const dy = pt.y - mu1Y;
      s1xx += pt.resp1 * dx * dx;
      s1yy += pt.resp1 * dy * dy;
      s1xy += pt.resp1 * dx * dy;
    });
    // Add prior scale regularization
    s1xx = (s1xx + psi0) / (sumR1 + alpha0);
    s1yy = (s1yy + psi0) / (sumR1 + alpha0);
    s1xy = s1xy / (sumR1 + alpha0);

    // Cluster 2 updates
    const w2 = (sumR2 + alpha0) / (totalN + 2 * alpha0);
    const mu2X = (sumR2X + beta0 * priorMeanX) / (sumR2 + beta0);
    const mu2Y = (sumR2Y + beta0 * priorMeanY) / (sumR2 + beta0);

    let s2xx = 0; let s2yy = 0; let s2xy = 0;
    updatedPoints.forEach(pt => {
      const dx = pt.x - mu2X;
      const dy = pt.y - mu2Y;
      s2xx += pt.resp2 * dx * dx;
      s2yy += pt.resp2 * dy * dy;
      s2xy += pt.resp2 * dx * dy;
    });
    // Add prior scale regularization
    s2xx = (s2xx + psi0) / (sumR2 + alpha0);
    s2yy = (s2yy + psi0) / (sumR2 + alpha0);
    s2xy = s2xy / (sumR2 + alpha0);

    setPoints(updatedPoints);
    setCluster1({ muX: mu1X, muY: mu1Y, sxx: s1xx, syy: s1yy, sxy: s1xy, weight: w1 });
    setCluster2({ muX: mu2X, muY: mu2Y, sxx: s2xx, syy: s2yy, sxy: s2xy, weight: w2 });
    setIteration(prev => prev + 1);
  };

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    
    // Add a new point with initial random responsibilities
    const newPt: Point2D = {
      id: Date.now(),
      x: clickX,
      y: clickY,
      resp1: 0.5,
      resp2: 0.5
    };
    
    setPoints(prev => [...prev, newPt]);
    setIteration(0); // reset iteration count since data changed
  };

  const handleReset = () => {
    setPoints([
      { id: 1, x: 80, y: 70, resp1: 0.8, resp2: 0.2 },
      { id: 2, x: 100, y: 60, resp1: 0.9, resp2: 0.1 },
      { id: 3, x: 75, y: 90, resp1: 0.7, resp2: 0.3 },
      { id: 4, x: 90, y: 80, resp1: 0.8, resp2: 0.2 },
      { id: 5, x: 210, y: 130, resp1: 0.2, resp2: 0.8 },
      { id: 6, x: 230, y: 140, resp1: 0.1, resp2: 0.9 },
      { id: 7, x: 200, y: 120, resp1: 0.3, resp2: 0.7 },
      { id: 8, x: 220, y: 110, resp1: 0.2, resp2: 0.8 }
    ]);
    setCluster1({ muX: 100, muY: 70, sxx: 400, syy: 400, sxy: 0, weight: 0.5 });
    setCluster2({ muX: 200, muY: 130, sxx: 400, syy: 400, sxy: 0, weight: 0.5 });
    setIteration(0);
  };

  // Convert covariance parameters to SVG ellipse rx, ry, and rotate angle
  const getEllipseParams = (c: ClusterParams) => {
    // Eigenvalues of covariance matrix Sigma
    const trace = c.sxx + c.syy;
    const det = c.sxx * c.syy - c.sxy * c.sxy;
    const term = Math.sqrt(Math.pow((c.sxx - c.syy)/2, 2) + Math.pow(c.sxy, 2));
    
    const lambda1 = trace/2 + term;
    const lambda2 = trace/2 - term;
    
    // Semi-major & semi-minor axes (scaling up for 2-standard-deviation confidence ellipse)
    const rx = 2 * Math.sqrt(Math.max(0.1, lambda1));
    const ry = 2 * Math.sqrt(Math.max(0.1, lambda2));

    // Rotation angle
    let angleRad = 0;
    if (c.sxy !== 0 || c.sxx !== c.syy) {
      angleRad = 0.5 * Math.atan2(2 * c.sxy, c.sxx - c.syy);
    }
    const angleDeg = (angleRad * 180) / Math.PI;

    return { rx, ry, angleDeg };
  };

  const e1 = useMemo(() => getEllipseParams(cluster1), [cluster1]);
  const e2 = useMemo(() => getEllipseParams(cluster2), [cluster2]);

  return (
    <div className="flex flex-col gap-6 p-2">
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="text-md font-bold text-white">Bayesian GMM Anomaly Clustering</h4>
            <p className="text-xs text-zinc-400 mt-0.5">
              Click anywhere on the plotting area to seed data points. Click "Run EM Iteration" to execute Bayesian clustering. Watch how the Gaussian confidence ellipses ( Indigo and Cyan) rotate and reshape to fit the data.
            </p>
          </div>
          <button 
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 border border-zinc-800 text-xs font-bold rounded"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset Data
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* SVG Scatter Area (8 cols) */}
        <div className="md:col-span-8 flex flex-col gap-2">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">BGMM Feature Space (Click to add points)</span>
          <div className="relative w-full h-52 bg-zinc-950/60 rounded-xl border border-zinc-850 overflow-hidden cursor-crosshair">
            <svg 
              width="100%" height="100%" viewBox="0 0 300 200" 
              onClick={handleCanvasClick}
              className="overflow-visible"
            >
              {/* Reference Grid */}
              <line x1="150" y1="0" x2="150" y2="200" stroke="#1f2937" strokeWidth="0.5" strokeDasharray="3" />
              <line x1="0" y1="100" x2="300" y2="100" stroke="#1f2937" strokeWidth="0.5" strokeDasharray="3" />

              {/* Cluster 1 Ellipse */}
              <ellipse
                cx={cluster1.muX}
                cy={cluster1.muY}
                rx={e1.rx}
                ry={e1.ry}
                transform={`rotate(${e1.angleDeg}, ${cluster1.muX}, ${cluster1.muY})`}
                fill="rgba(99, 102, 241, 0.06)"
                stroke="#6366f1"
                strokeWidth="1.5"
                className="transition-all duration-300"
              />
              {/* Cluster 1 Center */}
              <circle cx={cluster1.muX} cy={cluster1.muY} r="4" fill="#6366f1" stroke="#fff" strokeWidth="1" />

              {/* Cluster 2 Ellipse */}
              <ellipse
                cx={cluster2.muX}
                cy={cluster2.muY}
                rx={e2.rx}
                ry={e2.ry}
                transform={`rotate(${e2.angleDeg}, ${cluster2.muX}, ${cluster2.muY})`}
                fill="rgba(6, 182, 212, 0.06)"
                stroke="#06b6d4"
                strokeWidth="1.5"
                className="transition-all duration-300"
              />
              {/* Cluster 2 Center */}
              <circle cx={cluster2.muX} cy={cluster2.muY} r="4" fill="#06b6d4" stroke="#fff" strokeWidth="1" />

              {/* Data points */}
              {points.map((pt) => {
                // Color representing responsibility (mix of Indigo and Cyan)
                const r1 = Math.round(pt.resp1 * 255);
                const r2 = Math.round(pt.resp2 * 255);
                const color = `rgb(${r1}, ${Math.round(r2 * 0.7)}, ${Math.round(r1 * 0.7 + r2)})`;

                return (
                  <circle
                    key={pt.id}
                    cx={pt.x}
                    cy={pt.y}
                    r="4.5"
                    fill={color}
                    stroke="#111827"
                    strokeWidth="1.5"
                    className="animate-in zoom-in duration-200"
                  >
                    <title>{`Point assignments: Cluster 1: ${Math.round(pt.resp1 * 100)}%, Cluster 2: ${Math.round(pt.resp2 * 100)}%`}</title>
                  </circle>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Controls Panel (4 cols) */}
        <div className="md:col-span-4 bg-zinc-950/40 p-5 rounded-xl border border-zinc-800/80 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest border-b border-zinc-850 pb-2">Clustering Controls</span>
            
            <div className="flex flex-col gap-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-500 font-medium">Dataset Size:</span>
                <span className="font-mono font-bold text-white">{points.length} points</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 font-medium">EM Iteration:</span>
                <span className="font-mono font-bold text-indigo-400">{iteration}</span>
              </div>
              
              <div className="border-t border-zinc-900 pt-2.5 flex flex-col gap-2">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Cluster Mixing weights</span>
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-indigo-400 font-semibold">Cluster 1: {Math.round(cluster1.weight*100)}%</span>
                  <span className="text-cyan-400 font-semibold">Cluster 2: {Math.round(cluster2.weight*100)}%</span>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={runIteration}
            className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold rounded-lg text-white transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
          >
            <Play className="w-4 h-4 fill-current" />
            Run EM Iteration
          </button>
        </div>

      </div>
    </div>
  );
}
