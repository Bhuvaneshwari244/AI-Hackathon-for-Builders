'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const STEPS = [
  { label: 'Parsing code structure...', duration: 700 },
  { label: 'Identifying functions & patterns...', duration: 650 },
  { label: 'Detecting security vulnerabilities...', duration: 800 },
  { label: 'Analyzing edge cases...', duration: 550 },
  { label: 'Generating test scenarios...', duration: 900 },
  { label: 'Writing test code...', duration: 750 },
  { label: 'Optimizing coverage...', duration: 500 },
];

export default function LoadingState() {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  useEffect(() => {
    let stepIndex = 0;
    const advance = () => {
      if (stepIndex < STEPS.length - 1) {
        setCompletedSteps(prev => [...prev, stepIndex]);
        stepIndex++;
        setCurrentStep(stepIndex);
        setTimeout(advance, STEPS[stepIndex].duration);
      }
    };
    setTimeout(advance, STEPS[0].duration);
  }, []);

  const progress = ((completedSteps.length + 1) / STEPS.length) * 100;

  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] px-8">
      {/* Animated logo */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: 'spring', stiffness: 150 }}
        className="relative mb-10"
      >
        {/* Pulsing rings */}
        {[1, 2, 3].map(i => (
          <motion.div
            key={i}
            className="absolute inset-0 rounded-2xl border border-indigo-500/30"
            animate={{ scale: [1, 1.4 + i * 0.2], opacity: [0.4, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.4, ease: 'easeOut' }}
          />
        ))}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <motion.svg
            className="w-8 h-8 text-white"
            fill="none"
            viewBox="0 0 24 24"
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          >
            <path stroke="currentColor" strokeWidth="2" strokeLinecap="round"
              d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
          </motion.svg>
        </div>
      </motion.div>

      <motion.h3
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-lg font-semibold text-white mb-1"
      >
        Analyzing Your Code
      </motion.h3>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-sm text-slate-400 mb-8"
      >
        AI is generating comprehensive test cases...
      </motion.p>

      {/* Steps */}
      <div className="w-full max-w-xs space-y-2.5 mb-8">
        {STEPS.map((step, i) => {
          const isCompleted = completedSteps.includes(i);
          const isCurrent = currentStep === i;
          const isPending = i > currentStep;

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-3"
            >
              {/* Status indicator */}
              <div className="relative w-5 h-5 flex-shrink-0">
                <AnimatePresence mode="wait">
                  {isCompleted ? (
                    <motion.div
                      key="done"
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                      className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center"
                    >
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </motion.div>
                  ) : isCurrent ? (
                    <motion.div
                      key="current"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center"
                    >
                      <motion.div
                        className="w-2 h-2 rounded-full bg-white"
                        animate={{ scale: [1, 0.5, 1] }}
                        transition={{ duration: 0.8, repeat: Infinity }}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="pending"
                      className="w-5 h-5 rounded-full bg-white/5 flex items-center justify-center"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <motion.span
                animate={{
                  color: isCompleted ? '#475569' : isCurrent ? '#f1f5f9' : '#334155',
                  textDecoration: isCompleted ? 'line-through' : 'none',
                }}
                transition={{ duration: 0.3 }}
                className="text-sm"
              >
                {step.label}
              </motion.span>

              {isCurrent && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="ml-auto"
                >
                  <div className="flex gap-0.5">
                    {[0, 1, 2].map(dot => (
                      <motion.div
                        key={dot}
                        className="w-1 h-1 rounded-full bg-indigo-400"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: dot * 0.15 }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-xs">
        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg, #6366f1, #8b5cf6, #06b6d4)' }}
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
        <motion.div
          className="text-xs text-slate-500 text-center mt-2"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          {Math.round(progress)}% complete
        </motion.div>
      </div>
    </div>
  );
}
