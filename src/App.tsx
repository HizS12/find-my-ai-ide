import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, TrendingUp, Zap, DollarSign, Star, Users, Cloud, CheckCircle2, RotateCcw, Share2, Award, Terminal } from 'lucide-react';

// --- DATA ---
const IDES = [
  {
    id: 'cursor',
    name: 'Cursor',
    aiQuality: 9.5,
    speed: 9,
    priceValue: 8,
    beginnerFriendly: 8,
    collaboration: 6,
    deployment: 5,
    trendScore: 9.8,
    monthlyPrice: 20,
    freeTier: true,
    bestFor: 'The leading AI-native IDE with unparalleled codebase understanding and fast autonomous edits.',
    icon: '⚡'
  },
  {
    id: 'copilot',
    name: 'GitHub Copilot (VS Code)',
    aiQuality: 8.5,
    speed: 8,
    priceValue: 7,
    beginnerFriendly: 9,
    collaboration: 9,
    deployment: 7,
    trendScore: 8.0,
    monthlyPrice: 10,
    freeTier: false, // Wait, there's a free tier for students/open source, but generally paid
    bestFor: 'The standard AI assistant deeply integrated into the world’s most popular editor.',
    icon: '🐙'
  },
  {
    id: 'replit',
    name: 'Replit',
    aiQuality: 8,
    speed: 10, // Instant environment setup
    priceValue: 8,
    beginnerFriendly: 10,
    collaboration: 10,
    deployment: 10,
    trendScore: 8.5,
    monthlyPrice: 25,
    freeTier: true,
    bestFor: 'Cloud-native powerhouse for instant built-in deployment, zero setup, and live collaboration.',
    icon: '☁️'
  },
  {
    id: 'windsurf',
    name: 'Windsurf',
    aiQuality: 9,
    speed: 9,
    priceValue: 9,
    beginnerFriendly: 7,
    collaboration: 5,
    deployment: 5,
    trendScore: 9.5,
    monthlyPrice: 15,
    freeTier: true,
    bestFor: 'Next-gen highly agentic IDE focusing on entire feature workflows, gaining massive traction.',
    icon: '🌊'
  },
  {
    id: 'vscode',
    name: 'VS Code Base (Free AI Extensions)',
    aiQuality: 7,
    speed: 8,
    priceValue: 10,
    beginnerFriendly: 8,
    collaboration: 8,
    deployment: 6,
    trendScore: 7.0,
    monthlyPrice: 0,
    freeTier: true,
    bestFor: 'The completely free DIY route. Requires setting up various free extensions like Codeium entirely on your own.',
    icon: '💻'
  }
];

const QUESTIONS = [
  {
    id: 'building',
    question: 'What are you building?',
    options: [
      { label: 'Web App', value: 'web' },
      { label: 'Mobile App', value: 'mobile' },
      { label: 'AI Startup', value: 'startup' },
      { label: 'Data Science Project', value: 'data' },
      { label: 'School Project', value: 'school' },
      { label: 'Just Learning', value: 'learning' },
    ]
  },
  {
    id: 'skill',
    question: 'What is your skill level?',
    options: [
      { label: 'Beginner', value: 'beginner' },
      { label: 'Intermediate', value: 'intermediate' },
      { label: 'Advanced', value: 'advanced' },
    ]
  },
  {
    id: 'budget',
    question: 'What is your budget?',
    options: [
      { label: 'Free Only', value: 'free' },
      { label: 'Under $20/month', value: 'budget' },
      { label: 'No Budget Limit', value: 'unlimited' },
    ]
  },
  {
    id: 'matters',
    question: 'What matters most to you?',
    options: [
      { label: 'Speed', value: 'speed' },
      { label: 'Code Quality', value: 'quality' },
      { label: 'Cheapest Option', value: 'cheap' },
      { label: 'Best AI Reasoning', value: 'reasoning' },
      { label: 'Collaboration', value: 'collab' },
    ]
  },
  {
    id: 'needs',
    question: 'Do you need...',
    options: [
      { label: 'Built-in Deployment', value: 'deploy' },
      { label: 'Team Collaboration', value: 'collab' },
      { label: 'Local Development', value: 'local' },
      { label: 'Cloud Only', value: 'cloud' },
    ]
  },
];

