import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from '@tanstack/react-router';
import { ArrowRight, Check, Send, X } from 'lucide-react';

const LOGO_SRC = '/leavefix.png';
const avatarOneImg = '/assets/avatars/avatar-1.jpg';
const avatarTwoImg = '/assets/avatars/avatar-2.jpg';
const avatarThreeImg = '/assets/avatars/avatar-3.jpg';
const avatarFourImg = '/assets/avatars/avatar-4.jpg';

const EXTRACTION_PROFILES = [
  { cy: 22, src: avatarOneImg, name: 'Alex' },
  { cy: 58, src: avatarTwoImg, name: 'Maya' },
  { cy: 94, src: avatarThreeImg, name: 'Rohan' },
  { cy: 130, src: avatarFourImg, name: 'Clara' },
];

const INTRO_PHRASES = [
  { text: 'Sending manual exit emails again...', tone: 'text-slate-700' },
  { text: 'Chasing users with boring surveys...', tone: 'text-amber-700' },
  { text: 'It is too frustrating!', tone: 'text-rose-600' },
];

type ChatMessage = {
  id: number;
  role: 'INTERVIEWER' | 'USER';
  before: string;
  encircled?: string;
  after?: string;
};

const CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 1,
    role: 'INTERVIEWER',
    before: "We're sorry to see you go. What made you decide to cancel today?",
  },
  {
    id: 2,
    role: 'USER',
    before: 'Yeah, the ',
    encircled: 'current feature addition',
    after: ' made the whole flow feel bad.',
  },
  {
    id: 3,
    role: 'INTERVIEWER',
    before: 'Got it — so you mean the ',
    encircled: 'new TaskFlow AI Assistant',
    after: '? Did it break your workflow?',
  },
  {
    id: 4,
    role: 'USER',
    before:
      'Yes, exactly. It kept losing context and scrambling our project schedules.',
  },
  {
    id: 5,
    role: 'INTERVIEWER',
    before:
      'Thanks for sharing that. Was the AI Assistant the final trigger to leave, or pricing too?',
  },
  {
    id: 6,
    role: 'USER',
    before:
      'Both — losing context in TaskFlow AI Assistant was the final trigger on top of pricing.',
  },
];

/* Animated SVG oval ring encircling key phrases connected by Product Knowledge */
const EncircledPhrase: React.FC<{
  text: string;
  active: boolean;
  darkBubble?: boolean;
}> = ({ text, active, darkBubble }) => (
  <span
    className={`relative inline-block px-1.5 py-0.5 mx-0.5 rounded-full font-semibold ${
      darkBubble ? 'bg-blue-500/20 text-blue-200' : 'bg-blue-100/80 text-blue-900'
    }`}
  >
    <span className="relative z-10">{text}</span>
    {active && (
      <svg
        viewBox="0 0 200 44"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-1.5 -inset-y-1 w-[calc(100%+12px)] h-[calc(100%+8px)] overflow-visible"
      >
        <motion.ellipse
          cx="100"
          cy="22"
          rx="96"
          ry="18"
          fill="none"
          stroke={darkBubble ? '#60A5FA' : '#2563EB'}
          strokeWidth="2.4"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
    )}
  </span>
);

/* Crisp geometric software logo mark for the Interviewer & Chat Header */
const SoftwareLogoIcon: React.FC<{ className?: string }> = ({
  className = 'w-7 h-7',
}) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <rect width="32" height="32" rx="9" fill="#2563EB" />
    <path
      d="M9 11.5L16 7.5L23 11.5V20.5L16 24.5L9 20.5V11.5Z"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="16" cy="16" r="3" fill="#93C5FD" />
  </svg>
);

const ANALYTICS_IMAGES = [
  {
    src: '/screenshots/dashboard-overview.png',
    title: 'Overview & User Cancellation Analysis',
    caption:
      'Instant root-cause breakdown across Exit Conversations—features, UX friction, and pricing triggers.',
    wide: true,
  },
  {
    src: '/screenshots/dashboard-cancellations.png',
    title: 'Detailed Cancellation Causes & Churn Trend',
    caption:
      'Track top churn drivers and spot growing cancellation trends over time.',
    wide: false,
  },
  {
    src: '/screenshots/dashboard-recommendations.png',
    title: 'Top Recommendations to Reduce Churn',
    caption:
      'Prioritized product fixes with clear action steps and problem context.',
    wide: false,
  },
];

