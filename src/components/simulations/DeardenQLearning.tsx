'use client';

import React, { useState, useMemo } from 'react';
import { Play, RefreshCw, ChevronRight, HelpCircle } from 'lucide-react';

interface GridCell {
  x: number;
  y: number;
  type: 'empty' | 'wall' | 'goal' | 'pit';
  mean: number;     // Estimated value (mean of distribution)
  variance: number; // Uncertainty (variance of distribution)
}

export default function DeardenQLearning() {
  const [agentPos, setAgentPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [stepCount, setStepCount] = useState<number>(0);
  const [episodeCount, setEpisodeCount] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [log, setLog] = useState<string[]>(['Agent initialized at (0,0) with high uncertainty.']);

  // Initialize a 4x4 maze
  const [grid, setGrid] = useState<GridCell[]>(() => {
    const list: GridCell[] = [];
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        let type: GridCell['type'] = 'empty';
        if (x === 1 && y === 1) type = 'wall';
        if (x === 2 && y === 2) type = 'wall';
        if (x === 3 && y === 3) type = 'goal'; // +10 reward
        if (x === 3 && y === 0) type = 'pit';  // -10 reward

        list.push({
          x, y, type,
          // Initial prior: 0 mean, high variance (1.0)
          mean: type === 'goal' ? 10.0 : type === 'pit' ? -10.0 : 0.0,
          variance: type === 'goal' || type === 'pit' ? 0.0 : 1.0
        });
      }
    }
    return list;
  });

  const getCell = (x: number, y: number, currentGrid = grid): GridCell | undefined => {
    return currentGrid.find(c => c.x === x && c.y === y);
  };

  // Perform one step of Bayesian Q-learning
  const stepAgent = (currentGrid = grid, currentPos = agentPos) => {
    const { x, y } = currentPos;
    const cell = getCell(x, y, currentGrid);
    if (!cell || cell.type === 'goal' || cell.type === 'pit') {
      // Already terminal, reset to start
      setAgentPos({ x: 0, y: 0 });
      setLog(prev => ['Hit terminal state! Resetting agent to start (0,0).', ...prev.slice(0, 8)]);
      return { nextGrid: currentGrid, nextPos: { x: 0, y: 0 } };
    }

    // 4 Actions: UP, DOWN, LEFT, RIGHT
    const moves = [
      { name: 'UP', dx: 0, dy: -1 },
      { name: 'DOWN', dx: 0, dy: 1 },
      { name: 'LEFT', dx: -1, dy: 0 },
      { name: 'RIGHT', dx: 1, dy: 0 }
    ];

    // Thompson Sampling: Sample a Q-value for each action from its distribution
    // and take the action with the maximum sampled value.
    // For simplicity, we model the distribution of the neighbor cell values:
    // Q_sample(s, a) ~ N(neighbor.mean, neighbor.variance)
    let bestMove = moves[0];
    let maxSampleVal = -999;
    const samples: string[] = [];

    // Simple LCG pseudo-random for normal sampling
    const normalRandom = (m: number, v: number) => {
      const u1 = Math.random() || 0.0001;
      const u2 = Math.random() || 0.0001;
      const z = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
      return m + z * Math.sqrt(v);
    };

    const validMoves = moves.map(move => {
      const nx = x + move.dx;
      const ny = y + move.dy;
      const neighbor = getCell(nx, ny, currentGrid);
      
      // If wall or out of bounds, action stays in same cell
      const targetCell = (neighbor && neighbor.type !== 'wall') ? neighbor : cell;
      
      // Sample value from Gaussian
      const sampleVal = normalRandom(targetCell.mean, targetCell.variance);
      samples.push(`${move.name}: Sampled ${sampleVal.toFixed(2)} (μ=${targetCell.mean.toFixed(1)}, σ²=${targetCell.variance.toFixed(2)})`);

      return { move, targetCell, sampleVal };
    });

    // Find best move based on samples
    const chosen = validMoves.reduce((max, item) => item.sampleVal > max.sampleVal ? item : max, validMoves[0]);
    
    const nextPos = { x: chosen.targetCell.x, y: chosen.targetCell.y };
    const reward = chosen.targetCell.type === 'goal' ? 10 : chosen.targetCell.type === 'pit' ? -10 : -0.1; // small movement cost

    // Update rules (Bayesian Normal Update):
    // 1. Shrink variance (uncertainty goes down when visited)
    // 2. Adjust mean towards target (R + gamma * max_a Q(s', a))
    const gamma = 0.9;
    const alpha = 0.25; // learning rate

    // Get max value from next state
    const nextNeighbors = moves.map(m => getCell(nextPos.x + m.dx, nextPos.y + m.dy, currentGrid)).filter(Boolean) as GridCell[];
    const maxNextMean = nextNeighbors.length > 0 ? Math.max(...nextNeighbors.map(n => n.mean)) : 0;
    const targetValue = reward + gamma * maxNextMean;

    // Create new grid with updated values for current cell
    const nextGrid = currentGrid.map(c => {
      if (c.x === x && c.y === y) {
        const newVariance = Math.max(0.02, c.variance * 0.65); // Variance decreases
        const newMean = c.mean + alpha * (targetValue - c.mean);
        return {
          ...c,
          mean: newMean,
          variance: newVariance
        };
      }
      return c;
    });

    setGrid(nextGrid);
    setAgentPos(nextPos);
    setStepCount(prev => prev + 1);

    const logMsg = `Moved ${chosen.move.name} to (${nextPos.x},${nextPos.y}) | Reward: ${reward}. Shrinking uncertainty of (${x},${y}).`;
    setLog(prev => [logMsg, ...prev.slice(0, 8)]);

    return { nextGrid, nextPos };
  };

  // Run a full episode
  const runEpisode = async () => {
    if (isRunning) return;
    setIsRunning(true);
    
    let curGrid = [...grid];
    let curPos = { ...agentPos };
    
    // Max 30 steps per episode
    for (let i = 0; i < 30; i++) {
      const cell = getCell(curPos.x, curPos.y, curGrid);
      if (cell && (cell.type === 'goal' || cell.type === 'pit')) {
        break;
      }
      
      const res = stepAgent(curGrid, curPos);
      curGrid = res.nextGrid;
      curPos = res.nextPos;
      
      // Artificial delay to make it animate nicely
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    
    setEpisodeCount(prev => prev + 1);
    setIsRunning(false);
  };

  const handleReset = () => {
    setGrid(prev => prev.map(c => ({
      ...c,
      mean: c.type === 'goal' ? 10.0 : c.type === 'pit' ? -10.0 : 0.0,
      variance: c.type === 'goal' || c.type === 'pit' ? 0.0 : 1.0
    })));
    setAgentPos({ x: 0, y: 0 });
    setStepCount(0);
    setEpisodeCount(0);
    setLog(['Simulator reset. All cells set to prior high variance.']);
  };

  return (
    <div className="flex flex-col gap-6 p-2">
      <div className="flex flex-col gap-2">
        <h4 className="text-md font-bold text-white">Interactive Bayesian Q-Learning Maze</h4>
        <p className="text-xs text-zinc-400">
          Reinforcement learning using Thompson Sampling. Instead of point estimates, the agent maintains a probability distribution over state values. Cell brightness indicates estimated utility (mean), while the blue outer glow indicates uncertainty (variance).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* The 4x4 Maze Grid (5 cols) */}
        <div className="md:col-span-5 flex flex-col items-center justify-center bg-zinc-950/40 p-5 rounded-xl border border-zinc-800/80">
          <div className="grid grid-cols-4 gap-3 w-full max-w-[280px]">
            {grid.map((cell) => {
              const isAgent = agentPos.x === cell.x && agentPos.y === cell.y;
              
              // Base colors
              let bgClass = 'bg-zinc-900 border-zinc-800';
              if (cell.type === 'wall') bgClass = 'bg-zinc-800 border-zinc-700';
              if (cell.type === 'goal') bgClass = 'bg-emerald-950 border-emerald-800 text-emerald-400';
              if (cell.type === 'pit') bgClass = 'bg-red-950 border-red-900 text-red-400';

              // Value scale for empty cells: mean determines color intensity
              let cellColorStyle = {};
              if (cell.type === 'empty' && cell.mean !== 0) {
                if (cell.mean > 0) {
                  // green shade
                  const intensity = Math.min(0.7, cell.mean / 10);
                  cellColorStyle = { backgroundColor: `rgba(16, 185, 129, ${intensity})` };
                } else {
                  // red shade
                  const intensity = Math.min(0.7, Math.abs(cell.mean) / 10);
                  cellColorStyle = { backgroundColor: `rgba(239, 68, 68, ${intensity})` };
                }
              }

              // Glow ring size based on variance (0 to 1)
              const glowStyle = cell.type === 'empty' && cell.variance > 0.05 ? {
                boxShadow: `0 0 ${cell.variance * 14}px rgba(6, 182, 212, ${cell.variance * 0.5})`,
                borderWidth: '1.5px',
                borderColor: `rgba(6, 182, 212, ${0.2 + cell.variance * 0.6})`
              } : {};

              return (
                <div
                  key={`${cell.x}-${cell.y}`}
                  style={{ ...cellColorStyle, ...glowStyle }}
                  className={`w-full aspect-square rounded-xl flex flex-col items-center justify-center relative font-mono transition-all duration-300 border ${bgClass}`}
                >
                  {/* Grid labels */}
                  <span className="absolute top-1 left-1.5 text-[8px] text-zinc-500">
                    {cell.x},{cell.y}
                  </span>

                  {cell.type === 'wall' ? (
                    <span className="text-[10px] font-bold text-zinc-600">WALL</span>
                  ) : cell.type === 'goal' ? (
                    <span className="text-xs font-black text-emerald-400">+10 GOAL</span>
                  ) : cell.type === 'pit' ? (
                    <span className="text-xs font-black text-red-400">-10 PIT</span>
                  ) : (
                    <div className="flex flex-col items-center">
                      <span className="text-[10px] font-bold text-white">
                        {cell.mean.toFixed(1)}
                      </span>
                      <span className="text-[8px] text-cyan-400">
                        σ²:{cell.variance.toFixed(2)}
                      </span>
                    </div>
                  )}

                  {/* Agent overlay */}
                  {isAgent && (
                    <div className="absolute inset-1.5 bg-indigo-500/80 border border-white rounded-lg flex items-center justify-center shadow-lg animate-pulse-slow">
                      <ChevronRight className="w-5 h-5 text-white transform -rotate-90" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Stats below grid */}
          <div className="flex justify-between w-full mt-4 text-[10px] text-zinc-500 font-mono">
            <span>Steps: {stepCount}</span>
            <span>Episodes: {episodeCount}</span>
          </div>
        </div>

        {/* Controls and Logs (7 cols) */}
        <div className="md:col-span-7 flex flex-col gap-4">
          <div className="flex gap-2.5">
            <button
              onClick={() => stepAgent()}
              disabled={isRunning}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 disabled:bg-zinc-900 border border-zinc-700 text-xs font-bold rounded-lg text-white transition-all cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
              Step Agent
            </button>
            <button
              onClick={runEpisode}
              disabled={isRunning}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900/40 text-xs font-bold rounded-lg text-white transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
            >
              <Play className="w-4 h-4 fill-current" />
              {isRunning ? 'Running...' : 'Run Episode'}
            </button>
            <button
              onClick={handleReset}
              className="px-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 rounded-lg transition-all"
              title="Reset Grid"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* Logs */}
          <div className="bg-zinc-950/20 border border-zinc-800/60 rounded-xl p-4 flex flex-col gap-2">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-850 pb-1.5">Simulation log</span>
            <div className="h-32 overflow-y-auto flex flex-col gap-1 text-[10px] font-mono text-zinc-400 leading-normal">
              {log.map((msg, idx) => (
                <div key={idx} className="border-b border-zinc-900/40 pb-1">
                  {msg}
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