export default function App() {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [rankedIDEs, setRankedIDEs] = useState<any[]>([]);

  // Simulation effect for typing
  useEffect(() => {
    // Add real-time "live" jitter to trendScore internally if we want to get fancy with state
  }, []);

  const handleAnswer = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      calculateResults({ ...answers, [questionId]: value });
      setShowResults(true);
    }
  };

  const calculateResults = (finalAnswers: Record<string, string>) => {
    // Default Weights
    let w_ai = 1;
    let w_speed = 1;
    let w_price = 1;
    let w_beginner = 1;
    let w_collab = 1;
    let w_deploy = 1;
    let w_trend = 1;

    // Apply modifiers based on answers
    if (finalAnswers.skill === 'beginner') w_beginner = 3;
    if (finalAnswers.skill === 'advanced') { w_beginner = 0; w_ai = 1.5; }

    let requiresFree = false;
    if (finalAnswers.budget === 'free') { requiresFree = true; w_price = 3; }
    if (finalAnswers.budget === 'budget') w_price = 1.5;
    if (finalAnswers.budget === 'unlimited') w_price = 0;

    if (finalAnswers.matters === 'speed') w_speed = 3;
    if (finalAnswers.matters === 'quality') w_ai = 2;
    if (finalAnswers.matters === 'cheap') w_price = 3;
    if (finalAnswers.matters === 'reasoning') w_ai = 3;
    if (finalAnswers.matters === 'collab') w_collab = 3;

    if (finalAnswers.needs === 'deploy') w_deploy = 3;
    if (finalAnswers.needs === 'collab') w_collab = 2.5;

    const scored = IDES.map(ide => {
      let penalty = 0;
      if (requiresFree && !ide.freeTier) penalty = -50; // Heavily penalize if free is required but none exists
      if (finalAnswers.needs === 'cloud' && ide.id !== 'replit') penalty -= 10;
      if (finalAnswers.needs === 'local' && ide.id === 'replit') penalty -= 10;

      const rawScore =
        (ide.aiQuality * w_ai) +
        (ide.speed * w_speed) +
        (ide.priceValue * w_price) +
        (ide.beginnerFriendly * w_beginner) +
        (ide.collaboration * w_collab) +
        (ide.deployment * w_deploy) +
        (ide.trendScore * w_trend);

      const maxPossibleRaw =
        10 * (w_ai + w_speed + w_price + w_beginner + w_collab + w_deploy + w_trend);

      const normalizedScore = ((rawScore / maxPossibleRaw) * 10) + penalty;
      const finalScore = Math.max(0, Math.min(10, normalizedScore));

      // Generate localized reasoning
      let reason = '';
      if (requiresFree && ide.freeTier) reason += 'Perfect fit for your free budget. ';
      if (finalAnswers.matters === 'reasoning' && ide.aiQuality >= 9) reason += 'Top-tier AI intelligence handling complex logic. ';
      if (finalAnswers.needs === 'deploy' && ide.deployment >= 9) reason += 'Seamless all-in-one deployment built right in. ';
      if (finalAnswers.skill === 'beginner' && ide.beginnerFriendly >= 8) reason += 'Super easy learning curve for new developers. ';
      if (!reason) reason = ide.bestFor;

      return {
        ...ide,
        score: finalScore.toFixed(1),
        reason
      };
    }).sort((a, b) => parseFloat(b.score) - parseFloat(a.score));

    setRankedIDEs(scored);
  };

  const restart = () => {
    setCurrentStep(0);
    setAnswers({});
    setShowResults(false);
    setRankedIDEs([]);
  };

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full point-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full point-events-none" />

      <main className="relative z-10 w-full max-w-3xl mx-auto">

        <header className="text-center mb-12">
          <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex justify-center items-center gap-3 mb-4">
            <div className="bg-primary/20 p-3 rounded-xl border border-primary/30">
              <Terminal className="text-primary w-8 h-8" />
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
              AI IDE <span className="text-primary">Leaderboard</span>
            </h1>
          </motion.div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-slate-400 text-lg">
            Find the ultimate coding assistant tailored to your exact workflow.
          </motion.p>
        </header>

        <AnimatePresence mode="wait">
          {!showResults ? (
            <motion.div
              key="quiz"
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="glass-panel p-8"
            >
              <div className="mb-8">
                <div className="flex justify-between text-sm text-slate-400 mb-2 font-medium">
                  <span>Question {currentStep + 1} of {QUESTIONS.length}</span>
                  <span>{Math.round(((currentStep) / QUESTIONS.length) * 100)}%</span>
                </div>
                <div className="w-full bg-surface rounded-full h-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentStep) / QUESTIONS.length) * 100}%` }}
                    className="bg-primary h-2 rounded-full"
                  />
                </div>
              </div>

              <h2 className="text-3xl font-bold mb-8 text-white">
                {QUESTIONS[currentStep].question}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {QUESTIONS[currentStep].options.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => handleAnswer(QUESTIONS[currentStep].id, opt.value)}
                    className="p-6 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-primary/50 transition-all text-left group flex items-center justify-between"
                  >
                    <span className="text-lg font-medium text-slate-200 group-hover:text-white">{opt.label}</span>
                    <div className="w-5 h-5 rounded-full border-2 border-slate-600 group-hover:border-primary flex items-center justify-center">
                      <div className="w-2.5 h-2.5 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary mb-4 font-semibold text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  Analysis Complete
                </div>
                <h2 className="text-3xl font-bold text-white">Your Top Match</h2>
              </div>

              {rankedIDEs.map((ide, idx) => {
                const isFirst = idx === 0;
                const isHighestTrend = rankedIDEs.reduce((max, obj) => obj.trendScore > max.trendScore ? obj : max).id === ide.id;

                return (
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: idx * 0.15 }}
                    key={ide.id}
                    className={`relative ${isFirst ? 'glass-panel border-primary/40 p-1 bg-gradient-to-b from-primary/10 to-transparent shadow-[0_0_40px_rgba(234,179,8,0.15)]' : 'glass-panel p-1 border-white/5 opacity-90 hover:opacity-100 transition-opacity'}`}
                  >
                    {isFirst && (
                      <div className="absolute -top-3 -right-3 bg-primary text-black text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-lg transform rotate-[-5deg]">
                        <Trophy className="w-3 h-3" /> #1 Best For You
                      </div>
                    )}

                    <div className="bg-surface/80 rounded-[14px] p-6">
                      <div className="flex flex-col sm:flex-row gap-6 justify-between items-start">

                        <div className="flex gap-4">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 ${isFirst ? 'bg-primary/20 border border-primary/30' : 'bg-white/5 border border-white/10'}`}>
                            {ide.icon}
                          </div>
                          <div>
                            <div className="flex items-center gap-3 mb-1">
                              <h3 className={`text-2xl font-bold ${isFirst ? 'text-white' : 'text-slate-200'}`}>{ide.name}</h3>
                              {isHighestTrend && (
                                <span className="flex items-center gap-1 text-xs font-semibold bg-red-500/10 text-red-400 px-2 py-0.5 rounded-md border border-red-500/20">
                                  <TrendingUp className="w-3 h-3" /> Trending
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-slate-400">
                              <span className="flex items-center gap-1"><Star className="w-4 h-4 text-yellow-500" /> {ide.score}/10</span>
                              <span className="flex items-center gap-1"><DollarSign className="w-4 h-4" /> {ide.monthlyPrice === 0 ? 'Free' : `$${ide.monthlyPrice}/mo`}</span>
                              {ide.freeTier && <span className="text-green-400 bg-green-400/10 px-2 rounded-full text-xs py-0.5 border border-green-400/20">Free Tier</span>}
                            </div>
                          </div>
                        </div>

                        {/* Visual Score Bar for desktop */}
                        <div className="hidden sm:block w-32 shrink-0">
                          <div className="text-xs text-slate-500 mb-1 font-medium tracking-wide">MATCH SCORE</div>
                          <div className="h-2 bg-white/5 rounded-full overflow-hidden w-full">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${parseFloat(ide.score) * 10}%` }}
                              transition={{ duration: 1, delay: 0.5 + (idx * 0.1) }}
                              className={`h-full rounded-full ${isFirst ? 'bg-primary' : 'bg-slate-400'}`}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 text-slate-300 leading-relaxed text-sm bg-white/5 p-4 rounded-xl border border-white/5">
                        <p>{ide.reason}</p>
                      </div>

                    </div>
                  </motion.div>
                );
              })}

              <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12">
                <button onClick={restart} className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium transition-colors border border-white/10">
                  <RotateCcw className="w-4 h-4" /> Retake Quiz
                </button>
                <button className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-black hover:bg-primary/90 font-bold transition-all shadow-[0_0_20px_rgba(234,179,8,0.3)] hover:shadow-[0_0_30px_rgba(234,179,8,0.5)]">
                  <Share2 className="w-4 h-4" /> Share Results
                </button>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
