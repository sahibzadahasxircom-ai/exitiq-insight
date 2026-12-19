import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MeetLeaveFixStage } from './MeetLeaveFixStage';
import {
  EmailLeakIcon,
  FrustrationIcon,
  MoneyLeakIcon,
  SurveyFakeIcon,
  TimeDrainIcon,
} from './ProblemIcons';

type NodeId = 'emails' | 'surveys' | 'time' | 'money' | 'frustration';

const REACTION_TEXT: Record<NodeId, string> = {
  emails: 'Ignored',
  surveys: 'Fake click',
  time: 'Hours lost',
  money: 'Revenue leak',
  frustration: 'Still guessing?',
};

const OUTREACH_PROMPTS = [
  '“Can you please tell us why you cancelled?”',
  '“Which feature was bad or missing?”',
  '“Why did you decide to leave today?”',
  '“Please take a quick 2-minute exit survey...”',
];

const FRUSTRATION_THOUGHTS = [
  'Why users leave?',
  'Ohh! our MRR is falling.',
  "I don't know how to stop churn!!!!",
];

export const PreLanding: React.FC = () => {
  const [hoveredId, setHoveredId] = useState<NodeId | null>(null);
  const [outreachIndex, setOutreachIndex] = useState<number>(0);
  const [thoughtIndex, setThoughtIndex] = useState<number>(0);
  const [burstCounts, setBurstCounts] = useState<Record<NodeId, number>>({
    emails: 0,
    surveys: 0,
    time: 0,
    money: 0,
    frustration: 0,
  });

  useEffect(() => {
    const outreachInterval = window.setInterval(() => {
      setOutreachIndex((prev) => (prev + 1) % OUTREACH_PROMPTS.length);
    }, 2300);
    const thoughtInterval = window.setInterval(() => {
      setThoughtIndex((prev) => (prev + 1) % FRUSTRATION_THOUGHTS.length);
    }, 2600);
    return () => {
      window.clearInterval(outreachInterval);
      window.clearInterval(thoughtInterval);
    };
  }, []);

  const triggerNode = (id: NodeId) => {
    setBurstCounts((prev) => ({
      ...prev,
      [id]: prev[id] + 1,
    }));
    if (id === 'emails' || id === 'surveys') {
      setOutreachIndex((prev) => (prev + 1) % OUTREACH_PROMPTS.length);
    }
    if (id === 'frustration') {
      setThoughtIndex((prev) => (prev + 1) % FRUSTRATION_THOUGHTS.length);
    }
  };

  const renderReaction = (id: NodeId) => (
    <AnimatePresence>
      {burstCounts[id] > 0 && (
        <motion.span
          key={`${id}-${burstCounts[id]}`}
          initial={{ opacity: 0, y: 4, scale: 0.9 }}
          animate={{ opacity: [0, 1, 1, 0], y: -18, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-semibold text-blue-600"
        >
          {REACTION_TEXT[id]}
        </motion.span>
      )}
    </AnimatePresence>
  );

  return (
    <main className="exitlens-fonts min-h-screen bg-white text-slate-900 hero-blueprint-grid flex flex-col items-center justify-center px-5 py-12 sm:py-16">
      <div className="max-w-4xl w-full mx-auto flex flex-col items-center">
        {/* Hero Headline & Subheadline with Floating Inline Icons */}
        <div className="text-center max-w-4xl mx-auto">
          <h1
            className="font-display font-extrabold text-slate-900 tracking-tight leading-[1.18] text-balance"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3.3rem)' }}
          >
            Tired of wasting time and money on{' '}
            <span className="inline-flex items-center gap-1.5 text-blue-600 align-baseline">
              <span>manual emails</span>
              <span
                className="inline-flex items-center justify-center align-middle -translate-y-0.5 anim-float"
                aria-hidden="true"
              >
                <EmailLeakIcon className="w-8 h-8 sm:w-10 sm:h-10" />
              </span>
            </span>{' '}
            and{' '}
            <span className="inline-flex items-center gap-1.5 text-blue-600 align-baseline">
              <span>surveys</span>
              <span
                className="inline-flex items-center justify-center align-middle -translate-y-0.5 anim-float"
                style={{ animationDelay: '0.6s' }}
                aria-hidden="true"
              >
                <SurveyFakeIcon className="w-8 h-8 sm:w-10 sm:h-10" />
              </span>
            </span>
            —only to still guess{' '}
            <span className="relative inline-block whitespace-nowrap">
              <span className="relative z-10">why users leave?</span>
              <svg
                viewBox="0 0 240 16"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute -left-1 -right-1 -bottom-1.5 w-[calc(100%+8px)] h-3 sm:h-3.5 overflow-visible"
              >
                <motion.path
                  d="M3 10.5 C42 6.5, 78 11.5, 118 8 C156 4.8, 198 9.8, 236 6.8"
                  stroke="#2563EB"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                />
                <motion.path
                  d="M16 13.5 C68 10.2, 134 12.8, 226 9.6"
                  stroke="#3B82F6"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.72 }}
                  transition={{ duration: 0.55, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
            </span>
          </h1>

          <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-600 max-w-2xl mx-auto text-balance">
            Manual exit emails get ignored. Checkbox surveys get fake clicks.
            You lose hours of work—and still have no clue why your revenue is
            leaking.
          </p>
        </div>

        {/* Vertical Open Visual Flow Map */}
        <div className="w-full max-w-[420px] mx-auto mt-10 sm:mt-12 flex flex-col items-center">
          {/* Rotating manual outreach questions above Manual Exit Emails & Checkbox Surveys */}
          <div className="anim-float min-h-[2rem] flex items-center justify-center mb-4 sm:mb-5 px-2 w-full">
            <AnimatePresence mode="wait">
              <motion.span
                key={OUTREACH_PROMPTS[outreachIndex]}
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-xs sm:text-sm font-semibold text-blue-600/90 tracking-tight text-center leading-snug"
              >
                {OUTREACH_PROMPTS[outreachIndex]}
              </motion.span>
            </AnimatePresence>
          </div>

          {/* Row 1: Manual Exit Emails (25%) & Checkbox Surveys (75%) */}
          <div className="w-full grid grid-cols-2 items-start">
            <div className="flex justify-center">
              <motion.button
                type="button"
                onClick={() => triggerNode('emails')}
                onMouseEnter={() => setHoveredId('emails')}
                onMouseLeave={() => setHoveredId(null)}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.95 }}
                className="group relative flex flex-col items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-xl p-1.5"
              >
                {renderReaction('emails')}
                <motion.div
                  key={`emails-bounce-${burstCounts.emails}`}
                  initial={
                    burstCounts.emails > 0 ? { scale: 0.88, rotate: -5 } : false
                  }
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                >
                  <EmailLeakIcon
                    active={hoveredId === 'emails'}
                    className="w-16 h-16 sm:w-[76px] sm:h-[76px]"
                  />
                </motion.div>
                <span className="mt-2 font-display text-xs sm:text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors whitespace-nowrap">
                  Manual Exit Emails
                </span>
              </motion.button>
            </div>

            <div className="flex justify-center">
              <motion.button
                type="button"
                onClick={() => triggerNode('surveys')}
                onMouseEnter={() => setHoveredId('surveys')}
                onMouseLeave={() => setHoveredId(null)}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.95 }}
                className="group relative flex flex-col items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-xl p-1.5"
              >
                {renderReaction('surveys')}
                <motion.div
                  key={`surveys-bounce-${burstCounts.surveys}`}
                  initial={
                    burstCounts.surveys > 0 ? { scale: 0.88, rotate: 4 } : false
                  }
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                >
                  <SurveyFakeIcon
                    active={hoveredId === 'surveys'}
                    className="w-16 h-16 sm:w-[76px] sm:h-[76px]"
                  />
                </motion.div>
                <span className="mt-2 font-display text-xs sm:text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors whitespace-nowrap">
                  Checkbox Surveys
                </span>
              </motion.button>
            </div>
          </div>

          {/* Connector 1: 2 Lines Join into ONE Single Line Before Touching Wasted Time & Leaking Money */}
          <svg
            viewBox="0 0 420 96"
            className="w-full h-24 overflow-visible pointer-events-none my-1"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {/* Left branch from Manual Emails (x=105) merging to center (x=210, y=34) */}
            <path
              d="M105 4 C105 24, 210 18, 210 34"
              stroke={
                hoveredId === 'emails' || hoveredId === 'time'
                  ? '#2563EB'
                  : '#93C5FD'
              }
              strokeWidth="2"
              className="anim-flow-dash transition-colors duration-200"
            />
            {/* Right branch from Checkbox Surveys (x=315) merging to center (x=210, y=34) */}
            <path
              d="M315 4 C315 24, 210 18, 210 34"
              stroke={
                hoveredId === 'surveys' || hoveredId === 'money'
                  ? '#2563EB'
                  : '#93C5FD'
              }
              strokeWidth="2"
              className="anim-flow-dash transition-colors duration-200"
            />

            {/* Single joined trunk line (x=210, y=34 -> y=58) */}
            <line
              x1="210"
              y1="34"
              x2="210"
              y2="58"
              stroke={hoveredId ? '#2563EB' : '#3B82F6'}
              strokeWidth="2.2"
              className="anim-flow-dash transition-colors duration-200"
            />
            <circle cx="210" cy="34" r="3.5" fill="#2563EB" />

            {/* Branch out to close-together Wasted Time (x=145) & Leaking Money (x=275) */}
            <path
              d="M210 58 C210 72, 145 68, 145 88"
              stroke={
                hoveredId === 'emails' || hoveredId === 'time'
                  ? '#2563EB'
                  : '#60A5FA'
              }
              strokeWidth="2"
              className="anim-flow-dash transition-colors duration-200"
            />
            <path
              d="M140 83L145 91L150 83"
              stroke={
                hoveredId === 'emails' || hoveredId === 'time'
                  ? '#2563EB'
                  : '#60A5FA'
              }
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <path
              d="M210 58 C210 72, 275 68, 275 88"
              stroke={
                hoveredId === 'surveys' || hoveredId === 'money'
                  ? '#2563EB'
                  : '#60A5FA'
              }
              strokeWidth="2"
              className="anim-flow-dash transition-colors duration-200"
            />
            <path
              d="M270 83L275 91L280 83"
              stroke={
                hoveredId === 'surveys' || hoveredId === 'money'
                  ? '#2563EB'
                  : '#60A5FA'
              }
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Row 2: Wasted Time & Leaking Money Close Side-by-Side (62% width -> 34.5% & 65.5%) */}
          <div className="w-[62%] mx-auto grid grid-cols-2 items-start">
            <div className="flex justify-center">
              <motion.button
                type="button"
                onClick={() => triggerNode('time')}
                onMouseEnter={() => setHoveredId('time')}
                onMouseLeave={() => setHoveredId(null)}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.95 }}
                className="group relative flex flex-col items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-xl p-1.5"
              >
                {renderReaction('time')}
                <motion.div
                  key={`time-bounce-${burstCounts.time}`}
                  initial={
                    burstCounts.time > 0 ? { scale: 0.88, rotate: -5 } : false
                  }
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                >
                  <TimeDrainIcon
                    active={hoveredId === 'time'}
                    className="w-16 h-16 sm:w-[76px] sm:h-[76px]"
                  />
                </motion.div>
                <span className="mt-2 font-display text-xs sm:text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors whitespace-nowrap">
                  Wasted Time
                </span>
              </motion.button>
            </div>

            <div className="flex justify-center">
              <motion.button
                type="button"
                onClick={() => triggerNode('money')}
                onMouseEnter={() => setHoveredId('money')}
                onMouseLeave={() => setHoveredId(null)}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.95 }}
                className="group relative flex flex-col items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-xl p-1.5"
              >
                {renderReaction('money')}
                <motion.div
                  key={`money-bounce-${burstCounts.money}`}
                  initial={
                    burstCounts.money > 0 ? { scale: 0.88, y: 4 } : false
                  }
                  animate={{ scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                >
                  <MoneyLeakIcon
                    active={hoveredId === 'money'}
                    className="w-16 h-16 sm:w-[76px] sm:h-[76px]"
                  />
                </motion.div>
                <span className="mt-2 font-display text-xs sm:text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors whitespace-nowrap">
                  Leaking Money
                </span>
              </motion.button>
            </div>
          </div>

          {/* Connector 2: Wasted Time (x=145) & Leaking Money (x=275) Converge to Guesswork & Frustration (x=210) */}
          <svg
            viewBox="0 0 420 76"
            className="w-full h-[76px] overflow-visible pointer-events-none my-1"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M145 4 C145 28, 210 24, 210 42"
              stroke={
                hoveredId === 'time' || hoveredId === 'frustration'
                  ? '#2563EB'
                  : '#93C5FD'
              }
              strokeWidth="2"
              className="anim-flow-dash transition-colors duration-200"
            />
            <path
              d="M275 4 C275 28, 210 24, 210 42"
              stroke={
                hoveredId === 'money' || hoveredId === 'frustration'
                  ? '#2563EB'
                  : '#93C5FD'
              }
              strokeWidth="2"
              className="anim-flow-dash transition-colors duration-200"
            />
            <line
              x1="210"
              y1="42"
              x2="210"
              y2="68"
              stroke={
                hoveredId === 'time' ||
                hoveredId === 'money' ||
                hoveredId === 'frustration'
                  ? '#2563EB'
                  : '#3B82F6'
              }
              strokeWidth="2.2"
              className="anim-flow-dash transition-colors duration-200"
            />
            <path
              d="M205 63L210 71L215 63"
              stroke={
                hoveredId === 'time' ||
                hoveredId === 'money' ||
                hoveredId === 'frustration'
                  ? '#2563EB'
                  : '#3B82F6'
              }
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Row 3: Floating "Why users leave?" + Guesswork & Frustration */}
          <div className="flex flex-col items-center">
            <motion.button
              type="button"
              onClick={() => triggerNode('frustration')}
              onMouseEnter={() => setHoveredId('frustration')}
              onMouseLeave={() => setHoveredId(null)}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.95 }}
              className="group relative flex flex-col items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-xl p-1.5"
            >
              {renderReaction('frustration')}

              {/* Rotating floating frustration text above the Guesswork & Frustration icon */}
              <div className="anim-float h-7 sm:h-8 flex items-center justify-center mb-1.5 min-w-[260px]">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={FRUSTRATION_THOUGHTS[thoughtIndex]}
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.96 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="font-display text-sm sm:text-base font-bold text-blue-600 tracking-tight whitespace-nowrap"
                  >
                    {FRUSTRATION_THOUGHTS[thoughtIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>

              <motion.div
                key={`frustration-bounce-${burstCounts.frustration}`}
                initial={
                  burstCounts.frustration > 0
                    ? { scale: 0.88, rotate: 6 }
                    : false
                }
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 18 }}
              >
                <FrustrationIcon
                  active={hoveredId === 'frustration'}
                  className="w-20 h-20 sm:w-24 sm:h-24"
                />
              </motion.div>
              <span className="mt-2 font-display text-sm sm:text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors whitespace-nowrap">
                Guesswork &amp; Frustration
              </span>
            </motion.button>
          </div>
        </div>

        {/* Meet LeaveFix Section */}
        <section
          aria-label="Meet LeaveFix"
          className="w-full max-w-4xl mx-auto mt-10 sm:mt-12 flex flex-col items-center"
        >
          <h2 className="font-display font-bold text-slate-950 tracking-tight leading-none inline-flex items-center justify-center gap-2.5 sm:gap-3.5 text-[30px] sm:text-[44px]">
            <span className="-translate-y-[2px] sm:-translate-y-[3px]">Meet</span>
            <span className="inline-flex items-center justify-center h-[40px] sm:h-[54px] overflow-hidden">
              <img
                src="/leavefix.png"
                alt="LeaveFix"
                referrerPolicy="no-referrer"
                className="w-[152px] h-[152px] sm:w-[220px] sm:h-[220px] max-w-none object-contain mix-blend-multiply select-none translate-y-[10px] sm:translate-y-[14px]"
              />
            </span>
          </h2>

          <MeetLeaveFixStage />
        </section>
      </div>
    </main>
  );
};
