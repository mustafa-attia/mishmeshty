"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Gift,
  Heart,
  LoaderCircle,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { experienceConfig as c } from "@/config/experience";
import ApologyExperience from "./apology/ApologyExperience";

const FlowerScene = dynamic(() => import("./flower/FlowerScene"), {
  ssr: false,
  loading: () => <div className="scene-loader"><LoaderCircle className="animate-spin" /></div>,
});

type Stage = "flower" | "welcome" | "password" | "main" | "letter" | "questions" | "music" | "apology" | "final";

const stageIndex: Record<Stage, number> = {
  flower: 0,
  welcome: 1,
  password: 2,
  main: 3,
  letter: 4,
  questions: 5,
  music: 6,
  apology: 7,
  final: 8,
};

function ParticleField({ hearts = false }: { hearts?: boolean }) {
  return (
    <div className="particle-field" aria-hidden="true">
      {Array.from({ length: hearts ? 22 : 32 }, (_, i) => (
        <span
          key={i}
          className={hearts ? "heart-particle" : "glow-particle"}
          style={{
            left: `${(i * 37 + 11) % 100}%`,
            animationDelay: `${(i % 11) * 0.6}s`,
            animationDuration: `${8 + (i % 7)}s`,
          }}
        >
          {hearts ? "♥" : ""}
        </span>
      ))}
    </div>
  );
}

function Progress({ stage }: { stage: Stage }) {
  if (stage === "flower") return null;
  return (
    <div className="progress" aria-label={`Step ${stageIndex[stage]} of 8`}>
      {Array.from({ length: 8 }, (_, i) => (
        <span key={i} className={i < stageIndex[stage] ? "active" : i === stageIndex[stage] ? "current" : ""} />
      ))}
    </div>
  );
}

function CinematicScreen({ children, stageKey }: { children: React.ReactNode; stageKey: string }) {
  return (
    <motion.section
      key={stageKey}
      className="experience-screen"
      initial={{ opacity: 0, filter: "blur(12px)", scale: 1.025 }}
      animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
      exit={{ opacity: 0, filter: "blur(14px)", scale: 0.985 }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.section>
  );
}

function FlowerIntro({ onContinue }: { onContinue: () => void }) {
  const [showText, setShowText] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowText(true), 6800);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <CinematicScreen stageKey="flower">
      <div className="flower-scene">
        <FlowerScene />
      </div>
      <ParticleField hearts />
      <AnimatePresence>
        {showText && (
          <motion.div
            className="flower-copy"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2 }}
          >
            <motion.p
              initial={{ opacity: 0, letterSpacing: "0.28em" }}
              animate={{ opacity: 1, letterSpacing: "0.12em" }}
              transition={{ duration: 1.4 }}
            >
              Just for you...
            </motion.p>
            <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8, duration: 1.2 }}>
              Something beautiful is waiting.
            </motion.h1>
            <motion.button
              className="primary-button ghost-button"
              onClick={onContinue}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.1, duration: 0.8 }}
            >
              Continue <ArrowRight size={17} />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </CinematicScreen>
  );
}

function WelcomeScreen({ onContinue }: { onContinue: () => void }) {
  return (
    <CinematicScreen stageKey="welcome">
      <ParticleField hearts />
      <div className="center-stack welcome-stack">
        <motion.div
          className="gift-icon"
          initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 110, damping: 14, delay: 0.2 }}
        >
          <Gift size={48} strokeWidth={1.25} />
        </motion.div>
        <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}>
          A little surprise
        </motion.p>
        <motion.h1 className="display-title" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
          {c.welcome.title}
        </motion.h1>
        <motion.p className="subtitle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
          {c.welcome.subtitle}
        </motion.p>
        <motion.button className="primary-button" onClick={onContinue} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.35 }}>
          {c.welcome.button} <ArrowRight size={18} />
        </motion.button>
      </div>
    </CinematicScreen>
  );
}

function PasswordScreen({ onSuccess }: { onSuccess: () => void }) {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to unlock.");
      setSuccess(data.message);
      window.setTimeout(onSuccess, 1100);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Oops! That's not quite right. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <CinematicScreen stageKey="password">
      <ParticleField />
      <motion.div className="glass-card password-card" initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
        <div className="lock-mark"><Heart size={22} fill="currentColor" /></div>
        <h1 className="display-title small">{c.password.title}</h1>
        <p className="subtitle">{c.password.description}</p>
        <form onSubmit={submit}>
          <div className={`password-field ${error ? "has-error" : ""}`}>
            <input
              type={show ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={c.password.placeholder}
              aria-label="Password"
              autoComplete="off"
            />
            <button type="button" onClick={() => setShow((value) => !value)} aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <AnimatePresence mode="wait">
            {error && <motion.p key="error" className="form-message error" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>{error}</motion.p>}
            {success && <motion.p key="success" className="form-message success" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>{success}</motion.p>}
          </AnimatePresence>
          <button className="primary-button full" type="submit" disabled={loading || !password}>
            {loading ? <LoaderCircle className="animate-spin" size={18} /> : <>{c.password.button} <ArrowRight size={18} /></>}
          </button>
        </form>
      </motion.div>
    </CinematicScreen>
  );
}

