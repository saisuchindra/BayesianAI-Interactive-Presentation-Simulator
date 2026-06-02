'use client';

import React, { useState } from 'react';
import { Sparkles, BookOpen, Compass } from 'lucide-react';
import BayesSimulator from '../components/BayesSimulator';
import LiteratureExplorer from '../components/LiteratureExplorer';

type Tab = 'simulator' | 'literature';

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('simulator');

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-indigo-500/30">
      
      {/* Premium Header */}
      <header className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/10">
              <Sparkles className="w-5.5 h-5.5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-1.5">
                Bayesian Intelligence Lab
              </h1>
              <p className="text-[10px] text-zinc-400 font-mono">
                Interactive Probability & Machine Learning Laboratory
              </p>
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="flex bg-zinc-900/60 p-1.5 rounded-xl border border-zinc-800/80">
            <button
              onClick={() => setActiveTab('simulator')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'simulator'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850/50'
              }`}
            >
              <Compass className="w-4 h-4" />
              Bayes' Theorem Lab
            </button>
            <button
              onClick={() => setActiveTab('literature')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'literature'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850/50'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Landmark Literature
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow py-6 sm:py-10">
        {activeTab === 'simulator' ? (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-350">
            <BayesSimulator />
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-350">
            <LiteratureExplorer />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-6 bg-zinc-950/60 text-center text-xs text-zinc-600 font-mono">
        <div className="max-w-7xl mx-auto px-4">
          © {new Date().getFullYear()} Bayesian Intelligence Lab. Designed for high-fidelity interactive probability research.
        </div>
      </footer>
    </div>
  );
}
