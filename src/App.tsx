import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, ArrowRight, Share2, Languages } from 'lucide-react';
import questionsData from './data/questions.json';
import resultsData from './data/results.json';
import i18nData from './data/i18n.json';
import { Question, Result, AppState, Language } from './types';

const questions = questionsData as Question[];
const results = resultsData as Record<string, Result>;
const i18n = i18nData as Record<Language, Record<string, string>>;

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('abti_lang') as Language;
    if (saved && (saved === 'zh' || saved === 'en')) return saved;
    const browserLang = navigator.language.toLowerCase();
    return browserLang.startsWith('zh') ? 'zh' : 'en';
  });

  const [state, setState] = useState<AppState>('landing');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [scores, setScores] = useState({
    Role: 0,
    Focus: 0,
    Rhythm: 0,
    Mental: 0
  });
  const [finalResult, setFinalResult] = useState<Result | null>(null);

  useEffect(() => {
    localStorage.setItem('abti_lang', lang);
  }, [lang]);

  const toggleLang = () => {
    setLang(prev => prev === 'zh' ? 'en' : 'zh');
  };

  const t = (key: string) => i18n[lang][key] || key;

  const calculatePercentage = (score: number) => {
    const left = Math.round((score / 14) * 100);
    return { left, right: 100 - left };
  };

  const startQuiz = () => {
    setScores({ Role: 0, Focus: 0, Rhythm: 0, Mental: 0 });
    setCurrentQuestionIndex(0);
    setState('quiz');
  };

  const handleAnswer = (score: number) => {
    const currentQuestion = questions[currentQuestionIndex];
    setScores(prev => ({
      ...prev,
      [currentQuestion.dimension]: prev[currentQuestion.dimension] + score
    }));

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      calculateResult();
    }
  };

  const calculateResult = () => {
    setState('loading');
    
    // Artificial delay for ceremony
    setTimeout(() => {
      // Logic from prompt:
      // Role: >= 8 -> A, <= 7 -> T
      // Focus: >= 8 -> C, <= 7 -> P
      // Rhythm: >= 8 -> O, <= 7 -> S
      // Mental: >= 8 -> E, <= 7 -> Z
      
      // I need to be careful with the score calculation.
      // The scores are updated in the handleAnswer state update, 
      // but calculateResult is called immediately after the last answer.
      // So I should use the latest scores.
      
      // Actually, handleAnswer updates state asynchronously. 
      // Let's refactor handleAnswer to pass the latest scores to calculateResult if it's the last question.
    }, 2500);
  };

  // Refactored handleAnswer to handle the last question correctly
  const handleAnswerRefactored = (score: number) => {
    const currentQuestion = questions[currentQuestionIndex];
    const newScores = {
      ...scores,
      [currentQuestion.dimension]: scores[currentQuestion.dimension] + score
    };
    setScores(newScores);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setState('loading');
      setTimeout(() => {
        const role = newScores.Role >= 8 ? 'A' : 'T';
        const focus = newScores.Focus >= 8 ? 'C' : 'P';
        const rhythm = newScores.Rhythm >= 8 ? 'O' : 'S';
        const mental = newScores.Mental >= 8 ? 'E' : 'Z';
        
        const code = `${role}${focus}${rhythm}${mental}`;
        setFinalResult(results[code]);
        setState('result');
      }, 2500);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#F5F5F0]">
      {/* Language Toggle */}
      <div className="fixed top-6 right-6 z-[100]">
        <button
          onClick={toggleLang}
          className="flex items-center gap-2 px-3 py-1.5 bg-white/80 backdrop-blur-sm border border-[#141414] text-[10px] font-bold tracking-widest hover:bg-[#141414] hover:text-[#F5F5F0] transition-all shadow-sm"
        >
          <Languages className="w-3 h-3" />
          {lang === 'zh' ? 'EN' : '中'}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {state === 'landing' && (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center min-h-screen p-6 text-center"
          >
            <div className="max-w-md w-full space-y-8">
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="space-y-2"
              >
                <div className="inline-block px-3 py-1 border border-[#141414] text-xs font-mono uppercase tracking-widest">
                  ABTI TEST
                </div>
                <h1 className="text-5xl font-black tracking-tighter leading-none whitespace-pre-line">
                  {t('appName').replace(' ', '\n')}
                </h1>
              </motion.div>

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="relative aspect-square bg-[#141414] flex items-center justify-center overflow-hidden group"
              >
                <div className="absolute inset-0 grid grid-cols-8 grid-rows-8 opacity-20">
                  {Array.from({ length: 64 }).map((_, i) => (
                    <div key={i} className="border-[0.5px] border-[#F5F5F0]" />
                  ))}
                </div>
                <div className="relative z-10 text-[#F5F5F0] text-center p-8 space-y-4">
                  <p className="text-sm font-medium leading-relaxed whitespace-pre-line">
                    {t('appDesc')}
                  </p>
                </div>
                <motion.div 
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{ duration: 10, repeat: Infinity }}
                  className="absolute -bottom-10 -right-10 w-40 h-40 border border-[#F5F5F0] opacity-30 rotate-12"
                />
              </motion.div>

              <motion.button
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={startQuiz}
                className="w-full py-4 bg-[#141414] text-[#F5F5F0] font-bold text-lg flex items-center justify-center gap-2 group"
              >
                {t('startBtn')}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </motion.button>
              
              <p className="text-[10px] text-gray-400 font-mono uppercase tracking-widest">
                © StudioRL
              </p>
            </div>
          </motion.div>
        )}

        {state === 'quiz' && (
          <motion.div
            key="quiz"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col min-h-screen bg-white"
          >
            {/* Progress Bar */}
            <div className="fixed top-0 left-0 w-full h-1 bg-gray-100 z-50">
              <motion.div
                className="h-full bg-[#141414]"
                initial={{ width: 0 }}
                animate={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
              />
            </div>

            <div className="flex-1 flex flex-col p-6 pt-12 max-w-md mx-auto w-full">
              <div className="mb-8 space-y-2">
                <span className="text-xs font-mono text-gray-400">
                  {t('question')} {currentQuestionIndex + 1} / {questions.length}
                </span>
                <div className="h-px w-12 bg-[#141414]" />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentQuestionIndex}
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -20, opacity: 0 }}
                  className="space-y-8"
                >
                  <h2 className="text-2xl font-bold leading-tight text-[#141414]">
                    {questions[currentQuestionIndex][lang].text}
                  </h2>

                  <div className="space-y-3">
                    {questions[currentQuestionIndex][lang].options.map((option, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleAnswerRefactored(option.score)}
                        className="w-full p-5 text-left border border-gray-200 hover:border-[#141414] hover:bg-gray-50 transition-all group flex items-start gap-4"
                      >
                        <span className="shrink-0 w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center text-xs font-mono group-hover:bg-[#141414] group-hover:text-white group-hover:border-[#141414] transition-colors">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="text-sm font-medium leading-normal">
                          {option.text}
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {state === 'loading' && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center min-h-screen p-6 text-center bg-[#141414] text-[#F5F5F0]"
          >
            <div className="space-y-8">
              <div className="relative w-24 h-24 mx-auto">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 border-2 border-[#F5F5F0] border-t-transparent rounded-full"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-2 h-2 bg-[#F5F5F0] rounded-full" />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold tracking-tight">{t('loading')}</h3>
                <p className="text-xs font-mono text-gray-500 uppercase tracking-widest">
                  {t('analyzing')}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {state === 'result' && finalResult && (
          <motion.div
            key="result"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col min-h-screen bg-[#F5F5F0] pb-24"
          >
            {/* Result Content */}
            <div className="p-6 max-w-md mx-auto w-full space-y-8">
              {/* Result Card */}
              <div 
                className="bg-white p-8 shadow-2xl space-y-8 relative overflow-hidden"
                style={{ borderTop: `8px solid ${finalResult.color}` }}
              >
                {/* Background Grid */}
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
                  <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
                </div>

                <div className="relative z-10 flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="text-4xl font-black tracking-tighter" style={{ color: finalResult.color }}>
                      {finalResult.code}
                    </div>
                    <div className="text-[10px] font-mono uppercase tracking-widest" style={{ color: '#9ca3af' }}>
                      {t('abtiTest')}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-mono" style={{ color: '#9ca3af' }}>{t('resultNo')}</div>
                    <div className="text-xs font-bold">#2026-0411</div>
                  </div>
                </div>

                <div className="relative z-10 space-y-4">
                  <div className="aspect-square overflow-hidden border" style={{ backgroundColor: '#f3f4f6', borderColor: '#f3f4f6' }}>
                    <img 
                      src={finalResult.avatar} 
                      alt={finalResult[lang].name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-3xl font-black tracking-tight leading-tight">{finalResult[lang].name}</h2>
                    <p className="text-[10px] font-mono uppercase tracking-wider" style={{ color: '#6b7280' }}>{finalResult[lang].englishName}</p>
                  </div>
                </div>

                <div className="relative z-10 space-y-6">
                  <div className="p-4 border-l-4" style={{ backgroundColor: '#f9fafb', borderColor: finalResult.color }}>
                    <p className="text-sm italic font-medium leading-relaxed">
                      {finalResult[lang].catchphrase}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1">
                      <h4 className="text-[10px] font-mono uppercase tracking-widest" style={{ color: '#9ca3af' }}>{t('sketch')}</h4>
                      <p className="text-sm leading-relaxed font-medium">{finalResult[lang].sketch}</p>
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-[10px] font-mono uppercase tracking-widest" style={{ color: '#9ca3af' }}>{t('features')}</h4>
                      <p className="text-xs leading-relaxed" style={{ color: '#4b5563' }}>{finalResult[lang].features}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t" style={{ borderColor: '#f3f4f6' }}>
                    <div className="space-y-1">
                      <h4 className="text-[10px] font-mono uppercase tracking-widest" style={{ color: '#9ca3af' }}>{t('celebrity')}</h4>
                      <p className="text-xs font-bold">{finalResult[lang].star}</p>
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-[10px] font-mono uppercase tracking-widest" style={{ color: '#9ca3af' }}>{t('percentage')}</h4>
                      <p className="text-xs font-bold">{finalResult[lang].percentage}</p>
                    </div>
                  </div>

                  {/* Trait Breakdown Section */}
                  <div className="space-y-4 pt-6 border-t" style={{ borderColor: '#f3f4f6' }}>
                    <h4 className="text-[10px] font-mono uppercase tracking-widest" style={{ color: '#9ca3af' }}>{t('traitBreakdown')}</h4>
                    
                    <div className="space-y-6">
                      {[
                        { title: 'roleTitle', left: 'artist', right: 'tactician', score: scores.Role },
                        { title: 'focusTitle', left: 'concept', right: 'pragmatic', score: scores.Focus },
                        { title: 'rhythmTitle', left: 'obsessive', right: 'structured', score: scores.Rhythm },
                        { title: 'mentalTitle', left: 'expressive', right: 'zen', score: scores.Mental }
                      ].map((trait, index) => {
                        const { left, right } = calculatePercentage(trait.score);
                        const isLeftDominant = left >= 50;
                        
                        return (
                          <div key={index} className="space-y-2">
                            <div className="text-center">
                              <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: '#6b7280' }}>{t(trait.title)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-20 text-right">
                                <div className="text-[9px] font-bold leading-none" style={{ color: isLeftDominant ? '#141414' : '#9ca3af' }}>{t(trait.left)}</div>
                                <div className="text-xs font-black" style={{ color: isLeftDominant ? '#141414' : '#9ca3af' }}>{left}%</div>
                              </div>
                              
                              <div className="flex-1 h-3 flex items-center relative">
                                <div className="absolute inset-0 rounded-full" style={{ backgroundColor: '#f3f4f6' }} />
                                <div className="absolute inset-0 flex">
                                  <div 
                                    className="h-full transition-all duration-1000 flex items-center justify-end"
                                    style={{ width: `${left}%` }}
                                  >
                                    <div 
                                      className="w-full rounded-l-full"
                                      style={{ 
                                        backgroundColor: isLeftDominant ? finalResult.color : '#D1D5DB',
                                        height: isLeftDominant ? '100%' : '40%'
                                      }}
                                    />
                                  </div>
                                  <div 
                                    className="h-full transition-all duration-1000 flex items-center justify-start"
                                    style={{ width: `${right}%` }}
                                  >
                                    <div 
                                      className="w-full rounded-r-full"
                                      style={{ 
                                        backgroundColor: !isLeftDominant ? finalResult.color : '#D1D5DB',
                                        height: !isLeftDominant ? '100%' : '40%'
                                      }}
                                    />
                                  </div>
                                </div>
                                {/* Center Divider */}
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-full bg-white z-20" />
                              </div>

                              <div className="w-20 text-left">
                                <div className="text-[9px] font-bold leading-none" style={{ color: !isLeftDominant ? '#141414' : '#9ca3af' }}>{t(trait.right)}</div>
                                <div className="text-xs font-black" style={{ color: !isLeftDominant ? '#141414' : '#9ca3af' }}>{right}%</div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="relative z-10 pt-8 flex justify-between items-end border-t border-dashed" style={{ borderColor: '#e5e7eb' }}>
                  <div className="space-y-1">
                    <p className="text-[8px] font-mono" style={{ color: '#9ca3af' }}>{t('generatedBy')}</p>
                    <p className="text-[10px] font-bold">© StudioRL</p>
                  </div>
                  <div className="w-12 h-12 bg-[#141414] flex items-center justify-center">
                    <div className="w-8 h-8 border border-[#F5F5F0] opacity-50" />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3">
                <button
                  onClick={startQuiz}
                  className="flex items-center justify-center gap-2 py-4 bg-[#141414] text-[#F5F5F0] font-bold rounded-none hover:bg-black transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  {t('restart')}
                </button>
              </div>
            </div>

            {/* Sticky Footer for Mobile */}
            <div className="fixed bottom-0 left-0 w-full p-4 bg-white/80 backdrop-blur-md border-t border-gray-100 flex items-center justify-between z-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#141414] flex items-center justify-center text-[#F5F5F0] font-black text-xs">
                  ABTI
                </div>
                <div>
                  <div className="text-xs font-bold">{t('appName')}</div>
                  <div className="text-[10px] text-gray-400 font-mono">STUDIORL.DESIGN</div>
                </div>
              </div>
              <button 
                onClick={() => {
                  const shareText = t('shareText')
                    .replace('{name}', finalResult[lang].name)
                    .replace('{code}', finalResult.code);
                  
                  if (navigator.share) {
                    navigator.share({
                      title: t('appName'),
                      text: shareText,
                      url: window.location.href,
                    });
                  } else {
                    alert(lang === 'zh' ? '请截图保存海报并分享' : 'Please take a screenshot to share');
                  }
                }}
                className="p-3 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