/* Pure Open Animated SVG Graphic: Manual Emails Getting Ignored */
const OpenEmailsGraphic: React.FC = () => (
  <div className="flex flex-col items-center">
    <svg
      viewBox="0 0 220 150"
      className="w-28 sm:w-52 h-auto overflow-visible"
      aria-hidden="true"
    >
      <g className="anim-float">
        <rect
          x="20"
          y="74"
          width="66"
          height="44"
          rx="7"
          fill="#FFFFFF"
          stroke="#2563EB"
          strokeWidth="2.5"
        />
        <path
          d="M22 77L53 100L84 77"
          fill="#EFF6FF"
          stroke="#2563EB"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M23 115L42 98M83 115L64 98"
          stroke="#60A5FA"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      <path
        d="M88 86 C115 62, 128 52, 146 42"
        fill="none"
        stroke="#93C5FD"
        strokeWidth="2"
        className="anim-flow-dash"
      />
      <path
        d="M90 98 C122 92, 138 92, 158 94"
        fill="none"
        stroke="#93C5FD"
        strokeWidth="2"
        className="anim-flow-dash"
      />

      <g className="anim-envelope-drift">
        <path
          d="M138 30L170 22L152 48L147 36L138 30Z"
          fill="#DBEAFE"
          stroke="#2563EB"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle
          cx="174"
          cy="24"
          r="10"
          fill="#EF4444"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <path
          d="M170.5 20.5L177.5 27.5M177.5 20.5L170.5 27.5"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      <g className="anim-envelope-drift" style={{ animationDelay: '1.1s' }}>
        <path
          d="M148 86L182 80L162 106L157 93L148 86Z"
          fill="#EFF6FF"
          stroke="#60A5FA"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle
          cx="186"
          cy="84"
          r="9.5"
          fill="#EF4444"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <path
          d="M182.5 80.5L189.5 87.5M189.5 80.5L182.5 87.5"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      <text
        x="148"
        y="132"
        fontSize="13"
        fontWeight="700"
        fill="#EF4444"
        className="anim-alert-shake"
      >
        0% Replied
      </text>
    </svg>
    <span className="mt-1.5 sm:mt-2 font-display text-xs sm:text-sm font-bold text-slate-800 whitespace-nowrap">
      Sending Manual Emails
    </span>
  </div>
);

/* Pure Open Animated SVG Graphic: Boring Surveys & Fake Clicks */
const OpenSurveysGraphic: React.FC = () => (
  <div className="flex flex-col items-center">
    <svg
      viewBox="0 0 220 150"
      className="w-28 sm:w-52 h-auto overflow-visible"
      aria-hidden="true"
    >
      <ellipse cx="108" cy="136" rx="52" ry="6" fill="#CCFBF1" opacity="0.7" />

      <g className="anim-float" style={{ animationDelay: '0.4s' }}>
        <rect
          x="54"
          y="16"
          width="108"
          height="114"
          rx="10"
          fill="#FFFFFF"
          stroke="#0F766E"
          strokeWidth="2.5"
        />
        <rect x="82" y="10" width="52" height="12" rx="4" fill="#14B8A6" />

        <rect
          x="70"
          y="36"
          width="16"
          height="16"
          rx="4"
          fill="#F0FDFA"
          stroke="#0D9488"
          strokeWidth="2"
        />
        <path
          d="M74 44L77 47L83 40"
          fill="none"
          stroke="#0D9488"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="anim-check-flash"
        />
        <rect x="94" y="41" width="48" height="6" rx="3" fill="#99F6E4" />

        <rect
          x="70"
          y="64"
          width="16"
          height="16"
          rx="4"
          fill="#F8FAFC"
          stroke="#94A3B8"
          strokeWidth="2"
        />
        <rect x="94" y="69" width="40" height="6" rx="3" fill="#CBD5E1" />

        <rect
          x="70"
          y="92"
          width="16"
          height="16"
          rx="4"
          fill="#FEF3C7"
          stroke="#D97706"
          strokeWidth="2"
        />
        <path
          d="M74 100L77 103L83 96"
          fill="none"
          stroke="#D97706"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="anim-check-flash"
        />
        <rect x="94" y="97" width="46" height="6" rx="3" fill="#FDE68A" />
      </g>

      <g className="anim-question">
        <text x="26" y="48" fontSize="22" fontWeight="800" fill="#F59E0B">
          ?
        </text>
        <text x="176" y="60" fontSize="24" fontWeight="800" fill="#0D9488">
          ?
        </text>
      </g>

      <g className="anim-cursor-click">
        <path
          d="M84 96L104 105L95 109L91 118L84 96Z"
          fill="#0F172A"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>
    </svg>
    <span className="mt-1.5 sm:mt-2 font-display text-xs sm:text-sm font-bold text-slate-800 whitespace-nowrap">
      Boring Surveys
    </span>
  </div>
);

