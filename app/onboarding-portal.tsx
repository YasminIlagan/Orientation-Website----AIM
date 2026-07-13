"use client";

import { useState, useEffect, useRef } from "react";
import {
  Lock,
  CheckCircle2,
  PlayCircle,
  Play,
  Pause,
  ChevronRight,
  Award,
  Download,
  BookOpen,
  Clock,
  RotateCcw,
  Building2,
  User,
  Volume2,
  Maximize2,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// ─── Data ────────────────────────────────────────────────────────────────────

const MODULES = [
  {
    id: 1,
    title: "Module 1: Company History & Values",
    duration: "4:32",
    durationSec: 272,
    description:
      "Learn about NovaCorp's founding story, our core values, and the culture that defines how we work and grow together as an organization.",
    thumbnail: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=450&fit=crop&auto=format",
  },
  {
    id: 2,
    title: "Module 2: Code of Conduct & Ethics",
    duration: "6:15",
    durationSec: 375,
    description:
      "Understand the workplace standards, anti-harassment policies, conflict of interest guidelines, and ethical expectations for all NovaCorp employees.",
    thumbnail: "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=800&h=450&fit=crop&auto=format",
  },
  {
    id: 3,
    title: "Module 3: Benefits & Compensation",
    duration: "5:48",
    durationSec: 348,
    description:
      "A full walkthrough of your salary structure, HMO coverage, government-mandated benefits (SSS, PhilHealth, Pag-IBIG), and leave entitlements.",
    thumbnail: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&h=450&fit=crop&auto=format",
  },
  {
    id: 4,
    title: "Module 4: IT Systems & Security",
    duration: "7:20",
    durationSec: 440,
    description:
      "How to set up your company email, VPN, project management tools, and the data security policies you are required to follow from Day 1.",
    thumbnail: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=450&fit=crop&auto=format",
  },
  {
    id: 5,
    title: "Module 5: Health, Safety & Emergency Procedures",
    duration: "3:55",
    durationSec: 235,
    description:
      "Workplace safety protocols, emergency evacuation procedures, incident reporting, and the people to contact in case of an emergency.",
    thumbnail: "https://images.unsplash.com/photo-1504439468489-c8920d796a29?w=800&h=450&fit=crop&auto=format",
  },
];

const QUESTIONS = [
  {
    id: 1,
    question: "Which of the following best describes NovaCorp's primary core value?",
    options: ["Speed over quality", "Integrity and accountability", "Individual achievement", "Strict hierarchy"],
    correct: 1,
  },
  {
    id: 2,
    question: "What should you do if you witness a potential conflict of interest in the workplace?",
    options: [
      "Ignore it if it doesn't affect you",
      "Discuss it openly in team meetings",
      "Report it to your direct manager or HR",
      "Handle it informally between colleagues",
    ],
    correct: 2,
  },
  {
    id: 3,
    question: "Government-mandated benefits in the Philippines include all of the following EXCEPT:",
    options: ["SSS / GSIS contributions", "PhilHealth coverage", "Pag-IBIG fund", "Private health insurance"],
    correct: 3,
  },
  {
    id: 4,
    question: "When using company IT systems, employees are required to:",
    options: [
      "Share passwords with trusted teammates",
      "Use personal devices for company data",
      "Follow the Acceptable Use Policy at all times",
      "Disable VPN when working from home for speed",
    ],
    correct: 2,
  },
  {
    id: 5,
    question: "In case of a workplace emergency, the FIRST action you should take is:",
    options: [
      "Call a colleague for advice",
      "Post about it on social media",
      "Follow the posted evacuation plan and alert building security",
      "Wait for instructions from your manager",
    ],
    correct: 2,
  },
  {
    id: 6,
    question: "How many days of service leave are regular employees entitled to annually?",
    options: ["3 days", "5 days", "10 days", "15 days"],
    correct: 2,
  },
  {
    id: 7,
    question: "Which behavior is considered a violation of the NovaCorp Code of Conduct?",
    options: [
      "Raising concerns through proper channels",
      "Accepting gifts above the declared threshold from vendors",
      "Attending optional company training",
      "Working overtime with prior manager approval",
    ],
    correct: 1,
  },
  {
    id: 8,
    question: "Data classified as 'Confidential' must be:",
    options: [
      "Shared freely within the department",
      "Posted on internal wikis for visibility",
      "Handled only by authorized personnel and never transmitted unencrypted",
      "Deleted after 30 days automatically",
    ],
    correct: 2,
  },
  {
    id: 9,
    question: "Who is responsible for reporting workplace safety hazards?",
    options: [
      "Only the Safety Officer",
      "Only senior management",
      "Every employee upon noticing a hazard",
      "The building maintenance team exclusively",
    ],
    correct: 2,
  },
  {
    id: 10,
    question: "What is the passing score for this orientation exam?",
    options: ["50%", "60%", "70%", "80%"],
    correct: 3,
  },
];

const PASSING_SCORE = 0.8;

// ─── Types ───────────────────────────────────────────────────────────────────

type ModuleStatus = "locked" | "available" | "in-progress" | "completed";

interface ModuleState {
  status: ModuleStatus;
  progress: number; // 0–1
}

type View = "player" | "exam" | "result";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function StatusIcon({ status }: { status: ModuleStatus }) {
  if (status === "completed")
    return <CheckCircle2 size={16} className="text-green-400 shrink-0" />;
  if (status === "in-progress")
    return <PlayCircle size={16} className="text-blue-400 shrink-0" />;
  if (status === "available")
    return <PlayCircle size={16} className="text-slate-400 shrink-0" />;
  return <Lock size={14} className="text-slate-600 shrink-0" />;
}

// ─── Confetti ────────────────────────────────────────────────────────────────

function Confetti() {
  const pieces = Array.from({ length: 32 }, (_, i) => i);
  const colors = ["#1D4ED8", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#06B6D4"];
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-50">
      {pieces.map((i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-sm"
          style={{
            background: colors[i % colors.length],
            left: `${Math.random() * 100}%`,
            top: "-8px",
          }}
          initial={{ y: -8, rotate: 0, opacity: 1 }}
          animate={{
            y: window.innerHeight + 20,
            rotate: Math.random() * 720 - 360,
            opacity: [1, 1, 0],
            x: (Math.random() - 0.5) * 200,
          }}
          transition={{
            duration: 2 + Math.random() * 1.5,
            delay: Math.random() * 0.8,
            ease: "easeIn",
          }}
        />
      ))}
    </div>
  );
}

// ─── Fake Video Player ────────────────────────────────────────────────────────

function VideoPlayer({
  module,
  onComplete,
}: {
  module: (typeof MODULES)[0];
  onComplete: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [marked, setMarked] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const total = module.durationSec;
  const progress = Math.min(elapsed / total, 1);
  const finished = progress >= 1;

  useEffect(() => {
    setPlaying(false);
    setElapsed(0);
    setMarked(false);
  }, [module.id]);

  useEffect(() => {
    if (playing && !finished) {
      intervalRef.current = setInterval(() => {
        setElapsed((e) => {
          if (e >= total) {
            clearInterval(intervalRef.current!);
            setPlaying(false);
            return total;
          }
          return e + 1;
        });
      }, 200); // fast-forward for demo: 1 real sec = 5 video secs
    } else {
      clearInterval(intervalRef.current!);
    }
    return () => clearInterval(intervalRef.current!);
  }, [playing, finished, total]);

  return (
    <div className="space-y-5">
      {/* Player */}
      <div className="relative w-full rounded-xl overflow-hidden bg-black aspect-video group">
        <img
          src={module.thumbnail}
          alt={module.title}
          className={`w-full h-full object-cover transition-opacity duration-300 ${playing ? "opacity-60" : "opacity-80"}`}
        />

        {/* Overlay controls */}
        <div className="absolute inset-0 flex flex-col justify-between p-4">
          {/* Top badge */}
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold bg-black/60 text-white px-2.5 py-1 rounded-full backdrop-blur-sm">
              {module.title.split(":")[0]}
            </span>
            {finished && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-xs font-bold bg-green-500 text-white px-2.5 py-1 rounded-full"
              >
                ✓ Watched
              </motion.span>
            )}
          </div>

          {/* Center play button */}
          <button
            onClick={() => setPlaying((p) => !p)}
            className="absolute inset-0 flex items-center justify-center"
          >
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className={`w-16 h-16 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center transition ${playing ? "opacity-0 group-hover:opacity-100" : "opacity-100"}`}
            >
              {playing ? (
                <Pause size={26} className="text-white" />
              ) : (
                <Play size={26} className="text-white ml-1" />
              )}
            </motion.div>
          </button>

          {/* Bottom controls */}
          <div className="space-y-2">
            {/* Progress bar */}
            <div className="w-full h-1 bg-white/30 rounded-full overflow-hidden cursor-pointer">
              <motion.div
                className="h-full bg-blue-500 rounded-full"
                style={{ width: `${progress * 100}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setPlaying((p) => !p)}
                  className="text-white/80 hover:text-white transition"
                >
                  {playing ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <Volume2 size={16} className="text-white/60" />
                <span className="text-xs text-white/80 font-mono">
                  {fmt(elapsed)} / {module.duration}
                </span>
              </div>
              <Maximize2 size={14} className="text-white/60" />
            </div>
          </div>
        </div>
      </div>

      {/* Meta */}
      <div>
        <h2 className="text-lg font-bold text-slate-900">{module.title}</h2>
        <p className="text-sm text-slate-500 mt-1 leading-relaxed">{module.description}</p>
      </div>

      {/* Mark complete */}
      <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-5 py-4">
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full ${finished ? "bg-green-500" : "bg-amber-400"}`} />
          <p className="text-sm text-slate-600">
            {finished
              ? "You have finished watching this video."
              : `Watch until the end to unlock completion — ${Math.round(progress * 100)}% done.`}
          </p>
        </div>
        <button
          disabled={!finished || marked}
          onClick={() => {
            setMarked(true);
            onComplete();
          }}
          className={`text-sm font-semibold px-5 py-2 rounded-lg transition ${
            finished && !marked
              ? "bg-blue-600 text-white hover:bg-blue-700"
              : marked
              ? "bg-green-500 text-white cursor-default"
              : "bg-slate-200 text-slate-400 cursor-not-allowed"
          }`}
        >
          {marked ? "✓ Completed" : "Mark as Complete"}
        </button>
      </div>

      {/* Demo note */}
      <p className="text-xs text-slate-400 text-center">
        Demo mode — video plays 5× speed. Press play to simulate watching.
      </p>
    </div>
  );
}

// ─── Exam ────────────────────────────────────────────────────────────────────

function ExamSection({ onFinish }: { onFinish: (score: number) => void }) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const q = QUESTIONS[current];
  const selected = answers[q.id];
  const isLast = current === QUESTIONS.length - 1;

  const handleNext = () => {
    if (isLast) {
      const correct = QUESTIONS.filter((q) => answers[q.id] === q.correct).length;
      onFinish(correct / QUESTIONS.length);
    } else {
      setCurrent((c) => c + 1);
    }
  };

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
            Orientation Exam
          </span>
          <span className="text-xs font-semibold text-slate-500">
            Question {current + 1} of {QUESTIONS.length}
          </span>
        </div>
        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-blue-600 rounded-full"
            animate={{ width: `${((current + 1) / QUESTIONS.length) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={q.id}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.22 }}
          className="space-y-5"
        >
          <h2 className="text-xl font-bold text-slate-900 leading-snug">{q.question}</h2>

          <div className="space-y-3">
            {q.options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => setAnswers((a) => ({ ...a, [q.id]: idx }))}
                className={`w-full text-left px-5 py-4 rounded-xl border-2 text-sm font-medium transition ${
                  selected === idx
                    ? "border-blue-600 bg-blue-50 text-blue-900"
                    : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-slate-50"
                }`}
              >
                <span
                  className={`inline-flex w-6 h-6 rounded-full border-2 items-center justify-center text-xs font-bold mr-3 ${
                    selected === idx
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-300 text-slate-400"
                  }`}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                {opt}
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between pt-2">
        <button
          disabled={current === 0}
          onClick={() => setCurrent((c) => c - 1)}
          className="text-sm font-semibold text-slate-500 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition"
        >
          ← Back
        </button>
        <button
          disabled={selected === undefined}
          onClick={handleNext}
          className={`flex items-center gap-2 text-sm font-bold px-6 py-2.5 rounded-lg transition ${
            selected !== undefined
              ? "bg-blue-600 text-white hover:bg-blue-700"
              : "bg-slate-200 text-slate-400 cursor-not-allowed"
          }`}
        >
          {isLast ? "Submit Exam" : "Next Question"}
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}

// ─── Result ──────────────────────────────────────────────────────────────────

function ResultScreen({
  score,
  onRetry,
}: {
  score: number;
  onRetry: () => void;
}) {
  const passed = score >= PASSING_SCORE;
  const pct = Math.round(score * 100);

  return (
    <>
      {passed && <Confetti />}
      <div className="max-w-lg mx-auto text-center space-y-8">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, type: "spring" }}
          className={`w-24 h-24 rounded-full mx-auto flex items-center justify-center ${
            passed ? "bg-green-100" : "bg-red-100"
          }`}
        >
          {passed ? (
            <Award size={44} className="text-green-600" />
          ) : (
            <RotateCcw size={40} className="text-red-500" />
          )}
        </motion.div>

        <div>
          <h2 className="text-3xl font-bold text-slate-900">
            {passed ? "Congratulations!" : "Almost there!"}
          </h2>
          <p className="text-slate-500 mt-2 text-sm">
            {passed
              ? "You have successfully passed the NovaCorp orientation exam."
              : `You scored ${pct}%. A minimum of ${Math.round(PASSING_SCORE * 100)}% is required to pass.`}
          </p>
        </div>

        <div
          className={`rounded-2xl border-2 p-8 ${
            passed ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"
          }`}
        >
          <p className="text-6xl font-black text-slate-900">{pct}%</p>
          <p className="text-sm text-slate-500 mt-1">
            {Math.round(score * QUESTIONS.length)} out of {QUESTIONS.length} correct
          </p>
          <div
            className={`inline-flex items-center gap-2 mt-4 px-4 py-1.5 rounded-full text-sm font-bold ${
              passed
                ? "bg-green-500 text-white"
                : "bg-red-500 text-white"
            }`}
          >
            {passed ? <CheckCircle2 size={14} /> : <Lock size={14} />}
            {passed ? "PASSED" : "FAILED"}
          </div>
        </div>

        {passed ? (
          <div className="space-y-3">
            <button className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition">
              <Download size={18} /> Download Certificate
            </button>
            <p className="text-xs text-slate-400">
              Your certificate will be sent to your company email within 24 hours.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <button
              onClick={onRetry}
              className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-bold py-3.5 rounded-xl transition"
            >
              <RotateCcw size={16} /> Retake Exam
            </button>
            <p className="text-xs text-slate-400">
              Please review the orientation modules before retaking.
            </p>
          </div>
        )}
      </div>
    </>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [moduleStates, setModuleStates] = useState<ModuleState[]>(
    MODULES.map((_, i) => ({
      status: i === 0 ? "available" : "locked",
      progress: 0,
    }))
  );
  const [activeModule, setActiveModule] = useState(0);
  const [view, setView] = useState<View>("player");
  const [examScore, setExamScore] = useState<number | null>(null);
  const [showUnlock, setShowUnlock] = useState<number | null>(null);

  const allDone = moduleStates.every((m) => m.status === "completed");
  const completedCount = moduleStates.filter((m) => m.status === "completed").length;
  const overallProgress = completedCount / MODULES.length;

  const handleModuleComplete = () => {
    setModuleStates((prev) => {
      const next = [...prev];
      next[activeModule] = { status: "completed", progress: 1 };
      const nextIdx = activeModule + 1;
      if (nextIdx < MODULES.length && next[nextIdx].status === "locked") {
        next[nextIdx] = { status: "available", progress: 0 };
        setShowUnlock(nextIdx);
        setTimeout(() => {
          setShowUnlock(null);
          setActiveModule(nextIdx);
        }, 1200);
      }
      return next;
    });
  };

  const handleExamFinish = (score: number) => {
    setExamScore(score);
    setView("result");
  };

  const handleRetry = () => {
    setExamScore(null);
    setView("exam");
  };

  return (
    <div
      className="min-h-screen bg-[#F4F5F7] flex flex-col"
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
    >
      {/* Top bar */}
      <header className="bg-[#1E293B] text-white h-14 flex items-center px-5 justify-between shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-blue-500 rounded flex items-center justify-center">
            <Building2 size={14} />
          </div>
          <span className="text-sm font-bold tracking-wide">NovaCorp — Employee Orientation</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold">
            <User size={13} />
          </div>
          <span className="text-xs text-slate-300 hidden sm:block">Maria Santos</span>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* ── Sidebar ── */}
        <aside className="w-72 bg-[#1E293B] flex flex-col shrink-0 overflow-y-auto">
          {/* Progress summary */}
          <div className="p-5 border-b border-white/10">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Course Progress</p>
              <p className="text-xs font-bold text-blue-400">{Math.round(overallProgress * 100)}%</p>
            </div>
            <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-blue-500 rounded-full"
                animate={{ width: `${overallProgress * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              {completedCount} of {MODULES.length} modules complete
            </p>
          </div>

          {/* Module list */}
          <nav className="flex-1 py-3 px-3 space-y-1">
            {MODULES.map((mod, idx) => {
              const state = moduleStates[idx];
              const isActive = activeModule === idx && view === "player";
              const isUnlocking = showUnlock === idx;

              return (
                <motion.button
                  key={mod.id}
                  disabled={state.status === "locked"}
                  onClick={() => {
                    setActiveModule(idx);
                    setView("player");
                  }}
                  animate={
                    isUnlocking
                      ? { scale: [1, 1.04, 1], backgroundColor: ["#334155", "#1D4ED8", "#334155"] }
                      : {}
                  }
                  transition={{ duration: 0.6 }}
                  className={`w-full flex items-start gap-3 px-3 py-3 rounded-lg text-left transition ${
                    isActive
                      ? "bg-blue-600"
                      : state.status === "locked"
                      ? "opacity-40 cursor-not-allowed"
                      : "hover:bg-slate-700/60"
                  }`}
                >
                  <div className="mt-0.5">
                    <StatusIcon status={state.status} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-xs font-semibold leading-snug ${
                        isActive ? "text-white" : state.status === "completed" ? "text-green-300" : "text-slate-200"
                      }`}
                    >
                      {mod.title}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      <Clock size={10} className="text-slate-500" />
                      <span className="text-xs text-slate-500">{mod.duration}</span>
                    </div>
                    {state.status === "in-progress" && state.progress > 0 && (
                      <div className="mt-1.5 w-full h-1 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-400 rounded-full"
                          style={{ width: `${state.progress * 100}%` }}
                        />
                      </div>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </nav>

          {/* Exam row */}
          <div className="p-3 border-t border-white/10">
            <button
              disabled={!allDone}
              onClick={() => {
                setView("exam");
                setExamScore(null);
              }}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition ${
                allDone
                  ? view === "exam" || view === "result"
                    ? "bg-amber-500 text-white"
                    : "bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40"
                  : "opacity-40 cursor-not-allowed text-slate-500"
              }`}
            >
              {allDone ? (
                <BookOpen size={16} className={view === "exam" || view === "result" ? "text-white" : "text-amber-400"} />
              ) : (
                <Lock size={14} className="text-slate-600" />
              )}
              <div className="flex-1 text-left">
                <p className="text-xs font-bold">
                  {allDone ? "Take the Exam" : "Exam — Locked"}
                </p>
                <p className="text-xs opacity-60">
                  {allDone ? "10 questions · ~5 min" : "Complete all modules first"}
                </p>
              </div>
              {allDone && (
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="w-2 h-2 rounded-full bg-amber-400"
                />
              )}
            </button>
          </div>
        </aside>

        {/* ── Main ── */}
        <main className="flex-1 overflow-y-auto">
          {/* Breadcrumb */}
          <div className="bg-white border-b border-slate-200 px-8 py-3 flex items-center gap-2 text-xs text-slate-500">
            <span>Orientation</span>
            <ChevronRight size={12} />
            {view === "player" ? (
              <>
                <span className="font-semibold text-slate-700">
                  {MODULES[activeModule].title}
                </span>
                <span className="ml-auto text-slate-400">
                  Video {activeModule + 1} of {MODULES.length}
                </span>
              </>
            ) : view === "exam" ? (
              <span className="font-semibold text-slate-700">Orientation Exam</span>
            ) : (
              <span className="font-semibold text-slate-700">Exam Results</span>
            )}
          </div>

          <div className="max-w-3xl mx-auto px-8 py-8">
            <AnimatePresence mode="wait">
              {view === "player" && (
                <motion.div
                  key={`player-${activeModule}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.2 }}
                >
                  <VideoPlayer
                    module={MODULES[activeModule]}
                    onComplete={handleModuleComplete}
                  />

                  {/* Upcoming */}
                  {activeModule < MODULES.length - 1 && (
                    <div className="mt-8 border-t border-slate-200 pt-6">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
                        Up Next
                      </p>
                      <div className="flex items-center gap-4 bg-white border border-slate-200 rounded-xl p-4">
                        <div className="relative w-24 h-14 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                          <img
                            src={MODULES[activeModule + 1].thumbnail}
                            alt=""
                            className={`w-full h-full object-cover ${
                              moduleStates[activeModule + 1].status === "locked" ? "opacity-30 blur-[1px]" : ""
                            }`}
                          />
                          {moduleStates[activeModule + 1].status === "locked" && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <Lock size={18} className="text-slate-500" />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {MODULES[activeModule + 1].title}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                            <Clock size={11} /> {MODULES[activeModule + 1].duration}
                            {moduleStates[activeModule + 1].status === "locked" && (
                              <span className="ml-2 text-slate-400">· Complete this video to unlock</span>
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* All done CTA */}
                  {allDone && view === "player" && (
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold text-amber-900">All modules complete!</p>
                        <p className="text-sm text-amber-700 mt-0.5">You can now take the orientation exam.</p>
                      </div>
                      <button
                        onClick={() => setView("exam")}
                        className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm px-5 py-2.5 rounded-lg transition"
                      >
                        Take Exam <ChevronRight size={15} />
                      </button>
                    </motion.div>
                  )}
                </motion.div>
              )}

              {view === "exam" && (
                <motion.div
                  key="exam"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="mb-6">
                    <h1 className="text-2xl font-black text-slate-900">Orientation Exam</h1>
                    <p className="text-sm text-slate-500 mt-1">
                      Answer all 10 questions. You need 80% or higher to pass and receive your certificate.
                    </p>
                  </div>
                  <ExamSection onFinish={handleExamFinish} />
                </motion.div>
              )}

              {view === "result" && examScore !== null && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <ResultScreen score={examScore} onRetry={handleRetry} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
