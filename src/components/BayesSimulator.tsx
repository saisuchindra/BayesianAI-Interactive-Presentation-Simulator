'use client';

import React, { useState, useMemo } from 'react';
import { Mail, Settings, HelpCircle, Sparkles, Send, RefreshCw, Info } from 'lucide-react';
import { EmailItem } from '../types';

export default function BayesSimulator() {
  // 1. State Management & Controls
  const [prior, setPrior] = useState<number>(20);        // P(Spam) as percentage
  const [sensitivity, setSensitivity] = useState<number>(85); // P(Free | Spam) as percentage
  const [specificity, setSpecificity] = useState<number>(90); // P(No Free | Ham) as percentage
  const [sandboxText, setSandboxText] = useState<string>('');
  const [selectedEmail, setSelectedEmail] = useState<EmailItem | null>(null);

  // Derived values
  const fpr = useMemo(() => 100 - specificity, [specificity]); // P(Free | Ham)
  
  // Bayes formula computation
  // P(Spam|Free) = (P(Free|Spam) * P(Spam)) / (P(Free|Spam)*P(Spam) + P(Free|Ham)*P(Ham))
  const posteriorSpamGivenFree = useMemo(() => {
    const priorDec = prior / 100;
    const sensDec = sensitivity / 100;
    const fprDec = fpr / 100;
    const numerator = sensDec * priorDec;
    const denominator = numerator + fprDec * (1 - priorDec);
    return denominator === 0 ? 0 : (numerator / denominator) * 100;
  }, [prior, sensitivity, fpr]);

  // P(Ham|No Free) = (P(No Free|Ham) * P(Ham)) / (P(No Free|Ham)*P(Ham) + P(No Free|Spam)*P(Spam))
  const posteriorHamGivenNoFree = useMemo(() => {
    const priorDec = prior / 100;
    const sensDec = sensitivity / 100;
    const specDec = specificity / 100;
    const fnrDec = 1 - sensDec; // P(No Free | Spam)
    
    const numerator = specDec * (1 - priorDec);
    const denominator = numerator + fnrDec * priorDec;
    return denominator === 0 ? 0 : (numerator / denominator) * 100;
  }, [prior, sensitivity, specificity]);

  // Generate 200 emails based on current parameters
  const emails = useMemo(() => {
    const list: EmailItem[] = [];
    const total = 200;
    
    // Determine target counts based on probability rounded to nearest email
    const spamCount = Math.round(total * (prior / 100));
    const hamCount = total - spamCount;
    
    const spamWithFree = Math.round(spamCount * (sensitivity / 100));
    const spamWithoutFree = spamCount - spamWithFree;
    
    const hamWithFree = Math.round(hamCount * (fpr / 100));
    const hamWithoutFree = hamCount - hamWithFree;
    
    const spamFreeSubjects = [
      "FREE cash prize inside! Open now!",
      "Congratulations! You won a FREE cruise!",
      "Claim your FREE gift card worth $500!",
      "Urgent: Claim your free luxury watch today!",
      "Exclusive FREE access to stock market tips!",
      "Make money fast: Free tutorial inside!",
      "Get free Bitcoins now - Limited offer!",
      "Double your income with this free tool!"
    ];
    
    const spamFreeBodies = [
      "You have been selected to receive a free prize. Just click the link below to enter your bank details and claim it.",
      "Get ready to set sail! Your cruise is 100% free. Verify your identity within 24 hours to secure your ticket.",
      "We want to reward you! Click here to redeem a free $500 Amazon gift card immediately.",
      "A luxury watch is waiting for you at no cost. Just pay $9.99 shipping to receive your free gift.",
      "Learn how the pros trade. Register for our free webinar and copy our high-yield portfolio strategies.",
      "No experience required! Read this free guide to start earning thousands from home today."
    ];

    const spamNoFreeSubjects = [
      "URGENT: Verify your account immediately",
      "Earn $5000/week working from home!",
      "Enlarge your earnings with this one trick!",
      "Refinance your mortgage - low interest rates",
      "Immediate response required regarding billing",
      "Buy cheap pharmaceuticals online today"
    ];

    const spamNoFreeBodies = [
      "Your account has been suspended due to suspicious activity. Log in via our secure portal to resolve this issue.",
      "Work just 2 hours a day from your phone and make money while you sleep. Guaranteed payout weekly.",
      "Why pay full price? Get high-quality products shipped straight to your door at a fraction of retail prices.",
      "This is a final notice. Your credit score qualifies you for pre-approved refinancing. Act now before rates go up."
    ];

    const hamFreeSubjects = [
      "Free food in the breakroom at 2 PM",
      "Are you free for a call this afternoon?",
      "Slides from the free workshop on AI",
      "Free resources for our research group",
      "Ticket for the free concert tomorrow night"
    ];

    const hamFreeBodies = [
      "Hi team, there is extra pizza and free donuts in the kitchen. Help yourselves before they get cold!",
      "Hey! Let me know if you are free around 3 PM today to run through the presentation slides.",
      "Attached are the slides and code notebooks from yesterday's free tutorial on machine learning.",
      "I found some free datasets on kaggle that might be helpful for our project modeling."
    ];

    const hamNoFreeSubjects = [
      "Weekly status update report",
      "Let's catch up over coffee next Tuesday",
      "Project feedback and next milestones",
      "Re: Question about your presentation layout",
      "Draft paper feedback",
      "Did you see the new schedule change?"
    ];

    const hamNoFreeBodies = [
      "Hi everyone, here is the summary of what we accomplished this week and our plan for the next sprint.",
      "It has been a while! Let me know if you want to catch up next week for coffee or lunch.",
      "I reviewed your code changes. The layout looks clean and responsive, just verify the API endpoints.",
      "Can you please review the attached draft and send me your comments by Thursday afternoon?"
    ];

    // Helper to get random item
    const getRandom = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

    let idCounter = 1;

    // 1. Spam with "Free"
    for (let i = 0; i < spamWithFree; i++) {
      list.push({
        id: idCounter++,
        isSpam: true,
        hasFreeWord: true,
        subject: getRandom(spamFreeSubjects),
        body: getRandom(spamFreeBodies),
        score: posteriorSpamGivenFree
      });
    }

    // 2. Spam without "Free"
    for (let i = 0; i < spamWithoutFree; i++) {
      const priorDec = prior / 100;
      const fnrDec = (100 - sensitivity) / 100; // P(No Free | Spam)
      const specDec = specificity / 100;
      const num = fnrDec * priorDec;
      const den = num + specDec * (1 - priorDec);
      const postSpamGivenNoFree = den === 0 ? 0 : (num / den) * 100;
      
      list.push({
        id: idCounter++,
        isSpam: true,
        hasFreeWord: false,
        subject: getRandom(spamNoFreeSubjects),
        body: getRandom(spamNoFreeBodies),
        score: postSpamGivenNoFree
      });
    }

    // 3. Ham with "Free"
    for (let i = 0; i < hamWithFree; i++) {
      list.push({
        id: idCounter++,
        isSpam: false,
        hasFreeWord: true,
        subject: getRandom(hamFreeSubjects),
        body: getRandom(hamFreeBodies),
        score: posteriorSpamGivenFree
      });
    }

    // 4. Ham without "Free"
    for (let i = 0; i < hamWithoutFree; i++) {
      const priorDec = prior / 100;
      const fnrDec = (100 - sensitivity) / 100;
      const specDec = specificity / 100;
      const num = fnrDec * priorDec;
      const den = num + specDec * (1 - priorDec);
      const postSpamGivenNoFree = den === 0 ? 0 : (num / den) * 100;

      list.push({
        id: idCounter++,
        isSpam: false,
        hasFreeWord: false,
        subject: getRandom(hamNoFreeSubjects),
        body: getRandom(hamNoFreeBodies),
        score: postSpamGivenNoFree
      });
    }

    // Shuffle the list so spam/ham are mixed in the grid
    return list.sort(() => Math.random() - 0.5);
  }, [prior, sensitivity, specificity, posteriorSpamGivenFree, fpr]);

  // Sandbox calculations
  const sandboxAnalysis = useMemo(() => {
    if (!sandboxText.trim()) return { spamProb: prior, matches: [] as string[] };
    
    // Simple keywords from Sahami 1998
    const spamKeywords = {
      'free': { spamLikelihood: 0.85, hamLikelihood: 0.15 },
      'money': { spamLikelihood: 0.70, hamLikelihood: 0.05 },
      'win': { spamLikelihood: 0.75, hamLikelihood: 0.03 },
      'click': { spamLikelihood: 0.65, hamLikelihood: 0.10 },
      'offer': { spamLikelihood: 0.60, hamLikelihood: 0.12 },
      'guarantee': { spamLikelihood: 0.55, hamLikelihood: 0.02 },
      'urgent': { spamLikelihood: 0.62, hamLikelihood: 0.08 },
      'meeting': { spamLikelihood: 0.05, hamLikelihood: 0.40 },
      'project': { spamLikelihood: 0.02, hamLikelihood: 0.50 },
      'schedule': { spamLikelihood: 0.03, hamLikelihood: 0.35 }
    };

    const textLower = sandboxText.toLowerCase();
    const foundKeywords: string[] = [];
    
    let spamProduct = prior / 100;
    let hamProduct = (100 - prior) / 100;

    Object.entries(spamKeywords).forEach(([word, probs]) => {
      // Check if word exists in text (using boundary check for accuracy)
      const regex = new RegExp(`\\b${word}\\b`, 'i');
      if (regex.test(textLower)) {
        foundKeywords.push(word);
        spamProduct *= probs.spamLikelihood;
        hamProduct *= probs.hamLikelihood;
      }
    });

    // If no keywords matched, probability is just the prior
    if (foundKeywords.length === 0) {
      return {
        spamProb: prior,
        matches: []
      };
    }

    const totalProb = spamProduct + hamProduct;
    const spamProb = totalProb === 0 ? 0 : (spamProduct / totalProb) * 100;

    return {
      spamProb,
      matches: foundKeywords
    };
  }, [sandboxText, prior]);

  // Speedometer Needle rotation calculation (0% = -90deg, 100% = 90deg)
  const needleRotation = useMemo(() => {
    const score = sandboxText.trim() ? sandboxAnalysis.spamProb : prior;
    return (score / 100) * 180 - 90;
  }, [sandboxText, sandboxAnalysis.spamProb, prior]);

  // Count classes in grid
  const counts = useMemo(() => {
    let spamCount = 0;
    let hamCount = 0;
    let hasFreeSpam = 0;
    let hasFreeHam = 0;
    
    emails.forEach(e => {
      if (e.isSpam) {
        spamCount++;
        if (e.hasFreeWord) hasFreeSpam++;
      } else {
        hamCount++;
        if (e.hasFreeWord) hasFreeHam++;
      }
    });

    return { spamCount, hamCount, hasFreeSpam, hasFreeHam, total: emails.length };
  }, [emails]);

  return (
    <div className="flex flex-col gap-8 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Introduction & Quick Setup */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-zinc-900/40 p-6 rounded-2xl border border-zinc-800/80 backdrop-blur-md">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-indigo-400" />
            Bayes' Theorem Visual Laboratory
          </h2>
          <p className="text-sm text-zinc-400 mt-1 max-w-2xl">
            Interact with the sliders to change dataset configurations. Observe how prior beliefs and test conditional likelihoods dictate the posterior probability in real-time.
          </p>
        </div>
        <button 
          onClick={() => {
            setPrior(20);
            setSensitivity(85);
            setSpecificity(90);
            setSandboxText('');
            setSelectedEmail(null);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-900 border border-zinc-700 text-sm font-semibold rounded-lg text-white transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          Reset Parameters
        </button>
      </div>

      {/* Main Grid: Controls + Math vs Tree Diagram */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Controls & Math (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Controls Box */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-5">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-zinc-800 pb-3">
              <Settings className="w-5 h-5 text-indigo-400" />
              Dataset Controls
            </h3>
            
            {/* Prior: P(Spam) */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-zinc-300 flex items-center gap-1.5">
                  Prior: P(Spam)
                  <span className="group relative cursor-help text-zinc-500 hover:text-zinc-400">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-2 bg-black border border-zinc-800 text-xs text-zinc-400 rounded shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                      The base probability of an email being spam before checking for key terms.
                    </span>
                  </span>
                </span>
                <span className="text-sm font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">{prior}%</span>
              </div>
              <input 
                type="range" min="1" max="99" value={prior} 
                onChange={(e) => setPrior(Number(e.target.value))}
                className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500" 
              />
              <div className="flex justify-between text-[10px] text-zinc-500">
                <span>Rare Spam (1%)</span>
                <span>Common Spam (99%)</span>
              </div>
            </div>

            {/* Sensitivity: P("Free" | Spam) */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-zinc-300 flex items-center gap-1.5">
                  Sensitivity: P("Free" | Spam)
                  <span className="group relative cursor-help text-zinc-500 hover:text-zinc-400">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-2 bg-black border border-zinc-800 text-xs text-zinc-400 rounded shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                      True Positive Rate: The probability that a spam email contains the keyword "Free".
                    </span>
                  </span>
                </span>
                <span className="text-sm font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">{sensitivity}%</span>
              </div>
              <input 
                type="range" min="0" max="100" value={sensitivity} 
                onChange={(e) => setSensitivity(Number(e.target.value))}
                className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500" 
              />
              <div className="flex justify-between text-[10px] text-zinc-500">
                <span>Rarely matches (0%)</span>
                <span>Always matches (100%)</span>
              </div>
            </div>

            {/* Specificity: P(No "Free" | Ham) */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-zinc-300 flex items-center gap-1.5">
                  Specificity: P(No "Free" | Ham)
                  <span className="group relative cursor-help text-zinc-500 hover:text-zinc-400">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-2 bg-black border border-zinc-800 text-xs text-zinc-400 rounded shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                      True Negative Rate: The probability that a ham (clean) email does NOT contain "Free".
                    </span>
                  </span>
                </span>
                <span className="text-sm font-mono font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">{specificity}%</span>
              </div>
              <input 
                type="range" min="0" max="100" value={specificity} 
                onChange={(e) => setSpecificity(Number(e.target.value))}
                className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyan-500" 
              />
              <div className="flex justify-between text-[10px] text-zinc-500">
                <span>False Pos. High (0%)</span>
                <span>No False Pos. (100%)</span>
              </div>
            </div>

            <div className="bg-zinc-950/50 rounded-xl p-3 border border-zinc-800 flex items-center gap-3">
              <Info className="w-5 h-5 text-cyan-400 shrink-0" />
              <div className="text-xs text-zinc-400">
                Derived False Positive Rate, <span className="font-semibold text-zinc-300">P("Free" | Ham) = {fpr}%</span>
              </div>
            </div>
          </div>

          {/* Step-by-Step Math Solver */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-zinc-800 pb-3">
              <span className="font-serif italic text-indigo-400">f(x)</span>
              Step-by-Step Bayes Solver
            </h3>
            
            <div className="flex flex-col gap-4 text-sm text-zinc-300 leading-relaxed">
              <div>
                We want to calculate the probability of an email being <span className="text-red-400 font-semibold">Spam</span> given that it contains the word <span className="text-cyan-400 font-semibold">"Free"</span>:
              </div>

              {/* Step 1: formula */}
              <div className="math-block p-4 rounded-xl flex flex-col gap-3 font-mono text-xs">
                <div className="text-indigo-400 font-bold border-b border-zinc-800/80 pb-1.5">1. Formula Definition</div>
                <div className="overflow-x-auto py-1">
                  P(Spam | "Free") = [P("Free" | Spam) × P(Spam)] / P("Free")
                </div>
              </div>

              {/* Step 2: expansion */}
              <div className="math-block p-4 rounded-xl flex flex-col gap-3 font-mono text-xs">
                <div className="text-indigo-400 font-bold border-b border-zinc-800/80 pb-1.5">2. Total Probability Expansion P("Free")</div>
                <div className="overflow-x-auto py-1 whitespace-nowrap">
                  P("Free") = [P("Free"|Spam) × P(Spam)] + [P("Free"|Ham) × P(Ham)]
                </div>
              </div>

              {/* Step 3: values substitution */}
              <div className="math-block p-4 rounded-xl flex flex-col gap-3 font-mono text-xs">
                <div className="text-indigo-400 font-bold border-b border-zinc-800/80 pb-1.5">3. Values Substitution</div>
                <div className="flex flex-col gap-1.5 text-zinc-400">
                  <div>• P(Spam) = {prior/100}</div>
                  <div>• P(Ham) = {(100-prior)/100}</div>
                  <div>• P("Free" | Spam) = {sensitivity/100}</div>
                  <div>• P("Free" | Ham) = {fpr/100}</div>
                </div>
                <div className="border-t border-zinc-800/80 pt-2 text-zinc-200 overflow-x-auto whitespace-nowrap">
                  P("Free") = ({sensitivity/100} × {prior/100}) + ({fpr/100} × {(100-prior)/100})
                  <br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= {((sensitivity/100)*(prior/100)).toFixed(4)} + {((fpr/100)*((100-prior)/100)).toFixed(4)}
                  <br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= {(((sensitivity/100)*(prior/100)) + ((fpr/100)*((100-prior)/100))).toFixed(4)}
                </div>
              </div>

              {/* Final calculation */}
              <div className="math-block p-4 rounded-xl border border-indigo-500/30 bg-indigo-950/20 flex flex-col gap-2 font-mono text-xs">
                <div className="text-emerald-400 font-bold border-b border-zinc-800/80 pb-1.5">4. Posterior Probability Result</div>
                <div className="text-[13px] text-white py-1">
                  P(Spam | "Free") = {((sensitivity/100)*(prior/100)).toFixed(4)} / {(((sensitivity/100)*(prior/100)) + ((fpr/100)*((100-prior)/100))).toFixed(4)}
                  <br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= <span className="text-emerald-400 font-bold text-sm">{(posteriorSpamGivenFree).toFixed(2)}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Email Grid & SVG Tree (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* SVG Probability Tree Diagram */}
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-zinc-800 pb-3 mb-4">
              <RefreshCw className="w-5 h-5 text-indigo-400" />
              SVG Probability Flow Tree
            </h3>
            <div className="flex justify-center bg-zinc-950/40 p-4 rounded-xl border border-zinc-800/50">
              <svg width="100%" height="240" viewBox="0 0 600 240" className="max-w-xl text-xs font-mono">
                {/* Node coordinates:
                    Root: 60, 120
                    Spam: 240, 60
                    Ham: 240, 180
                    Spam-Free: 460, 30
                    Spam-NoFree: 460, 90
                    Ham-Free: 460, 150
                    Ham-NoFree: 460, 210
                */}

                {/* Paths */}
                {/* Root -> Spam */}
                <line 
                  x1="80" y1="120" x2="220" y2="60" 
                  stroke={prior > 50 ? '#6366f1' : '#4b5563'} 
                  strokeWidth={1.5 + (prior/100)*8} 
                  opacity={0.3 + (prior/100)*0.7}
                  className="transition-all duration-300"
                />
                {/* Root -> Ham */}
                <line 
                  x1="80" y1="120" x2="220" y2="180" 
                  stroke={(100-prior) > 50 ? '#06b6d4' : '#4b5563'} 
                  strokeWidth={1.5 + ((100-prior)/100)*8} 
                  opacity={0.3 + ((100-prior)/100)*0.7}
                  className="transition-all duration-300"
                />

                {/* Spam -> SpamFree */}
                <line 
                  x1="260" y1="60" x2="440" y2="30" 
                  stroke={sensitivity > 50 ? '#10b981' : '#4b5563'} 
                  strokeWidth={1.5 + (sensitivity/100)*6}
                  opacity={0.3 + (sensitivity/100)*0.7}
                  className="transition-all duration-300"
                />
                {/* Spam -> SpamNoFree */}
                <line 
                  x1="260" y1="60" x2="440" y2="90" 
                  stroke={(100-sensitivity) > 50 ? '#ef4444' : '#4b5563'} 
                  strokeWidth={1.5 + ((100-sensitivity)/100)*6}
                  opacity={0.3 + ((100-sensitivity)/100)*0.7}
                  className="transition-all duration-300"
                />

                {/* Ham -> HamFree */}
                <line 
                  x1="260" y1="180" x2="440" y2="150" 
                  stroke={fpr > 50 ? '#ef4444' : '#4b5563'} 
                  strokeWidth={1.5 + (fpr/100)*6}
                  opacity={0.3 + (fpr/100)*0.7}
                  className="transition-all duration-300"
                />
                {/* Ham -> HamNoFree */}
                <line 
                  x1="260" y1="180" x2="440" y2="210" 
                  stroke={specificity > 50 ? '#10b981' : '#4b5563'} 
                  strokeWidth={1.5 + (specificity/100)*6}
                  opacity={0.3 + (specificity/100)*0.7}
                  className="transition-all duration-300"
                />

                {/* Node Circles & Labels */}
                {/* Root */}
                <circle cx="60" cy="120" r="14" fill="#1f2937" stroke="#9ca3af" strokeWidth="2" />
                <text x="60" y="124" fill="#ffffff" textAnchor="middle" fontWeight="bold">N</text>
                <text x="60" y="148" fill="#9ca3af" textAnchor="middle" fontSize="10">200 Emails</text>

                {/* Spam */}
                <circle cx="240" cy="60" r="14" fill="#1f2937" stroke="#6366f1" strokeWidth="2" />
                <text x="240" y="64" fill="#ffffff" textAnchor="middle" fontWeight="bold">S</text>
                <text x="240" y="38" fill="#a5b4fc" textAnchor="middle" fontWeight="semibold">Spam ({prior}%)</text>
                <text x="240" y="90" fill="#9ca3af" textAnchor="middle" fontSize="10">n = {counts.spamCount}</text>

                {/* Ham */}
                <circle cx="240" cy="180" r="14" fill="#1f2937" stroke="#06b6d4" strokeWidth="2" />
                <text x="240" y="184" fill="#ffffff" textAnchor="middle" fontWeight="bold">H</text>
                <text x="240" y="210" fill="#67e8f9" textAnchor="middle" fontWeight="semibold">Ham ({100-prior}%)</text>
                <text x="240" y="162" fill="#9ca3af" textAnchor="middle" fontSize="10">n = {counts.hamCount}</text>

                {/* SpamFree */}
                <circle cx="460" cy="30" r="10" fill="#10b981" />
                <text x="480" y="34" fill="#a7f3d0" textAnchor="start" fontWeight="semibold">Contains "Free" ({counts.hasFreeSpam} items)</text>

                {/* SpamNoFree */}
                <circle cx="460" cy="90" r="10" fill="#ef4444" />
                <text x="480" y="94" fill="#fca5a5" textAnchor="start">No "Free" ({counts.spamCount - counts.hasFreeSpam} items)</text>

                {/* HamFree */}
                <circle cx="460" cy="150" r="10" fill="#ef4444" />
                <text x="480" y="154" fill="#fca5a5" textAnchor="start">Contains "Free" ({counts.hasFreeHam} items)</text>

                {/* HamNoFree */}
                <circle cx="460" cy="210" r="10" fill="#10b981" />
                <text x="480" y="214" fill="#a7f3d0" textAnchor="start" fontWeight="semibold">No "Free" ({counts.hamCount - counts.hasFreeHam} items)</text>
              </svg>
            </div>
          </div>

          {/* Email Grid Panel */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Mail className="w-5 h-5 text-indigo-400" />
                Dynamic Grid (200 Emails)
              </h3>
              <div className="flex items-center gap-4 text-xs font-semibold text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-red-500/25 border border-red-500/60 inline-block"></span>
                  Spam ({counts.spamCount})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-blue-500/25 border border-blue-500/60 inline-block"></span>
                  Ham ({counts.hamCount})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-zinc-800 border-2 border-indigo-400 inline-block"></span>
                  Has "Free" ({counts.hasFreeSpam + counts.hasFreeHam})
                </span>
              </div>
            </div>

            <p className="text-xs text-zinc-400">
              Interactive Grid representation. Click on any envelope to inspect the email contents, verify its metadata, and see its computed spam probability score.
            </p>

            {/* Grid display: 10 rows, 20 columns */}
            <div className="grid grid-cols-10 sm:grid-cols-20 gap-1.5 p-3 bg-zinc-950/40 rounded-xl border border-zinc-800/60">
              {emails.map((email) => {
                const isSpam = email.isSpam;
                const hasFree = email.hasFreeWord;
                
                // Color codes
                let bgStyle = "bg-blue-500/10 border-blue-500/30 hover:bg-blue-500/20";
                if (isSpam) {
                  bgStyle = "bg-red-500/10 border-red-500/30 hover:bg-red-500/20";
                }
                
                let borderStyle = "border";
                if (hasFree) {
                  borderStyle = "border-2 border-indigo-400 shadow-[0_0_8px_rgba(99,102,241,0.4)]";
                }

                return (
                  <button
                    key={email.id}
                    onClick={() => setSelectedEmail(email)}
                    title={`Email #${email.id} (${isSpam ? 'Spam' : 'Ham'}${hasFree ? ', contains "Free"' : ''})`}
                    className={`w-full aspect-square rounded flex items-center justify-center transition-all duration-200 cursor-pointer ${bgStyle} ${borderStyle}`}
                  >
                    <Mail className={`w-4 h-4 ${hasFree ? 'text-indigo-300' : isSpam ? 'text-red-400/80' : 'text-blue-400/80'}`} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Sandbox Text Classifier & Speedometer */}
      <div className="glass-panel p-6 rounded-2xl mt-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-zinc-800 pb-3 mb-6">
          <Send className="w-5 h-5 text-indigo-400" />
          Classifier Sandbox (Multivariate Bayes Model)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Inputs & Keywords */}
          <div className="md:col-span-7 flex flex-col gap-4">
            <span className="text-sm font-semibold text-zinc-300">
              Write or paste email copy below to classify:
            </span>
            <textarea
              value={sandboxText}
              onChange={(e) => setSandboxText(e.target.value)}
              placeholder="e.g. URGENT: You won a free prize! Click here to claim your money now or reschedule our project meeting."
              rows={4}
              className="w-full bg-zinc-950 text-zinc-200 placeholder-zinc-600 rounded-xl p-4 border border-zinc-800 focus:outline-none focus:border-indigo-500 transition-all font-mono text-sm leading-relaxed"
            />
            
            {/* Keywords Legend */}
            <div>
              <div className="text-xs font-semibold text-zinc-400 mb-2">
                Monitored Classifier Keywords (and Spam Likelihoods):
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { word: 'free', pr: '85%' },
                  { word: 'money', pr: '70%' },
                  { word: 'win', pr: '75%' },
                  { word: 'click', pr: '65%' },
                  { word: 'offer', pr: '60%' },
                  { word: 'guarantee', pr: '55%' },
                  { word: 'urgent', pr: '62%' },
                  { word: 'meeting', pr: '5%' },
                  { word: 'project', pr: '2%' },
                  { word: 'schedule', pr: '3%' }
                ].map(({ word, pr }) => {
                  const isActive = sandboxAnalysis.matches.includes(word);
                  return (
                    <span 
                      key={word} 
                      className={`text-[11px] font-mono px-2.5 py-1 rounded-full border transition-all ${
                        isActive 
                          ? 'bg-indigo-500/25 border-indigo-400 text-indigo-200 font-bold scale-105 shadow-[0_0_8px_rgba(99,102,241,0.2)]' 
                          : 'bg-zinc-900/60 border-zinc-800 text-zinc-500'
                      }`}
                    >
                      {word} ({pr})
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Speedometer Gauge (5 cols) */}
          <div className="md:col-span-5 flex flex-col items-center justify-center bg-zinc-950/30 border border-zinc-800/40 rounded-xl p-6">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-4">
              Spam Probability Indicator
            </span>
            
            <div className="relative w-48 h-28 flex items-end justify-center overflow-hidden">
              {/* Semi-circle track */}
              <svg width="180" height="90" viewBox="0 0 180 90" className="absolute top-0 left-1/2 -translate-x-1/2">
                <defs>
                  <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#06b6d4" />  {/* Cyan (Ham) */}
                    <stop offset="50%" stopColor="#8b5cf6" /> {/* Purple */}
                    <stop offset="100%" stopColor="#ef4444" /> {/* Red (Spam) */}
                  </linearGradient>
                </defs>
                <path
                  d="M 10 90 A 80 80 0 0 1 170 90"
                  fill="none"
                  stroke="#27272a"
                  strokeWidth="16"
                  strokeLinecap="round"
                />
                <path
                  d="M 10 90 A 80 80 0 0 1 170 90"
                  fill="none"
                  stroke="url(#gaugeGradient)"
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * (sandboxText.trim() ? sandboxAnalysis.spamProb : prior)) / 100}
                  className="transition-all duration-500 ease-out"
                />
              </svg>

              {/* Needle */}
              <div 
                className="absolute w-1 h-20 bg-white origin-bottom rounded-full transition-transform duration-500 ease-out"
                style={{ 
                  transform: `rotate(${needleRotation}deg)`, 
                  bottom: '0px',
                  boxShadow: '0 0 10px rgba(255,255,255,0.5)'
                }}
              />
              {/* Pin */}
              <div className="absolute w-4 h-4 bg-zinc-900 border-2 border-white rounded-full z-10 bottom-[-8px]" />
            </div>

            <div className="mt-4 flex flex-col items-center">
              <span className="text-3xl font-extrabold tracking-tight text-white font-mono">
                {(sandboxText.trim() ? sandboxAnalysis.spamProb : prior).toFixed(1)}%
              </span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded mt-2 border ${
                (sandboxText.trim() ? sandboxAnalysis.spamProb : prior) > 60 
                  ? 'bg-red-500/10 border-red-500/20 text-red-400' 
                  : (sandboxText.trim() ? sandboxAnalysis.spamProb : prior) > 30 
                    ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' 
                    : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              }`}>
                {(sandboxText.trim() ? sandboxAnalysis.spamProb : prior) > 60 
                  ? 'Likely SPAM' 
                  : (sandboxText.trim() ? sandboxAnalysis.spamProb : prior) > 30 
                    ? 'SUSPICIOUS' 
                    : 'Likely HAM'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Email Inspector Modal */}
      {selectedEmail && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div 
            className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex justify-between items-center bg-zinc-950/60 px-6 py-4 border-b border-zinc-800/80">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-indigo-400" />
                <span className="text-sm font-semibold text-zinc-300 font-mono">Email Inspector #{selectedEmail.id}</span>
              </div>
              <button 
                onClick={() => setSelectedEmail(null)}
                className="text-zinc-400 hover:text-white text-xs font-bold px-2.5 py-1 rounded bg-zinc-800/60 hover:bg-zinc-800 border border-zinc-700/50"
              >
                Close
              </button>
            </div>

            {/* Email Metadata */}
            <div className="px-6 py-4 bg-zinc-950/30 flex flex-col gap-2 border-b border-zinc-800/50 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-500">True Classification:</span>
                <span className={`font-bold px-2 py-0.5 rounded ${
                  selectedEmail.isSpam 
                    ? 'bg-red-500/15 text-red-400 border border-red-500/30' 
                    : 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                }`}>
                  {selectedEmail.isSpam ? 'SPAM' : 'HAM'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Contains word "Free":</span>
                <span className={`font-bold ${selectedEmail.hasFreeWord ? 'text-emerald-400' : 'text-zinc-400'}`}>
                  {selectedEmail.hasFreeWord ? 'Yes (Triggers Rule)' : 'No'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-zinc-500">Posterior P(Spam | Contains Keyword):</span>
                <span className="font-mono font-bold text-indigo-300 text-sm bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">
                  {selectedEmail.score.toFixed(2)}%
                </span>
              </div>
            </div>

            {/* Email Body */}
            <div className="p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-xs text-zinc-500 font-semibold uppercase">Subject:</span>
                <span className="text-sm font-bold text-white leading-relaxed">{selectedEmail.subject}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-zinc-500 font-semibold uppercase">Body:</span>
                <p className="text-sm text-zinc-300 bg-zinc-950/50 p-4 rounded-xl border border-zinc-800/60 leading-relaxed font-mono">
                  {selectedEmail.body}
                </p>
              </div>
            </div>

            {/* Footer explaining posterior */}
            <div className="bg-zinc-950/60 p-4 border-t border-zinc-800/80 flex items-start gap-2.5 text-xs text-zinc-400">
              <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                {selectedEmail.hasFreeWord ? (
                  <span>
                    Because this email contains "Free", its spam rating jumped from the prior rate of <strong className="text-white">{prior}%</strong> to <strong className="text-indigo-300">{selectedEmail.score.toFixed(1)}%</strong>.
                  </span>
                ) : (
                  <span>
                    Without the keyword "Free", the conditional likelihood reduces the spam probability from the prior of <strong className="text-white">{prior}%</strong> down to <strong className="text-indigo-300">{selectedEmail.score.toFixed(1)}%</strong>.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