/* Reusable crisp pointer SVG */
const PointerCursor: React.FC<{ clicking?: boolean }> = ({ clicking }) => (
  <motion.svg
    viewBox="0 0 28 28"
    className="w-7 h-7 drop-shadow-[0_4px_10px_rgba(15,23,42,0.22)]"
    animate={{ scale: clicking ? 0.82 : 1 }}
    transition={{ duration: 0.14 }}
    aria-hidden="true"
  >
    <path
      d="M5 3L23 12L14 15L10 24L5 3Z"
      fill="#0F172A"
      stroke="#FFFFFF"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
  </motion.svg>
);

/* Reusable Vertical Animated Blue Line Connector */
const VerticalFlowLine: React.FC<{ label?: string; height?: string }> = ({
  label,
  height = 'h-16 sm:h-20',
}) => (
  <div className="relative flex flex-col items-center justify-center my-1">
    <svg
      viewBox="0 0 60 80"
      className={`w-12 ${height} overflow-visible pointer-events-none`}
      fill="none"
      aria-hidden="true"
    >
      <line
        x1="30"
        y1="2"
        x2="30"
        y2="72"
        stroke="#2563EB"
        strokeWidth="2.2"
        className="anim-flow-dash"
      />
      <path
        d="M24 65L30 74L36 65"
        stroke="#2563EB"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    {label && (
      <span className="mt-1 mb-2 font-display text-xs sm:text-sm font-semibold text-blue-600 text-center px-3">
        {label}
      </span>
    )}
  </div>
);