function MainExperience({ onContinue }: { onContinue: () => void }) {
  return (
    <CinematicScreen stageKey="main">
      <ParticleField hearts />
      <div className="center-stack main-stack">
        <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          This moment is for
        </motion.p>
        <motion.h1
          className="recipient-name"
          initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.55, duration: 1.2 }}
        >
          {c.main.recipientName}
        </motion.h1>
        <motion.h2
          className="display-title main-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 1 }}
        >
          {c.main.title}
        </motion.h2>
        <motion.p className="subtitle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}>
          {c.main.subtitle}
        </motion.p>
        <motion.button className="primary-button" onClick={onContinue} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.9 }}>
          Next <ArrowRight size={18} />
        </motion.button>
      </div>
    </CinematicScreen>
  );
}

function LoveLetter({ onContinue }: { onContinue: () => void }) {
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setVisible((value) => {
        if (value >= c.letter.message.length) {
          window.clearInterval(timer);
          return value;
        }
        return value + 1;
      });
    }, 18);
    return () => window.clearInterval(timer);
  }, []);

  const complete = visible >= c.letter.message.length;

  return (
    <CinematicScreen stageKey="letter">
      <ParticleField />
      <motion.article dir="rtl" className="glass-card letter-card" initial={{ opacity: 0, y: 30, rotateX: 4 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: 1 }}>
        <div className="letter-rule" />
        <p className="eyebrow">{c.letter.title}</p>
        <div className="letter-text" aria-label={c.letter.message}>
          {c.letter.message.slice(0, visible)}
          {!complete && <span className="type-caret" />}
        </div>
        {complete && (
          <motion.button className="primary-button" onClick={onContinue} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            Continue <ArrowRight size={18} />
          </motion.button>
        )}
      </motion.article>
    </CinematicScreen>
  );
}

