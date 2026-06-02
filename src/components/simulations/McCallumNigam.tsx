'use client';

import React, { useState, useMemo } from 'react';
import { HelpCircle, RefreshCw, AlertCircle } from 'lucide-react';

interface WordProb {
  word: string;
  spamProb: number; // P(w | Spam)
  hamProb: number;  // P(w | Ham)
}

export default function McCallumNigam() {
  const [wordCounts, setWordCounts] = useState<Record<string, number>>({
    'FREE': 2,
    'MONEY': 1,
    'MEETING': 0,
    'PROJECT': 0
  });

  const vocab: WordProb[] = [
    { word: 'FREE', spamProb: 0.75, hamProb: 0.10 },
    { word: 'MONEY', spamProb: 0.60, hamProb: 0.05 },
    { word: 'MEETING', spamProb: 0.05, hamProb: 0.45 },
    { word: 'PROJECT', spamProb: 0.02, hamProb: 0.40 }
  ];

  const priorSpam = 0.3; // P(Spam)
  const priorHam = 0.7;  // P(Ham)

  // 1. Multi-variate Bernoulli Event Model
  // P(Spam | d) under Bernoulli
  const bernoulliResult = useMemo(() => {
    let spamProduct = priorSpam;
    let hamProduct = priorHam;
    
    const steps: string[] = [];
    
    vocab.forEach(({ word, spamProb, hamProb }) => {
      const isPresent = wordCounts[word] > 0;
      if (isPresent) {
        spamProduct *= spamProb;
        hamProduct *= hamProb;
        steps.push(`• '${word}' is Present: multiply by P(${word}|Spam)=${spamProb} / P(${word}|Ham)=${hamProb}`);
      } else {
        spamProduct *= (1 - spamProb);
        hamProduct *= (1 - hamProb);
        steps.push(`• '${word}' is Absent: multiply by (1-P(${word}|Spam))=${(1 - spamProb).toFixed(2)} / (1-P(${word}|Ham))=${(1 - hamProb).toFixed(2)}`);
      }
    });

    const sum = spamProduct + hamProduct;
    const finalSpam = sum === 0 ? 0 : (spamProduct / sum) * 100;
    
    return {
      score: finalSpam,
      spamProduct,
      hamProduct,
      steps
    };
  }, [wordCounts]);

  // 2. Multinomial Event Model
  const multinomialResult = useMemo(() => {
    let spamProduct = priorSpam;
    let hamProduct = priorHam;
    
    const steps: string[] = [];

    vocab.forEach(({ word, spamProb, hamProb }) => {
      const count = wordCounts[word];
      if (count > 0) {
        spamProduct *= Math.pow(spamProb, count);
        hamProduct *= Math.pow(hamProb, count);
        steps.push(`• '${word}' appears ${count}x: multiply by P(${word}|Spam)^${count}=${Math.pow(spamProb, count).toFixed(4)} / P(${word}|Ham)^${count}=${Math.pow(hamProb, count).toFixed(4)}`);
      } else {
        // Under standard multinomial classifier, we only multiply by seen words 
        // (or sometimes smooth/ignore absent ones in simple setups, we follow standard term frequency product)
        steps.push(`• '${word}' appears 0x: ignored in term-product`);
      }
    });

    const sum = spamProduct + hamProduct;
    const finalSpam = sum === 0 ? 0 : (spamProduct / sum) * 100;

    return {
      score: finalSpam,
      spamProduct,
      hamProduct,
      steps
    };
  }, [wordCounts]);

  return (
    <div className="flex flex-col gap-6 p-2">
      <div className="flex flex-col gap-2">
        <h4 className="text-md font-bold text-white">Event Model Comparison Sandbox</h4>
        <p className="text-xs text-zinc-400">
          Adjust the count for each keyword. See how the Multi-variate Bernoulli model (which only registers binary presence/absence) differs from the Multinomial model (which multiplies likelihoods exponentially for recurring words).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Controls */}
        <div className="md:col-span-4 bg-zinc-950/40 p-4 rounded-xl border border-zinc-800/80 flex flex-col gap-4">
          <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest border-b border-zinc-800 pb-2">Word Counts in Email</span>
          
          {vocab.map(({ word, spamProb, hamProb }) => (
            <div key={word} className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-xs font-semibold">
                <span className="font-mono text-indigo-300">{word}</span>
                <span className="text-zinc-400 text-[10px]">P(Spam|Ham): {spamProb}/{hamProb}</span>
              </div>
              <div className="flex items-center gap-3">
                <input 
                  type="range" min="0" max="4" value={wordCounts[word] || 0} 
                  onChange={(e) => setWordCounts(prev => ({ ...prev, [word]: Number(e.target.value) }))}
                  className="w-full h-1 bg-zinc-800 rounded accent-indigo-500"
                />
                <span className="font-mono text-xs font-bold bg-zinc-900 border border-zinc-800 px-2.5 py-0.5 rounded text-white shrink-0">
                  {wordCounts[word]}x
                </span>
              </div>
            </div>
          ))}

          <button 
            onClick={() => setWordCounts({ 'FREE': 2, 'MONEY': 1, 'MEETING': 0, 'PROJECT': 0 })}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 text-xs rounded transition-all mt-2"
          >
            <RefreshCw className="w-3 h-3" />
            Reset counts (Free 2x)
          </button>
        </div>

        {/* Results */}
        <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Bernoulli Card */}
          <div className="bg-zinc-950/20 border border-zinc-800/60 rounded-xl p-5 flex flex-col gap-4">
            <div className="flex justify-between items-start border-b border-zinc-800 pb-2">
              <div>
                <h5 className="text-sm font-bold text-white">Multi-variate Bernoulli</h5>
                <span className="text-[10px] text-zinc-500">Generative binary distribution</span>
              </div>
              <span className="text-xs font-bold font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">Binary</span>
            </div>
            
            <div className="flex flex-col justify-between flex-grow">
              <div className="flex flex-col gap-2">
                <div className="text-[10px] font-mono text-zinc-400 bg-zinc-950/80 p-2.5 rounded border border-zinc-900/60 flex flex-col gap-1">
                  <span className="text-indigo-400 border-b border-zinc-800 pb-0.5 font-bold">Inference Steps:</span>
                  {bernoulliResult.steps.map((st, i) => <div key={i}>{st}</div>)}
                </div>
              </div>
              
              <div className="mt-4 border-t border-zinc-800/60 pt-3 flex flex-col items-center">
                <span className="text-2xl font-extrabold tracking-tight text-white font-mono">
                  {bernoulliResult.score.toFixed(2)}%
                </span>
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold mt-1">Spam Probability</span>
              </div>
            </div>
          </div>

          {/* Multinomial Card */}
          <div className="bg-zinc-950/20 border border-indigo-500/20 rounded-xl p-5 flex flex-col gap-4 shadow-[0_0_15px_rgba(99,102,241,0.03)]">
            <div className="flex justify-between items-start border-b border-zinc-800 pb-2">
              <div>
                <h5 className="text-sm font-bold text-indigo-300">Multinomial Model</h5>
                <span className="text-[10px] text-zinc-500 font-medium">Generative frequency distribution</span>
              </div>
              <span className="text-xs font-bold font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Frequencies</span>
            </div>

            <div className="flex flex-col justify-between flex-grow">
              <div className="flex flex-col gap-2">
                <div className="text-[10px] font-mono text-zinc-400 bg-zinc-950/80 p-2.5 rounded border border-zinc-900/60 flex flex-col gap-1">
                  <span className="text-emerald-400 border-b border-zinc-800 pb-0.5 font-bold">Inference Steps:</span>
                  {multinomialResult.steps.map((st, i) => <div key={i}>{st}</div>)}
                </div>
              </div>

              <div className="mt-4 border-t border-zinc-800/60 pt-3 flex flex-col items-center">
                <span className="text-2xl font-extrabold tracking-tight text-emerald-400 font-mono">
                  {multinomialResult.score.toFixed(2)}%
                </span>
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold mt-1">Spam Probability</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-lg p-3 text-[11px] text-zinc-400 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <div>
          <strong>Theoretical Note:</strong> Under the Multi-variate Bernoulli model, receiving the spam word "FREE" 4 times has the exact same mathematical weight as receiving it 1 time. The Multinomial model, however, scales exponentially with frequency, making it far more sensitive to spam-keyword flooding.
        </div>
      </div>
    </div>
  );
}
