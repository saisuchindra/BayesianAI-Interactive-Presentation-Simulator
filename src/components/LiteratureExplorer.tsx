'use client';

import React, { useState } from 'react';
import { papersData } from '../lib/papersData';
import { FileText, Calendar, User, ArrowUpRight, CheckCircle2 } from 'lucide-react';

// Import mini-simulations
import SahamiFilter from './simulations/SahamiFilter';
import McCallumNigam from './simulations/McCallumNigam';
import HeckermanDAG from './simulations/HeckermanDAG';
import DeardenQLearning from './simulations/DeardenQLearning';
import BlundellUncertainty from './simulations/BlundellUncertainty';
import GalDropout from './simulations/GalDropout';
import FrazierBayesOpt from './simulations/FrazierBayesOpt';
import DufraisseClustering from './simulations/DufraisseClustering';

export default function LiteratureExplorer() {
  const [selectedPaperId, setSelectedPaperId] = useState<string>('sahami-1998');

  const selectedPaper = papersData.find(p => p.id === selectedPaperId) || papersData[0];

  // Map paper ID to its mini-simulation component
  const renderSimulation = (id: string) => {
    switch (id) {
      case 'sahami-1998':
        return <SahamiFilter />;
      case 'mccallum-1998':
        return <McCallumNigam />;
      case 'heckerman-1995':
        return <HeckermanDAG />;
      case 'dearden-1998':
        return <DeardenQLearning />;
      case 'blundell-2015':
        return <BlundellUncertainty />;
      case 'gal-2016':
        return <GalDropout />;
      case 'frazier-2018':
        return <FrazierBayesOpt />;
      case 'dufraisse-2023':
        return <DufraisseClustering />;
      default:
        return <div className="text-zinc-500 text-xs">No simulation available for this paper.</div>;
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Paper Cards Selector: Horizontal Scrollable List */}
      <div className="flex flex-col gap-3">
        <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest px-1">Select a Landmark Paper</span>
        <div className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x scrollbar-thin">
          {papersData.map((paper) => {
            const isSelected = paper.id === selectedPaperId;
            return (
              <button
                key={paper.id}
                onClick={() => setSelectedPaperId(paper.id)}
                className={`snap-start shrink-0 w-64 p-5 rounded-2xl border text-left flex flex-col justify-between h-40 transition-all duration-350 cursor-pointer ${
                  isSelected 
                    ? 'bg-gradient-to-br from-indigo-950/40 to-indigo-900/10 border-indigo-500 shadow-[0_4px_20px_rgba(99,102,241,0.15)]' 
                    : 'bg-zinc-900/40 border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-900/60'
                }`}
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-start gap-2">
                    <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded ${
                      isSelected ? 'bg-indigo-500/20 text-indigo-300' : 'bg-zinc-850 text-zinc-400'
                    }`}>
                      {paper.year}
                    </span>
                    <FileText className={`w-4 h-4 ${isSelected ? 'text-indigo-400' : 'text-zinc-500'}`} />
                  </div>
                  <h4 className="text-xs font-bold text-white leading-snug line-clamp-2 mt-1">
                    {paper.title}
                  </h4>
                </div>
                <div className="text-[10px] text-zinc-500 line-clamp-1 border-t border-zinc-800/60 pt-2 flex items-center gap-1.5 mt-auto">
                  <User className="w-3 h-3 text-zinc-600 shrink-0" />
                  {paper.authors.split(',')[0]} et al.
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Details and Live Simulation layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Paper Info card (5 cols) */}
        <div className="xl:col-span-5 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 flex flex-col gap-6 backdrop-blur-md">
          {/* Metadata Header */}
          <div className="flex flex-col gap-3">
            <h3 className="text-lg font-extrabold text-white leading-tight">
              {selectedPaper.title}
            </h3>
            
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-zinc-400">
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-zinc-500" />
                {selectedPaper.authors}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                Published {selectedPaper.year}
              </span>
            </div>
          </div>

          {/* Abstract */}
          <div className="flex flex-col gap-2 border-t border-zinc-800/60 pt-4">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Abstract</span>
            <p className="text-xs text-zinc-300 leading-relaxed font-sans">
              {selectedPaper.abstract}
            </p>
          </div>

          {/* Key Takeaways */}
          <div className="flex flex-col gap-3">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Key Takeaways</span>
            <div className="flex flex-col gap-2">
              {selectedPaper.keyTakeaways.map((takeaway, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-zinc-300 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{takeaway}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Key Equation */}
          {selectedPaper.equation && (
            <div className="flex flex-col gap-2 bg-zinc-950/40 p-4 rounded-xl border border-zinc-850">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider font-mono">Foundational Equation</span>
              <div className="font-mono text-xs text-indigo-300 overflow-x-auto whitespace-pre py-1.5">
                {selectedPaper.equation}
              </div>
            </div>
          )}

          {/* Read PDF Button */}
          {selectedPaper.originalUrl && (
            <a
              href={selectedPaper.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-900 border border-zinc-700 text-xs font-semibold rounded-lg text-white transition-all"
            >
              Read Original Paper
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        {/* Right Column: Live Simulation (7 cols) */}
        <div className="xl:col-span-7 bg-zinc-900/20 border border-indigo-500/10 rounded-2xl p-6 backdrop-blur-md shadow-[0_8px_30px_rgba(0,0,0,0.5)]">
          <div className="flex justify-between items-center border-b border-zinc-800 pb-3 mb-6">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider font-mono">Interactive Laboratory</span>
            <span className="text-[10px] font-semibold text-zinc-500 font-mono">Running Local Simulation</span>
          </div>

          {renderSimulation(selectedPaper.id)}
        </div>

      </div>
    </div>
  );
}