function Questions({ onContinue }: { onContinue: () => void }) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [response, setResponse] = useState("");
  const question = c.questions[questionIndex];

  function choose(answer: (typeof c.questions)[number]["options"][number]) {
    setResponse(answer.response);
  }

  function next() {
    setResponse("");
    if (questionIndex < c.questions.length - 1) setQuestionIndex((index) => index + 1);
    else onContinue();
  }

  return (
    <CinematicScreen stageKey="questions">
      <ParticleField hearts />
      <motion.div className="glass-card question-card" key={question.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
        <motion.div className="heart-character" animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }}>
          <Heart size={38} fill="currentColor" />
        </motion.div>
        <p className="eyebrow">Just one little question</p>
        <h1 className="display-title question-title">{question.question}</h1>
        <div className="answer-grid">
          {question.options.map((option) => (
            <button key={option.label} className="answer-button" onClick={() => choose(option)}>
              {option.label}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          {response && (
            <motion.div className="response" key={response} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <p>{response}</p>
              <button className="primary-button compact" onClick={next}>
                {questionIndex === c.questions.length - 1 ? "Continue" : "One more"} <ArrowRight size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </CinematicScreen>
  );
}

function MusicPlayer({ onContinue }: { onContinue: () => void }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [missing, setMissing] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const audio = new Audio(c.music.source);
    audio.preload = "metadata";
    audio.volume = 0.7;
    audioRef.current = audio;

    const onMetadata = () => {
      setReady(true);
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };
    const onTime = () => setCurrent(audio.currentTime);
    const onEnd = () => setPlaying(false);
    const onError = () => setMissing(true);
    audio.addEventListener("loadedmetadata", onMetadata);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("ended", onEnd);
    audio.addEventListener("error", onError);
    return () => {
      audio.pause();
      audio.removeEventListener("loadedmetadata", onMetadata);
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("ended", onEnd);
      audio.removeEventListener("error", onError);
    };
  }, []);

  async function toggle() {
    if (!audioRef.current || missing) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      try {
        await audioRef.current.play();
        setPlaying(true);
      } catch {
        setMissing(true);
      }
    }
  }

  function seek(value: number) {
    if (!audioRef.current) return;
    audioRef.current.currentTime = value;
    setCurrent(value);
  }

  function changeVolume(value: number) {
    setVolume(value);
    setMuted(value === 0);
    if (audioRef.current) {
      audioRef.current.volume = value;
      audioRef.current.muted = value === 0;
    }
  }

  function toggleMute() {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (audioRef.current) audioRef.current.muted = nextMuted;
  }

  const formatTime = (value: number) => {
    if (!value) return "0:00";
    const minutes = Math.floor(value / 60);
    const seconds = Math.floor(value % 60).toString().padStart(2, "0");
    return `${minutes}:${seconds}`;
  };

  return (
    <CinematicScreen stageKey="music">
      <ParticleField />
      <motion.div className="glass-card music-card" initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
        <div className={`album-art ${playing ? "playing" : ""}`}>
          <div className="album-heart"><Heart size={36} fill="currentColor" /></div>
          <div className="album-ring" />
        </div>
        <div className="music-info">
          <p className="eyebrow">Special song</p>
          <h1 className="display-title music-title">{c.music.title}</h1>
          <p className="music-artist">{c.music.artist}</p>
        </div>
        {missing ? (
          <p className="missing-audio">Add your song to <code>/public/audio/our-song.mp3</code> to enable playback.</p>
        ) : (
          <>
            <div className="sound-bars" aria-hidden="true">
              {Array.from({ length: 24 }, (_, i) => (
                <span key={i} className={playing ? "moving" : ""} style={{ animationDelay: `${(i % 8) * 0.08}s`, height: `${18 + (i * 13) % 38}px` }} />
              ))}
            </div>
            <input
              className="progress-range"
              type="range"
              min="0"
              max={duration || 0}
              value={Math.min(current, duration || 0)}
              onChange={(event) => seek(Number(event.target.value))}
              aria-label="Track progress"
              disabled={!ready}
            />
            <div className="time-row"><span>{formatTime(current)}</span><span>{formatTime(duration)}</span></div>
            <div className="player-controls">
              <button className="play-button" onClick={toggle} disabled={!ready} aria-label={playing ? "Pause" : "Play"}>
                {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
              </button>
              <button className="icon-button" onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"}>
                {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <input className="volume-range" type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => changeVolume(Number(event.target.value))} aria-label="Volume" />
            </div>
          </>
        )}
        <motion.button className="primary-button" onClick={onContinue} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
          Continue <ArrowRight size={18} />
        </motion.button>
      </motion.div>
    </CinematicScreen>
  );
}

function FinalScreen({ onReplay }: { onReplay: () => void }) {
  const [lineTwo, setLineTwo] = useState(false);
  const [signoff, setSignoff] = useState(false);

  useEffect(() => {
    const one = window.setTimeout(() => setLineTwo(true), 1200);
    const two = window.setTimeout(() => setSignoff(true), 3100);
    return () => {
      window.clearTimeout(one);
      window.clearTimeout(two);
    };
  }, []);

  return (
    <CinematicScreen stageKey="final">
      <motion.div className="final-shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2 }} />
      <ParticleField hearts />
      <div className="center-stack final-stack">
        <motion.div className="final-heart" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 90, damping: 12, delay: 0.4 }}>
          <Heart size={58} fill="currentColor" />
        </motion.div>
        <motion.p className="final-line" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
          {c.final.lineOne}
        </motion.p>
        {lineTwo && <motion.p className="final-special" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>{c.final.lineTwo}</motion.p>}
        {signoff && (
          <motion.div className="signoff" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p>{c.final.signoff}</p>
            <button className="primary-button replay-button" onClick={onReplay}>
              <RotateCcw size={17} /> {c.final.replay}
            </button>
          </motion.div>
        )}
      </div>
    </CinematicScreen>
  );
}

export default function Experience() {
  const [stage, setStage] = useState<Stage>("flower");

  function go(next: Stage) {
    setStage(next);
  }

  function replay() {
    setStage("flower");
  }

  return (
    <main className="experience-root">
      <Progress stage={stage} />
      <AnimatePresence mode="wait">
        {stage === "flower" && <FlowerIntro key="flower" onContinue={() => go("welcome")} />}
        {stage === "welcome" && <WelcomeScreen key="welcome" onContinue={() => go("password")} />}
        {stage === "password" && <PasswordScreen key="password" onSuccess={() => go("main")} />}
        {stage === "main" && <MainExperience key="main" onContinue={() => go("letter")} />}
        {stage === "letter" && <LoveLetter key="letter" onContinue={() => go("questions")} />}
        {stage === "questions" && <Questions key="questions" onContinue={() => go("music")} />}
        {stage === "music" && <MusicPlayer key="music" onContinue={() => go("apology")} />}
        {stage === "apology" && <ApologyExperience key="apology" onComplete={() => go("final")} />}
        {stage === "final" && <FinalScreen key="final" onReplay={replay} />}
      </AnimatePresence>
    </main>
  );
}