export const MeetLeaveFixStage: React.FC = () => {
  const navigate = useNavigate();
  const [phraseIdx, setPhraseIdx] = useState<number>(0);

  // Trigger state for Cancel Subscription / Sign Out cursor cycle
  const [triggerStep, setTriggerStep] = useState<
    'idle' | 'hover-cancel' | 'clicked-cancel' | 'hover-signout' | 'clicked-signout'
  >('idle');

  // Pre-conversation cursor click cycle
  const [modalClicked, setModalClicked] = useState<boolean>(false);

  // Deliberate conversation reveal phases:
  // 0: Msgs 1-2 | 1: Circle user phrase + show Product Knowledge link | 2: Msg 3 (AI Assistant) + hold | 3..5: Msgs 4..6
  const [chatInView, setChatInView] = useState<boolean>(false);
  const [chatPhase, setChatPhase] = useState<number>(0);
  const chatCardRef = useRef<HTMLDivElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  // Zoomed analytics image modal
  const [zoomedImg, setZoomedImg] = useState<(typeof ANALYTICS_IMAGES)[number] | null>(
    null
  );

  // Rotate frustration phrases above Emails & Surveys
  useEffect(() => {
    const id = window.setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % INTRO_PHRASES.length);
    }, 2000);
    return () => window.clearInterval(id);
  }, []);

  // Loop cursor animation across Cancel Subscription and Sign Out buttons
  useEffect(() => {
    let timers: number[] = [];
    const runCycle = () => {
      setTriggerStep('idle');
      timers = [
        window.setTimeout(() => setTriggerStep('hover-cancel'), 500),
        window.setTimeout(() => setTriggerStep('clicked-cancel'), 1200),
        window.setTimeout(() => setTriggerStep('hover-signout'), 2400),
        window.setTimeout(() => setTriggerStep('clicked-signout'), 3100),
      ];
    };
    runCycle();
    const loop = window.setInterval(runCycle, 4400);
    return () => {
      window.clearInterval(loop);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // Loop cursor click on "Start Conversation ->" inside Pre-Conversation Window
  useEffect(() => {
    let timer: number | undefined;
    const runModalCycle = () => {
      setModalClicked(false);
      timer = window.setTimeout(() => setModalClicked(true), 1400);
    };
    runModalCycle();
    const loop = window.setInterval(runModalCycle, 3200);
    return () => {
      window.clearInterval(loop);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  // Start/reset conversation pacing when the chat window enters/leaves viewport
  useEffect(() => {
    const el = chatCardRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setChatInView(true);
          setChatPhase(0);
        } else {
          setChatInView(false);
          setChatPhase(0);
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Slow, deliberate conversation timeline starting from Message 1
  useEffect(() => {
    if (!chatInView) return;

    let timers: number[] = [];
    const runChatCycle = () => {
      setChatPhase(0);
      timers = [
        window.setTimeout(() => setChatPhase(1), 1600), // User sends message 2
        window.setTimeout(() => setChatPhase(2), 3400), // Encircle user phrase + show Product Knowledge link
        window.setTimeout(() => setChatPhase(3), 5200), // AI replies with encircled "new TaskFlow AI Assistant" (4.2s hold)
        window.setTimeout(() => setChatPhase(4), 9400), // User confirms context loss
        window.setTimeout(() => setChatPhase(5), 12200), // Interviewer follow-up
        window.setTimeout(() => setChatPhase(6), 15000), // Final user response (holds until 19s)
      ];
    };

    runChatCycle();
    const loop = window.setInterval(runChatCycle, 19000);
    return () => {
      window.clearInterval(loop);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [chatInView]);

  const visibleMessages =
    chatPhase === 0
      ? 1
      : chatPhase <= 2
      ? 2
      : Math.min(chatPhase, CHAT_MESSAGES.length);
  const highlightUserPhrase = chatPhase >= 2;
  const showKnowledgeLink = chatPhase >= 2;
  const highlightAiPhrase = chatPhase >= 3;

  // Keep fixed-height conversation box scrolled to the latest message without changing page height
  useEffect(() => {
    const el = chatScrollRef.current;
    if (!el) return;
    if (visibleMessages <= 3) {
      el.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [visibleMessages]);

  const isCanceled =
    triggerStep === 'clicked-cancel' ||
    triggerStep === 'hover-signout' ||
    triggerStep === 'clicked-signout';
  const isSignedOut = triggerStep === 'clicked-signout';

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center mt-4 sm:mt-6">
      {/* ===================================================================== */}
      {/* STEP 1: Emails & Surveys Animations with Floating Frustration Text    */}
      {/* ===================================================================== */}
      <div className="w-full flex flex-col items-center">
        <div className="anim-float min-h-[2rem] flex items-center justify-center mb-3 sm:mb-5 px-3 w-full">
          <AnimatePresence mode="wait">
            <motion.p
              key={INTRO_PHRASES[phraseIdx].text}
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className={`font-display text-sm sm:text-lg font-bold tracking-tight text-center leading-snug ${INTRO_PHRASES[phraseIdx].tone}`}
            >
              {INTRO_PHRASES[phraseIdx].text}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="flex flex-row items-center justify-center gap-6 sm:gap-24">
          <OpenEmailsGraphic />
          <OpenSurveysGraphic />
        </div>

        {/* Converging Blue Flow Lines from Emails & Surveys into LeaveFix */}
        <svg
          viewBox="0 0 420 96"
          className="w-full max-w-[420px] h-24 overflow-visible pointer-events-none my-1"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M110 4 C110 26, 210 20, 210 42"
            stroke="#93C5FD"
            strokeWidth="2"
            className="anim-flow-dash"
          />
          <path
            d="M310 4 C310 26, 210 20, 210 42"
            stroke="#93C5FD"
            strokeWidth="2"
            className="anim-flow-dash"
          />
          <circle cx="210" cy="42" r="4" fill="#2563EB" />
          <line
            x1="210"
            y1="42"
            x2="210"
            y2="88"
            stroke="#2563EB"
            strokeWidth="2.2"
            className="anim-flow-dash"
          />
          <path
            d="M204 81L210 90L216 81"
            stroke="#2563EB"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* ===================================================================== */}
      {/* STEP 2: LeaveFix Logo & Solution Statement                            */}
      {/* ===================================================================== */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center text-center px-3"
      >
        <div className="h-[46px] sm:h-[58px] overflow-hidden flex items-center justify-center">
          <img
            src={LOGO_SRC}
            alt="LeaveFix"
            referrerPolicy="no-referrer"
            className="w-[172px] h-[172px] sm:w-[228px] sm:h-[228px] max-w-none object-contain mix-blend-multiply select-none translate-y-[11px] sm:translate-y-[15px]"
          />
        </div>
        <p className="mt-2 font-display text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
          Stop guessing. Know the exact reason{' '}
          <span className="text-blue-600">the moment a user leaves.</span>
        </p>
      </motion.div>

      <VerticalFlowLine label="Triggers automatically on user exit" />

      {/* ===================================================================== */}
      {/* STEP 3: Cursor Clicking Sign Out or Cancel Subscription Button        */}
      {/* ===================================================================== */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-sm flex flex-col items-center"
      >
        <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 mb-3 text-center">
          User clicks <span className="text-blue-600">Sign Out</span> or{' '}
          <span className="text-rose-600">Cancel Subscription</span>
        </h3>

        <div className="relative w-full rounded-2xl border border-slate-200/90 bg-white shadow-[0_18px_45px_-16px_rgba(37,99,235,0.12)] p-3.5 sm:p-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center font-display text-[11px] font-bold text-blue-700">
                JD
              </div>
              <div className="text-left">
                <div className="text-[11px] font-bold text-slate-800">Workspace Plan</div>
                <div className="text-[10px] text-slate-500">john@company.com</div>
              </div>
            </div>
            <span
              className={`text-[11px] font-semibold ${
                isCanceled ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {isCanceled ? 'Canceled' : 'Premium Active'}
            </span>
          </div>

          <div className="relative flex items-center justify-center gap-2.5 pt-0.5">
            <button
              type="button"
              onClick={() => setTriggerStep('clicked-signout')}
              className={`py-1.5 px-3 rounded-lg text-[11px] sm:text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                isSignedOut
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : triggerStep === 'hover-signout'
                  ? 'bg-slate-100 text-slate-900 border-slate-300'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {isSignedOut ? 'Signing Out...' : 'Sign Out'}
            </button>

            <button
              type="button"
              onClick={() => setTriggerStep('clicked-cancel')}
              className={`py-1.5 px-3 rounded-lg text-[11px] sm:text-xs font-bold border transition-all cursor-pointer whitespace-nowrap ${
                isCanceled
                  ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                  : triggerStep === 'hover-cancel'
                  ? 'bg-rose-50 text-rose-700 border-rose-300'
                  : 'bg-white text-rose-600 border-rose-200 hover:bg-rose-50'
              }`}
            >
              {isCanceled ? 'Canceled' : 'Cancel Subscription'}
            </button>

            {/* Animated Cursor moving smoothly between Cancel Subscription & Sign Out */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute z-20"
              animate={
                triggerStep === 'idle'
                  ? { left: '50%', top: '92%', opacity: 0.85 }
                  : triggerStep === 'hover-cancel' || triggerStep === 'clicked-cancel'
                  ? { left: '66%', top: '56%', opacity: 1 }
                  : { left: '28%', top: '56%', opacity: 1 }
              }
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            >
              <PointerCursor
                clicking={
                  triggerStep === 'clicked-cancel' || triggerStep === 'clicked-signout'
                }
              />
            </motion.div>
          </div>
        </div>
      </motion.div>

      <VerticalFlowLine label="Pre-Conversation Window appears in 1 sec" />

      {/* ===================================================================== */}
      {/* STEP 4: 1-Sec Pre-Conversation Window                                 */}
      {/* ===================================================================== */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-sm flex flex-col items-center"
      >
        <div className="relative w-full rounded-2xl border border-blue-100 bg-gradient-to-b from-white via-white to-blue-50/40 shadow-[0_22px_50px_-15px_rgba(37,99,235,0.16)] p-5 sm:p-6 text-center">
          <div className="inline-flex items-center justify-center gap-2 mb-3">
            <div
              aria-hidden="true"
              className="w-7 h-7 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50/80 flex items-center justify-center text-[9px] font-semibold text-slate-400 shrink-0"
            >
              Logo
            </div>
            <span className="text-xs font-medium text-slate-500">
              Your Software Name
            </span>
          </div>

          <h4 className="font-display text-lg sm:text-xl font-bold text-slate-900">
            We are sorry to see you go
          </h4>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Help us improve by sharing your feedback
          </p>

          <div className="space-y-2.5 text-left">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Your name (optional)
              </label>
              <div className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-400">
                John Doe
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Your email (optional)
              </label>
              <div className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-400">
                john@example.com
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setModalClicked(true)}
            className={`mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-4 text-xs sm:text-sm font-bold text-white transition-all cursor-pointer ${
              modalClicked
                ? 'bg-blue-700 scale-[0.98] shadow-inner'
                : 'bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/20'
            }`}
          >
            <span>Start Conversation</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="mt-2.5 text-[10px] text-slate-400">
            Your responses will help us improve our service
          </p>

          {/* Animated Cursor clicking Start Conversation -> */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute z-20"
            animate={
              modalClicked
                ? { left: '60%', top: '76%', opacity: 1 }
                : { left: '72%', top: '86%', opacity: 0.9 }
            }
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <PointerCursor clicking={modalClicked} />
          </motion.div>
        </div>
      </motion.div>

      <VerticalFlowLine label="Conversation gets started" />

      {/* ===================================================================== */}
      {/* STEP 5: AI-Powered Exit Conversation (Interviewer <-> User)           */}
      {/* ===================================================================== */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-2xl flex flex-col items-center"
      >
        <div className="text-center mb-3 px-2">
          <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
            <span className="text-blue-600">AI-Powered</span> Exit Conversation
          </h3>
          <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600">
            Connects vague user feedback directly to your product knowledge in real time.
          </p>
        </div>

        {/* Fixed-height SaaS Interview Window (never expands or collapses page below) */}
        <div
          ref={chatCardRef}
          className="w-full rounded-2xl border border-slate-200/90 bg-white shadow-[0_22px_54px_-16px_rgba(37,99,235,0.14)] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-slate-100 bg-slate-50/60">
            <div className="flex items-center gap-2.5">
              <SoftwareLogoIcon className="w-7 h-7 shrink-0 shadow-xs rounded-lg" />
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900">
                  Your Software Name
                </div>
                <div className="text-[11px] text-slate-500">Exit Conversation</div>
              </div>
            </div>
            <span className="text-[11px] font-medium text-slate-400">
              Confidential conversation
            </span>
          </div>

          {/* Fixed-height smooth-scrolling chat transcript (scrollbar hidden) */}
          <div
            ref={chatScrollRef}
            className="h-[400px] sm:h-[420px] overflow-y-auto no-scrollbar px-4 sm:px-6 py-4 space-y-3 bg-white"
          >
            <AnimatePresence initial={false}>
              {CHAT_MESSAGES.slice(0, visibleMessages).map((msg) => {
                const isPhraseCircled =
                  msg.role === 'USER' ? highlightUserPhrase : highlightAiPhrase;

                return (
                  <React.Fragment key={msg.id}>
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                      className={`flex items-end gap-2.5 ${
                        msg.role === 'USER' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {msg.role === 'INTERVIEWER' && (
                        <SoftwareLogoIcon className="w-7 h-7 shrink-0 mb-0.5 rounded-lg shadow-xs" />
                      )}

                      <div
                        className={`flex flex-col max-w-[82%] ${
                          msg.role === 'USER' ? 'items-end' : 'items-start'
                        }`}
                      >
                        <span
                          className={`text-[11px] font-semibold tracking-tight mb-1 ${
                            msg.role === 'INTERVIEWER'
                              ? 'text-blue-600'
                              : 'text-slate-400'
                          }`}
                        >
                          {msg.role === 'INTERVIEWER'
                            ? 'AI (Your Software Name)'
                            : 'User'}
                        </span>

                        <div
                          className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                            msg.role === 'USER'
                              ? 'bg-slate-800 text-white rounded-br-sm shadow-xs'
                              : 'bg-blue-50/80 text-slate-800 border border-blue-100 rounded-bl-sm'
                          }`}
                        >
                          {msg.before}
                          {msg.encircled && (
                            <EncircledPhrase
                              text={msg.encircled}
                              active={isPhraseCircled}
                              darkBubble={msg.role === 'USER'}
                            />
                          )}
                          {msg.after}
                        </div>
                      </div>

                      {msg.role === 'USER' && (
                        <img
                          src={avatarOneImg}
                          alt="Customer"
                          className="w-7 h-7 rounded-full object-cover border border-slate-200 shrink-0 mb-0.5"
                        />
                      )}
                    </motion.div>

                    {/* Arrow connecting "current feature addition" down to "new TaskFlow AI Assistant" */}
                    {msg.id === 2 && showKnowledgeLink && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="relative my-1 z-10 pointer-events-none"
                      >
                        <svg
                          viewBox="0 0 400 64"
                          preserveAspectRatio="none"
                          className="w-full h-16 overflow-visible"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M258 0 C258 28, 134 28, 134 60"
                            stroke="#2563EB"
                            strokeWidth="2.2"
                            vectorEffect="non-scaling-stroke"
                            className="anim-flow-dash"
                          />
                          <path
                            d="M128 53L134 62L140 53"
                            stroke="#2563EB"
                            strokeWidth="2.2"
                            vectorEffect="non-scaling-stroke"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span className="absolute left-[56%] sm:left-[55%] right-2 top-[56%] -translate-y-1/2 font-display text-[11px] sm:text-xs font-bold text-blue-600 tracking-tight text-left leading-snug">
                          According to your Product Knowledge
                        </span>
                      </motion.div>
                    )}
                  </React.Fragment>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Static bottom input bar matching a real live interview screen */}
          <div className="px-4 sm:px-6 py-3 border-t border-slate-100 bg-slate-50/40 flex items-center gap-2.5">
            <div className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-400 text-left">
              Type your response...
            </div>
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Send className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* ===================================================================== */}
      {/* Converging Multi-User Lines Joining Down into Data Extraction         */}
      {/* ===================================================================== */}
      <svg
        viewBox="0 0 420 92"
        className="w-full max-w-[420px] h-24 overflow-visible pointer-events-none my-1"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M70 4 C70 28, 210 20, 210 42"
          stroke="#93C5FD"
          strokeWidth="2"
          className="anim-flow-dash"
        />
        <path
          d="M160 4 C160 28, 210 20, 210 42"
          stroke="#60A5FA"
          strokeWidth="2"
          className="anim-flow-dash"
        />
        <path
          d="M260 4 C260 28, 210 20, 210 42"
          stroke="#60A5FA"
          strokeWidth="2"
          className="anim-flow-dash"
        />
        <path
          d="M350 4 C350 28, 210 20, 210 42"
          stroke="#93C5FD"
          strokeWidth="2"
          className="anim-flow-dash"
        />
        <circle cx="210" cy="42" r="4" fill="#2563EB" />
        <line
          x1="210"
          y1="42"
          x2="210"
          y2="84"
          stroke="#2563EB"
          strokeWidth="2.2"
          className="anim-flow-dash"
        />
        <path
          d="M204 77L210 86L216 77"
          stroke="#2563EB"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* ===================================================================== */}
      {/* STEP 6: LeaveFix Data Extraction                                      */}
      {/* ===================================================================== */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-xl flex flex-col items-center text-center"
      >
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className="h-[34px] sm:h-[42px] overflow-hidden flex items-center justify-center">
            <img
              src={LOGO_SRC}
              alt="LeaveFix"
              referrerPolicy="no-referrer"
              className="w-[126px] h-[126px] sm:w-[162px] sm:h-[162px] max-w-none object-contain mix-blend-multiply select-none translate-y-[8px] sm:translate-y-[10px]"
            />
          </div>
          <span className="font-display text-lg sm:text-2xl font-bold text-slate-900">
            Data Extraction
          </span>
        </div>

        {/* Open SVG / visual showing real customer interviews merging into structured extraction engine */}
        <svg
          viewBox="0 0 420 152"
          className="w-full max-w-[420px] h-auto overflow-visible"
          aria-hidden="true"
        >
          <defs>
            {EXTRACTION_PROFILES.map((profile, idx) => (
              <clipPath key={profile.name} id={`extract-avatar-clip-${idx}`}>
                <circle cx="34" cy={profile.cy} r="14" />
              </clipPath>
            ))}
          </defs>

          {/* Real people face profile nodes on left */}
          {EXTRACTION_PROFILES.map((profile, idx) => (
            <g key={profile.name}>
              <path
                d={`M49 ${profile.cy} C106 ${profile.cy}, 126 76, 178 76`}
                fill="none"
                stroke="#60A5FA"
                strokeWidth="2"
                className="anim-flow-dash"
              />
              <circle
                cx="34"
                cy={profile.cy}
                r="15.5"
                fill="#FFFFFF"
                stroke="#3B82F6"
                strokeWidth="2"
              />
              <image
                href={profile.src}
                x="20"
                y={profile.cy - 14}
                width="28"
                height="28"
                preserveAspectRatio="xMidYMid slice"
                clipPath={`url(#extract-avatar-clip-${idx})`}
              />
            </g>
          ))}

          {/* Central Extraction Blue Cube */}
          <g className="anim-float">
            <rect
              x="182"
              y="38"
              width="86"
              height="76"
              rx="14"
              fill="#2563EB"
            />
            <rect
              x="194"
              y="62"
              width="62"
              height="28"
              rx="8"
              fill="#1D4ED8"
            />
            <circle cx="207" cy="76" r="4.5" fill="#93C5FD" />
            <circle cx="219" cy="76" r="4.5" fill="#FFFFFF" />
            <circle cx="231" cy="76" r="4.5" fill="#60A5FA" />
            <circle cx="243" cy="76" r="4.5" fill="#DBEAFE" />
          </g>

          {/* Structured Insights emerging on right */}
          {[
            { y: 40, label: 'Root Cause' },
            { y: 76, label: 'Feature Gap' },
            { y: 112, label: 'Fix Priority' },
          ].map((item) => (
            <g key={item.label}>
              <path
                d={`M268 76 C295 76, 305 ${item.y}, 322 ${item.y}`}
                fill="none"
                stroke="#2563EB"
                strokeWidth="2"
                className="anim-flow-dash"
              />
              <rect
                x="324"
                y={item.y - 12}
                width="86"
                height="24"
                rx="6"
                fill="#EFF6FF"
                stroke="#93C5FD"
                strokeWidth="1.5"
              />
              <text
                x="367"
                y={item.y + 4}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#1D4ED8"
              >
                {item.label}
              </text>
            </g>
          ))}
        </svg>
      </motion.div>

      <VerticalFlowLine label="Structured into clear causes & fixes" />

      {/* ===================================================================== */}
      {/* STEP 7: Analytics, Cancellation Causes & Top Recommendations (Images) */}
      {/* ===================================================================== */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full flex flex-col items-center pb-8"
      >
        <div className="text-center max-w-2xl mx-auto mb-6 px-2">
          <h3 className="font-display text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Detailed Cancellation Causes &amp;{' '}
            <span className="text-blue-600">Actionable Recommendations</span>
          </h3>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Understand why users leave and know exactly what to fix next.
          </p>
        </div>

        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6">
          {ANALYTICS_IMAGES.map((item) => (
            <button
              key={item.src}
              type="button"
              onClick={() => setZoomedImg(item)}
              className={`group text-left rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-[0_18px_48px_-16px_rgba(37,99,235,0.12)] hover:shadow-[0_24px_56px_-14px_rgba(37,99,235,0.2)] hover:border-blue-300 transition-all cursor-zoom-in ${
                item.wide ? 'md:col-span-2' : ''
              }`}
            >
              <div className="bg-slate-50/50 border-b border-slate-100 overflow-hidden">
                <img
                  src={item.src}
                  alt={item.title}
                  className="w-full h-auto block object-cover group-hover:scale-[1.01] transition-transform duration-300"
                />
              </div>
              <div className="p-4 sm:p-5">
                <h4 className="font-display text-sm sm:text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  {item.title}
                </h4>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {item.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </motion.div>

      <VerticalFlowLine />

      {/* ===================================================================== */}
      {/* STEP 8: Final Hook & Free 20 Interviews CTA                           */}
      {/* ===================================================================== */}
      <motion.section
        aria-label="Get started with LeaveFix"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-2xl mx-auto flex flex-col items-center text-center pt-2 pb-12 sm:pb-16 px-3"
      >
        <h3
          className="font-display font-extrabold text-slate-900 tracking-tight leading-[1.16] text-balance"
          style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
        >
          Ready to{' '}
          <span className="text-blue-600">stop guessing</span>{' '}
          why users leave?
        </h3>

        <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
          Turn silent cancellations into crystal-clear product fixes—before your next customer walks away.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs sm:text-sm font-semibold text-slate-700 tracking-normal [word-spacing:0.14em]">
          <span className="inline-flex items-center gap-2">
            <Check className="w-4 h-4 text-blue-600 shrink-0" />
            <span>Get 20 free Exit Conversations</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <Check className="w-4 h-4 text-blue-600 shrink-0" />
            <span>No credit card required</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => navigate({ to: '/landing' })}
          className="group mt-6 inline-flex items-center justify-center gap-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-display text-sm sm:text-base font-bold px-8 py-3.5 shadow-[0_14px_34px_-8px_rgba(37,99,235,0.45)] hover:shadow-[0_18px_40px_-8px_rgba(37,99,235,0.55)] transition-all cursor-pointer"
        >
          <span className="tracking-wide [word-spacing:0.16em]">
            Get 20 Free Exit Conversations
          </span>
          <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </motion.section>

      {/* Lightbox Modal when user clicks an analytics image to inspect details */}
      <AnimatePresence>
        {zoomedImg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedImg(null)}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl rounded-2xl bg-white shadow-2xl overflow-hidden border border-slate-200"
            >
              <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-slate-100">
                <div>
                  <h4 className="font-display text-sm sm:text-base font-bold text-slate-900">
                    {zoomedImg.title}
                  </h4>
                  <p className="text-xs text-slate-500">{zoomedImg.caption}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setZoomedImg(null)}
                  aria-label="Close preview"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="max-h-[80vh] overflow-auto bg-white">
                <img
                  src={zoomedImg.src}
                  alt={zoomedImg.title}
                  className="w-full h-auto block"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
