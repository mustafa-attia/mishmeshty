"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Heart, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { experienceConfig as c } from "@/config/experience";
import CryingCharacter from "./CryingCharacter";

type ApologyStage = "intro" | "message" | "question" | "success" | "final";

function Hearts({ success = false }: { success?: boolean }) {
  return (
    <div className={`apology-hearts ${success ? "celebration" : ""}`} aria-hidden="true">
      {Array.from({ length: success ? 38 : 20 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 29 + 7) % 100}%`,
            animationDelay: `${(i % 10) * 0.18}s`,
            animationDuration: `${success ? 2.4 + (i % 5) * 0.35 : 8 + (i % 7)}s`,
          }}
        >
          ♥
        </span>
      ))}
    </div>
  );
}

function Screen({ stageKey, children, success = false }: { stageKey: string; children: React.ReactNode; success?: boolean }) {
  return (
    <motion.section
      key={stageKey}
      className={`experience-screen apology-screen ${success ? "apology-success-bg" : ""}`}
      dir="rtl"
      initial={{ opacity: 0, filter: "blur(12px)", scale: 1.02 }}
      animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
      exit={{ opacity: 0, filter: "blur(10px)", scale: 0.985 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      lang="ar"
    >
      <Hearts success={success} />
      {children}
    </motion.section>
  );
}

function Intro({ onContinue }: { onContinue: () => void }) {
  return (
    <Screen stageKey="apology-intro">
      <motion.div className="apology-intro" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
        <CryingCharacter />
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>{c.apology.intro.lineOne}</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75 }}>{c.apology.intro.lineTwo}</motion.h1>
        <motion.button
          className="primary-button apology-button"
          onClick={onContinue}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.15 }}
        >
          {c.apology.intro.button} <ArrowRight className="rtl-arrow" size={18} />
        </motion.button>
      </motion.div>
    </Screen>
  );
}

function Message({ onContinue }: { onContinue: () => void }) {
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setVisible((value) => {
        if (value >= c.apology.message.length) {
          window.clearInterval(timer);
          return value;
        }
        return value + 1;
      });
    }, 12);
    return () => window.clearInterval(timer);
  }, []);

  const complete = visible >= c.apology.message.length;

  return (
    <Screen stageKey="apology-message">
      <div className="apology-letter-shell">
        <CryingCharacter />
        <motion.article
          className="glass-card apology-letter"
          initial={{ opacity: 0, y: 26, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8 }}
        >
          <div className="apology-letter-text" aria-label={c.apology.message}>
            {c.apology.message.slice(0, visible)}
            {!complete && <span className="apology-caret" />}
          </div>
          {complete && (
            <motion.button className="primary-button apology-button" onClick={onContinue} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              طب... <ArrowRight className="rtl-arrow" size={18} />
            </motion.button>
          )}
        </motion.article>
      </div>
    </Screen>
  );
}

function EscapingNoButton({ onYes }: { onYes: () => void }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const yesRef = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState({ x: 20, y: 58 });
  const [messageIndex, setMessageIndex] = useState(-1);
  const [catchCount, setCatchCount] = useState(0);
  const [rotated, setRotated] = useState(0);

  function escape() {
    if (!stageRef.current) return;
    const stage = stageRef.current.getBoundingClientRect();
    const yes = yesRef.current?.getBoundingClientRect();
    const buttonWidth = 112;
    const buttonHeight = 50;
    const margin = 14;
    let next = { x: margin, y: margin };

    for (let attempt = 0; attempt < 12; attempt++) {
      const x = margin + Math.random() * Math.max(1, stage.width - buttonWidth - margin * 2);
      const y = margin + 50 + Math.random() * Math.max(1, stage.height - buttonHeight - margin * 2 - 50);
      const absoluteX = stage.left + x;
      const absoluteY = stage.top + y;
      const overlapsYes = yes
        ? absoluteX < yes.right + 12 && absoluteX + buttonWidth > yes.left - 12 && absoluteY < yes.bottom + 12 && absoluteY + buttonHeight > yes.top - 12
        : false;
      if (!overlapsYes) {
        next = { x, y };
        break;
      }
    }

    const count = catchCount + 1;
    setCatchCount(count);
    setPosition(next);
    setRotated((count * 38) % 360);
    setMessageIndex((previous) => (previous + 1) % c.apology.noMessages.length);
  }

  return (
    <div className="question-stage" ref={stageRef}>
      <AnimatePresence mode="wait">
        {messageIndex >= 0 && (
          <motion.p
            key={messageIndex}
            className="no-message"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            {c.apology.noMessages[messageIndex]}
          </motion.p>
        )}
      </AnimatePresence>
      <motion.button
        ref={yesRef}
        className="apology-choice yes-choice"
        onClick={onYes}
        whileTap={{ scale: 0.96 }}
      >
        {c.apology.question.yes}
      </motion.button>
      <motion.button
        className="apology-choice no-choice"
        style={{ position: "absolute", left: position.x, top: position.y }}
        animate={{
          left: position.x,
          top: position.y,
          rotate: rotated,
          scale: [1, catchCount > 5 ? 0.78 : 0.88, 1],
        }}
        transition={{ type: "spring", stiffness: 520, damping: 24, mass: 0.65 }}
        onPointerEnter={escape}
        onPointerDown={(event) => {
          event.preventDefault();
          escape();
        }}
        onTouchStart={(event) => {
          event.preventDefault();
          escape();
        }}
        onClick={escape}
      >
        {c.apology.question.no}
      </motion.button>
    </div>
  );
}

function Question({ onYes }: { onYes: () => void }) {
  return (
    <Screen stageKey="apology-question">
      <motion.div
        className="glass-card forgiveness-card"
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8 }}
      >
        <CryingCharacter />
        <motion.p className="apology-kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>
          {c.apology.question.kicker}
        </motion.p>
        <motion.h1 initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          {c.apology.question.title}
        </motion.h1>
        <p className="forgiveness-subtitle">
          <span dir="ltr">{c.apology.question.english}</span>
          <br />
          {c.apology.question.arabic}
        </p>
        <EscapingNoButton onYes={onYes} />
      </motion.div>
    </Screen>
  );
}

function Success({ onContinue }: { onContinue: () => void }) {
  return (
    <Screen stageKey="apology-success" success>
      <div className="confetti" aria-hidden="true">
        {Array.from({ length: 44 }, (_, i) => (
          <span
            key={i}
            style={{
              left: `${(i * 37 + 3) % 100}%`,
              animationDelay: `${(i % 11) * 0.07}s`,
              animationDuration: `${1.7 + (i % 6) * 0.18}s`,
            }}
          />
        ))}
      </div>
      <motion.div className="apology-success-content" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9 }}>
        <CryingCharacter celebrating />
        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          {c.apology.success.lineOne}
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
          {c.apology.success.lineTwo}
        </motion.p>
        <motion.strong initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.25 }}>
          {c.apology.success.lineThree}
        </motion.strong>
        <motion.button
          className="primary-button apology-button"
          onClick={onContinue}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8 }}
        >
          كملوا معايا <ArrowRight className="rtl-arrow" size={18} />
        </motion.button>
      </motion.div>
    </Screen>
  );
}

function Final({ onReplay, onComplete }: { onReplay: () => void; onComplete: () => void }) {
  return (
    <Screen stageKey="apology-final" success>
      <motion.article
        className="glass-card apology-final-card"
        initial={{ opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9 }}
      >
        <motion.div className="final-promise-heart" animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.8, repeat: Infinity }}>
          <Heart size={38} fill="currentColor" />
        </motion.div>
        <h1>{c.apology.final.heading}</h1>
        <p className="apology-final-message">{c.apology.final.message}</p>
        <motion.strong initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>
          {c.apology.final.signoff}
        </motion.strong>
        <motion.button
          className="primary-button apology-button replay-apology"
          onClick={onReplay}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5 }}
        >
          <RotateCcw size={17} /> {c.apology.final.replay}
        </motion.button>
        <motion.button
          className="apology-original-final"
          onClick={onComplete}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.1 }}
        >
          نكمل للحظة الأخيرة <ArrowRight className="rtl-arrow" size={16} />
        </motion.button>
      </motion.article>
    </Screen>
  );
}

export default function ApologyExperience({ onComplete }: { onComplete: () => void }) {
  const [stage, setStage] = useState<ApologyStage>("intro");

  function replay() {
    setStage("intro");
  }

  return (
    <AnimatePresence mode="wait">
      {stage === "intro" && <Intro key="intro" onContinue={() => setStage("message")} />}
      {stage === "message" && <Message key="message" onContinue={() => setStage("question")} />}
      {stage === "question" && <Question key="question" onYes={() => setStage("success")} />}
      {stage === "success" && <Success key="success" onContinue={() => setStage("final")} />}
      {stage === "final" && <Final key="final" onReplay={replay} onComplete={onComplete} />}
    </AnimatePresence>
  );
}
