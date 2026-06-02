'use client';

import React, { useState, useMemo } from 'react';
import { HelpCircle, RefreshCw } from 'lucide-react';

type NodeState = 'TRUE' | 'FALSE' | 'UNKNOWN';

export default function HeckermanDAG() {
  // State for each node
  const [rainState, setRainState] = useState<NodeState>('UNKNOWN');
  const [sprinklerState, setSprinklerState] = useState<NodeState>('UNKNOWN');
  const [wetGrassState, setWetGrassState] = useState<NodeState>('UNKNOWN');

  // Define CPTs (Conditional Probability Tables)
  // P(R)
  const pRain = 0.20;

  // P(S | R)
  const pSprinklerGivenRain = {
    true: 0.05,  // If it rains, the sprinkler is unlikely to be turned on
    false: 0.40  // If it does not rain, sprinkler is turned on with 40% probability
  };

  // P(W | R, S)
  const pWetGrassGivenRainSprinkler = {
    'true,true': 0.99,
    'true,false': 0.85,
    'false,true': 0.90,
    'false,false': 0.02
  };

  // Compute exact marginal probabilities using variable elimination / joint distribution lookup
  const marginals = useMemo(() => {
    // 1. Generate joint probability table (8 entries)
    const jointTable: { r: boolean; s: boolean; w: boolean; prob: number }[] = [];
    
    for (const r of [true, false]) {
      for (const s of [true, false]) {
        for (const w of [true, false]) {
          const prR = r ? pRain : (1 - pRain);
          const prS = s 
            ? (r ? pSprinklerGivenRain.true : pSprinklerGivenRain.false)
            : 1 - (r ? pSprinklerGivenRain.true : pSprinklerGivenRain.false);
            
          const key = `${r},${s}`;
          const rawWProb = pWetGrassGivenRainSprinkler[key as keyof typeof pWetGrassGivenRainSprinkler];
          const prW = w ? rawWProb : (1 - rawWProb);

          jointTable.push({
            r, s, w,
            prob: prR * prS * prW
          });
        }
      }
    }

    // 2. Filter table based on active observations (evidence)
    let filteredTable = [...jointTable];
    
    if (rainState !== 'UNKNOWN') {
      const target = rainState === 'TRUE';
      filteredTable = filteredTable.filter(row => row.r === target);
    }
    if (sprinklerState !== 'UNKNOWN') {
      const target = sprinklerState === 'TRUE';
      filteredTable = filteredTable.filter(row => row.s === target);
    }
    if (wetGrassState !== 'UNKNOWN') {
      const target = wetGrassState === 'TRUE';
      filteredTable = filteredTable.filter(row => row.w === target);
    }

    // 3. Compute normalizer (sum of remaining joint probabilities)
    const normalizer = filteredTable.reduce((sum, row) => sum + row.prob, 0);

    if (normalizer === 0) {
      // Impossible state combination (e.g. wetGrass = false when both Rain and Sprinkler are true, which is practically impossible)
      return {
        rain: 0,
        sprinkler: 0,
        wetGrass: 0,
        isContradiction: true
      };
    }

    // 4. Marginalize each node
    let rainProbTrueSum = 0;
    let sprinklerProbTrueSum = 0;
    let wetGrassProbTrueSum = 0;

    filteredTable.forEach(row => {
      if (row.r) rainProbTrueSum += row.prob;
      if (row.s) sprinklerProbTrueSum += row.prob;
      if (row.w) wetGrassProbTrueSum += row.prob;
    });

    return {
      rain: (rainProbTrueSum / normalizer) * 100,
      sprinkler: (sprinklerProbTrueSum / normalizer) * 100,
      wetGrass: (wetGrassProbTrueSum / normalizer) * 100,
      isContradiction: false
    };
  }, [rainState, sprinklerState, wetGrassState]);

  const handleReset = () => {
    setRainState('UNKNOWN');
    setSprinklerState('UNKNOWN');
    setWetGrassState('UNKNOWN');
  };

  return (
    <div className="flex flex-col gap-6 p-2">
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="text-md font-bold text-white">Bayesian Network Belief Propagation</h4>
            <p className="text-xs text-zinc-400 mt-0.5">
              A 3-node Directed Acyclic Graph (DAG). Toggle observed nodes as TRUE or FALSE to query the network. See how conditioning propagates beliefs both downwards (causal) and upwards (evidential/explaining away).
            </p>
          </div>
          <button 
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 border border-zinc-800 text-xs font-bold rounded"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset Beliefs
          </button>
        </div>
      </div>

      {marginals.isContradiction && (
        <div className="bg-red-500/10 border border-red-500/35 p-3 rounded-lg text-xs text-red-400">
          <strong>Impossible State Warning:</strong> The chosen combination of node constraints has a joint probability of zero. Try clearing some constraints.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Network DAG (7 cols) */}
        <div className="md:col-span-7 bg-zinc-950/40 p-4 rounded-xl border border-zinc-800/80 flex items-center justify-center min-h-[250px] relative">
          
          {/* SVG Connector Lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#4b5563" />
              </marker>
            </defs>

            {/* Rain -> Sprinkler */}
            <line x1="220" y1="65" x2="110" y2="155" stroke="#4b5563" strokeWidth="2" markerEnd="url(#arrow)" />
            {/* Rain -> Wet Grass */}
            <line x1="220" y1="65" x2="220" y2="235" stroke="#4b5563" strokeWidth="2" markerEnd="url(#arrow)" />
            {/* Sprinkler -> Wet Grass */}
            <line x1="110" y1="185" x2="200" y2="255" stroke="#4b5563" strokeWidth="2" markerEnd="url(#arrow)" />
          </svg>

          {/* Nodes Container */}
          <div className="relative w-full h-[300px] flex justify-center items-center">
            
            {/* Node 1: Rain (Top Center) */}
            <div 
              className="absolute top-2 w-[160px] bg-zinc-900 border rounded-xl p-3 flex flex-col gap-2 z-10"
              style={{
                borderColor: rainState !== 'UNKNOWN' ? '#6366f1' : '#27272a',
                boxShadow: rainState !== 'UNKNOWN' ? '0 0 12px rgba(99, 102, 241, 0.15)' : 'none'
              }}
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-white font-mono">Rain (R)</span>
                <span className="text-[9px] font-mono font-bold text-indigo-400 bg-indigo-500/10 px-1 py-0.25 rounded">
                  {rainState === 'UNKNOWN' ? 'Prior' : 'Observed'}
                </span>
              </div>
              <div className="text-xl font-bold font-mono text-white mt-1 text-center">
                {marginals.rain.toFixed(1)}%
              </div>
              <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${marginals.rain}%` }} />
              </div>
              {/* Controls */}
              <div className="grid grid-cols-3 gap-1 mt-1 text-[9px] font-bold">
                <button 
                  onClick={() => setRainState('TRUE')}
                  className={`py-1 rounded border text-center ${rainState === 'TRUE' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700'}`}
                >
                  T
                </button>
                <button 
                  onClick={() => setRainState('FALSE')}
                  className={`py-1 rounded border text-center ${rainState === 'FALSE' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700'}`}
                >
                  F
                </button>
                <button 
                  onClick={() => setRainState('UNKNOWN')}
                  className="py-1 bg-zinc-950 border border-zinc-800 text-zinc-500 hover:bg-zinc-900 rounded text-center"
                >
                  Clr
                </button>
              </div>
            </div>

            {/* Node 2: Sprinkler (Middle Left) */}
            <div 
              className="absolute left-4 top-[120px] w-[160px] bg-zinc-900 border rounded-xl p-3 flex flex-col gap-2 z-10"
              style={{
                borderColor: sprinklerState !== 'UNKNOWN' ? '#6366f1' : '#27272a',
                boxShadow: sprinklerState !== 'UNKNOWN' ? '0 0 12px rgba(99, 102, 241, 0.15)' : 'none'
              }}
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-white font-mono">Sprinkler (S)</span>
                <span className="text-[9px] font-mono font-bold text-indigo-400 bg-indigo-500/10 px-1 py-0.25 rounded">
                  {sprinklerState === 'UNKNOWN' ? 'Prior' : 'Observed'}
                </span>
              </div>
              <div className="text-xl font-bold font-mono text-white mt-1 text-center">
                {marginals.sprinkler.toFixed(1)}%
              </div>
              <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${marginals.sprinkler}%` }} />
              </div>
              {/* Controls */}
              <div className="grid grid-cols-3 gap-1 mt-1 text-[9px] font-bold">
                <button 
                  onClick={() => setSprinklerState('TRUE')}
                  className={`py-1 rounded border text-center ${sprinklerState === 'TRUE' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700'}`}
                >
                  T
                </button>
                <button 
                  onClick={() => setSprinklerState('FALSE')}
                  className={`py-1 rounded border text-center ${sprinklerState === 'FALSE' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700'}`}
                >
                  F
                </button>
                <button 
                  onClick={() => setSprinklerState('UNKNOWN')}
                  className="py-1 bg-zinc-950 border border-zinc-800 text-zinc-500 hover:bg-zinc-900 rounded text-center"
                >
                  Clr
                </button>
              </div>
            </div>

            {/* Node 3: Wet Grass (Bottom Center) */}
            <div 
              className="absolute bottom-2 w-[160px] bg-zinc-900 border rounded-xl p-3 flex flex-col gap-2 z-10"
              style={{
                borderColor: wetGrassState !== 'UNKNOWN' ? '#6366f1' : '#27272a',
                boxShadow: wetGrassState !== 'UNKNOWN' ? '0 0 12px rgba(99, 102, 241, 0.15)' : 'none'
              }}
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-white font-mono">Wet Grass (W)</span>
                <span className="text-[9px] font-mono font-bold text-indigo-400 bg-indigo-500/10 px-1 py-0.25 rounded">
                  {wetGrassState === 'UNKNOWN' ? 'Prior' : 'Observed'}
                </span>
              </div>
              <div className="text-xl font-bold font-mono text-white mt-1 text-center">
                {marginals.wetGrass.toFixed(1)}%
              </div>
              <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${marginals.wetGrass}%` }} />
              </div>
              {/* Controls */}
              <div className="grid grid-cols-3 gap-1 mt-1 text-[9px] font-bold">
                <button 
                  onClick={() => setWetGrassState('TRUE')}
                  className={`py-1 rounded border text-center ${wetGrassState === 'TRUE' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700'}`}
                >
                  T
                </button>
                <button 
                  onClick={() => setWetGrassState('FALSE')}
                  className={`py-1 rounded border text-center ${wetGrassState === 'FALSE' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700'}`}
                >
                  F
                </button>
                <button 
                  onClick={() => setWetGrassState('UNKNOWN')}
                  className="py-1 bg-zinc-950 border border-zinc-800 text-zinc-500 hover:bg-zinc-900 rounded text-center"
                >
                  Clr
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* Inference explanations (5 cols) */}
        <div className="md:col-span-5 bg-zinc-950/40 p-5 rounded-xl border border-zinc-800/80 flex flex-col gap-4 text-xs">
          <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest border-b border-zinc-800 pb-2">Belief Update Insights</span>

          <div className="flex flex-col gap-3.5 leading-relaxed text-zinc-400">
            <div>
              <strong className="text-zinc-200">1. Causal Reasoning (Top-Down):</strong>
              <br />
              If you set <span className="text-white font-mono font-bold">Rain = TRUE</span>, the sprinkler probability drops to <span className="text-indigo-400 font-bold">5.0%</span>, while the Wet Grass probability climbs to <span className="text-indigo-400 font-bold">85.7%</span>.
            </div>

            <div>
              <strong className="text-zinc-200">2. Evidential Reasoning (Bottom-Up):</strong>
              <br />
              If you observe <span className="text-white font-mono font-bold">Wet Grass = TRUE</span> without knowing anything else, the probability of Rain climbs from <span className="text-white">20%</span> to <span className="text-indigo-400 font-bold">35.8%</span>, and Sprinkler climbs from <span className="text-white">33%</span> to <span className="text-indigo-400 font-bold">64.7%</span>.
            </div>

            <div>
              <strong className="text-zinc-200">3. Explaining Away:</strong>
              <br />
              Observe <span className="text-white font-mono font-bold">Wet Grass = TRUE</span>, and then observe <span className="text-white font-mono font-bold">Sprinkler = TRUE</span>. Notice that the probability of <span className="text-white font-mono font-bold">Rain</span> immediately drops down. This is because the Sprinkler "explains away" the wet grass, reducing the likelihood of Rain.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
