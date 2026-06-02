'use client';

import React, { useState, useMemo } from 'react';
import { HelpCircle, RefreshCw, CheckSquare, Square } from 'lucide-react';

interface Feature {
  word: string;
  pSpam: number; // P(word | Spam)
  pHam: number;  // P(word | Ham)
  desc: string;
}

export default function SahamiFilter() {
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(['OFFER', 'WINNER']);
  const [priorSpam, setPriorSpam] = useState<number>(0.25); // P(Spam)

  const features: Feature[] = [
    { word: 'OFFER', pSpam: 0.65, pHam: 0.08, desc: 'Commercial offer terms' },
    { word: 'WINNER', pSpam: 0.80, pHam: 0.02, desc: 'Lottery/prize indicators' },
    { word: 'MEETING', pSpam: 0.04, pHam: 0.40, desc: 'Calendar scheduling terms' },
    { word: 'PROJECT', pSpam: 0.02, pHam: 0.48, desc: 'Work-related collaboration terms' },
    { word: 'INVOICE', pSpam: 0.55, pHam: 0.05, desc: 'Billing or billing request' },
    { word: 'URGENT', pSpam: 0.60, pHam: 0.12, desc: 'Time-critical urgency keywords' }
  ];

  const handleToggle = (word: string) => {
    setSelectedFeatures(prev => 
      prev.includes(word) ? prev.filter(w => w !== word) : [...prev, word]
    );
  };

  const sahamiResult = useMemo(() => {
    const priorHam = 1 - priorSpam;
    
    // We compute: P(Spam) * PROD P(x_i | Spam) and P(Ham) * PROD P(x_i | Ham)
    // where x_i is 1 if word is selected, and 0 if word is not selected.
    // In Sahami 1998's multi-variate model, features represent binary existence.
    let spamProduct = priorSpam;
    let hamProduct = priorHam;

    const calculationRows: {
      feature: string;
      status: 'Present' | 'Absent';
      pSpamFactor: number;
      pHamFactor: number;
      runningSpam: number;
      runningHam: number;
    }[] = [];

    features.forEach(({ word, pSpam, pHam }) => {
      const isPresent = selectedFeatures.includes(word);
      const pSpamFactor = isPresent ? pSpam : (1 - pSpam);
      const pHamFactor = isPresent ? pHam : (1 - pHam);

      spamProduct *= pSpamFactor;
      hamProduct *= pHamFactor;

      calculationRows.push({
        feature: word,
        status: isPresent ? 'Present' : 'Absent',
        pSpamFactor,
        pHamFactor,
        runningSpam: spamProduct,
        runningHam: hamProduct
      });
    });

    const sum = spamProduct + hamProduct;
    const posteriorSpam = sum === 0 ? 0 : (spamProduct / sum) * 100;

    return {
      posteriorSpam,
      calculationRows,
      priorHam,
      finalSpamProduct: spamProduct,
      finalHamProduct: hamProduct
    };
  }, [selectedFeatures, priorSpam]);

  return (
    <div className="flex flex-col gap-6 p-2">
      <div className="flex flex-col gap-2">
        <h4 className="text-md font-bold text-white">Multi-Feature Naive Bayes Classifier</h4>
        <p className="text-xs text-zinc-400">
          This simulation represents the full Naive Bayes model used by Sahami et al. Toggle the presence of words in the email below. Watch how the probability calculations adjust step-by-step as each word features are multiplied.
        </p>
      </div>

      {/* Prior Slider */}
      <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-800/80 flex items-center justify-between gap-6 max-w-lg">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-bold text-zinc-300">Set Prior: P(Spam)</span>
          <span className="text-[10px] text-zinc-500">Initial spam baseline rate</span>
        </div>
        <div className="flex items-center gap-3 flex-grow max-w-[240px]">
          <input 
            type="range" min="0.05" max="0.95" step="0.05" value={priorSpam} 
            onChange={(e) => setPriorSpam(Number(e.target.value))}
            className="w-full h-1 bg-zinc-850 rounded accent-indigo-500"
          />
          <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 shrink-0">
            {Math.round(priorSpam * 100)}%
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Features Checklist */}
        <div className="lg:col-span-5 bg-zinc-950/40 p-4 rounded-xl border border-zinc-800/80 flex flex-col gap-3">
          <div className="flex justify-between items-center border-b border-zinc-850 pb-2">
            <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest">Email Vocab Features</span>
            <button 
              onClick={() => setSelectedFeatures(['OFFER', 'WINNER'])}
              className="text-[10px] text-zinc-500 hover:text-zinc-300 flex items-center gap-1"
            >
              <RefreshCw className="w-2.5 h-2.5" /> Reset Selection
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {features.map(({ word, pSpam, pHam, desc }) => {
              const isChecked = selectedFeatures.includes(word);
              return (
                <button
                  key={word}
                  onClick={() => handleToggle(word)}
                  className={`flex items-center justify-between p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                    isChecked 
                      ? 'bg-indigo-500/10 border-indigo-500/30 text-white' 
                      : 'bg-zinc-900/40 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-indigo-400" />
                    ) : (
                      <Square className="w-4 h-4 text-zinc-600" />
                    )}
                    <div>
                      <div className="text-xs font-bold font-mono">{word}</div>
                      <div className="text-[10px] text-zinc-500 mt-0.5">{desc}</div>
                    </div>
                  </div>
                  <div className="text-right text-[10px] font-mono text-zinc-500">
                    <div>P(w|Spam): {pSpam}</div>
                    <div>P(w|Ham): {pHam}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Calculation Table */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-zinc-950/20 border border-zinc-800/60 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-zinc-950/60 border-b border-zinc-800 text-xs font-bold text-zinc-300 uppercase tracking-wider">
              Step-by-Step Joint Probability Product
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse font-mono">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-500">
                    <th className="p-3">Feature</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Spam Term</th>
                    <th className="p-3">Ham Term</th>
                    <th className="p-3 text-right">Joint Spam</th>
                    <th className="p-3 text-right">Joint Ham</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Prior row */}
                  <tr className="border-b border-zinc-900/60 text-zinc-400">
                    <td className="p-3 font-semibold font-sans">Prior Baseline</td>
                    <td className="p-3">-</td>
                    <td className="p-3 text-zinc-500">{priorSpam.toFixed(2)}</td>
                    <td className="p-3 text-zinc-500">{(1 - priorSpam).toFixed(2)}</td>
                    <td className="p-3 text-right text-indigo-400 font-bold">{priorSpam.toFixed(4)}</td>
                    <td className="p-3 text-right text-cyan-400 font-bold">{(1 - priorSpam).toFixed(4)}</td>
                  </tr>
                  
                  {sahamiResult.calculationRows.map((row) => (
                    <tr key={row.feature} className="border-b border-zinc-900/60 hover:bg-zinc-900/20 text-zinc-300">
                      <td className="p-3 font-bold font-mono">{row.feature}</td>
                      <td className="p-3">
                        <span className={`text-[10px] font-bold px-1.5 py-0.25 rounded ${
                          row.status === 'Present' 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-zinc-800 text-zinc-400'
                        }`}>
                          {row.status}
                        </span>
                      </td>
                      <td className="p-3 text-zinc-500">{row.pSpamFactor}</td>
                      <td className="p-3 text-zinc-500">{row.pHamFactor}</td>
                      <td className="p-3 text-right text-indigo-400/80">{row.runningSpam.toExponential(3)}</td>
                      <td className="p-3 text-right text-cyan-400/80">{row.runningHam.toExponential(3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Posteriori card */}
            <div className="bg-indigo-950/15 p-4 border-t border-zinc-800/80 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="text-xs text-zinc-400 flex flex-col gap-1">
                <span>Joint Prob Ratio:</span>
                <span className="font-mono text-[10px] text-zinc-500">
                  {sahamiResult.finalSpamProduct.toExponential(3)} / ({sahamiResult.finalSpamProduct.toExponential(3)} + {sahamiResult.finalHamProduct.toExponential(3)})
                </span>
              </div>
              
              <div className="flex flex-col items-center sm:items-end">
                <span className="text-2xl font-extrabold tracking-tight text-white font-mono">
                  {sahamiResult.posteriorSpam.toFixed(2)}%
                </span>
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Posterior P(Spam | Words)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
