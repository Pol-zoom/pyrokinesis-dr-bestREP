import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import gsap from "gsap";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  AudioLines,
  Check,
  Cpu,
  Crown,
  Fingerprint,
  Heart,
  KeyRound,
  Lock,
  Radar,
  Radio,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wifi,
  Zap,
} from "lucide-react";

import MatrixBackground from "./components/MatrixBackground";
import "./App.css";

type Phase =
  | "welcome"
  | "boot"
  | "connection"
  | "scan"
  | "identity"
  | "override"
  | "warning"
  | "critical"
  | "reboot"
  | "final";

type ActiveStagePhase = Exclude<Phase, "welcome" | "final">;

interface Stage {
  phase: ActiveStagePhase;
  duration: number;
  badge: string;
  title: string;
  subtitle: string;
  code: string;
  cipherTarget: string;
  bpm: number;
  messages: string[];
}

interface ParticleConfig {
  id: number;
  delay: string;
  left: string;
  duration: string;
  size: string;
}

const RECIPIENT_TAG = "ДЛЯ ОСОБЕННОГО ЧЕЛОВЕКА";
const SENDER_SIGNATURE = "Илюха pol_zoom";

const MUSIC_URL = `${import.meta.env.BASE_URL}music.mp3`;

const STAGES: Stage[] = [
  {
    phase: "boot",
    duration: 10000,
    badge: "ЗАГРУЗКА",
    title: "ИНИЦИАЛИЗАЦИЯ",
    subtitle: "Подготовка персонального контура",
    code: "0x01 // ЯДРО_3.0",
    cipherTarget: "PERSONAL_CORE_ONLINE",
    bpm: 72,
    messages: [
      "ЗАПУСК_ПРОТОКОЛА.exe",
      "Инициализация квантового ядра...",
      "Загрузка защищённых модулей памяти...",
      "Проверка целостности нейро-связей...",
      "Настройка персонального канала...",
      "Визуальный движок готов к работе.",
    ],
  },
  {
    phase: "connection",
    duration: 9500,
    badge: "СВЯЗЬ",
    title: "ПОДКЛЮЧЕНИЕ",
    subtitle: "Установка закрытого канала связи",
    code: "0x02 // КАНАЛ_VIP",
    cipherTarget: "SECURE_LINK_VERIFIED",
    bpm: 84,
    messages: [
      "Поиск приватного узла получателя...",
      "Обнаружен приоритетный сигнал #1.",
      "Создание зашифрованного туннеля...",
      "Обмен криптографическими ключами...",
      "Прямая линия связи установлена.",
    ],
  },
  {
    phase: "identity",
    duration: 10000,
    badge: "ДОСТУП",
    title: "ИДЕНТИФИКАЦИЯ",
    subtitle: "Подтверждение личности получателя",
    code: "0x04 // СКАН ЛИЧНОСТИ",
    cipherTarget: "VIP_PERSON_CONFIRMED",
    bpm: 108,
    messages: [
      "Запуск биометрической верификации...",
      "Сверка уникальной цифровой подписи...",
      "Проверка уровня значимости для отправителя...",
      "Совпадение на 100% подтверждено.",
      "Статус: САМЫЙ_ВАЖНЫЙ_РЭПЕР.",
      "Полный доступ успешно разрешён.",
    ],
  },
  {
    phase: "override",
    duration: 10000,
    badge: "ДЕШИФРОВКА",
    title: "СНЯТИЕ ЗАЩИТЫ",
    subtitle: "Открытие главного послания",
    code: "0x05 // Разшифрофка",
    cipherTarget: "MESSAGE_UNLOCKED_100%",
    bpm: 118,
    messages: [
      "Вход в закрытый праздничный сектор...",
      "Дешифровка скрытых строк сообщения...",
      "Снятие криптографических барьеров...",
      "Ключ искренности успешно применён.",
      "Подготовка финального визуального каскада...",
      "Секретное послание готово к показу.",
    ],
  },
  {
    phase: "warning",
    duration: 9000,
    badge: "ВСПЛЕСК",
    title: "ВНИМАНИЕ",
    subtitle: "Уровень поздравлений превышает норму",
    code: "0x06 // Импульс +вайба",
    cipherTarget: "SURGE_DETECTED_MAX!!",
    bpm: 136,
    messages: [
      "ВНИМАНИЕ: зафиксирован мощный всплеск энергии.",
      "Анализ плотности тёплых пожеланий...",
      "Попытка удержать систему...",
      "Предупреждение: память переполнена...",
      "Стабилизация потока невозможна.",
    ],
  },
  {
    phase: "critical",
    duration: 9000,
    badge: "ПЕРЕГРУЗКА",
    title: "КРИТИЧЕСКАЯ ПЕРЕГРУЗКА",
    subtitle: "Слишком огромный пото информации",
    code: "0x07 // ОШИБКА_0xBDAY",
    cipherTarget: "ERR_0xBDAY_HEART_FULL",
    bpm: 158,
    messages: [
      "КРИТИЧЕСКАЯ_ПЕРЕГРУЗКА_0xBDAY",
      "Температура ядра достигла максимума...",
      "Слишком много крутых пожеланий для одного канала.",
      "Сработал протокол праздничного прорыва...",
      "Подготовка к полной перезагрузке...",
      "Переход на финальную частоту...",
    ],
  },
  {
    phase: "reboot",
    duration: 10500,
    badge: "ЗАПУСК",
    title: "ПЕРЕЗАГРУЗКА ЯДРА",
    subtitle: "Активация твоего особенного дня",
    code: "0x08 // ФИНАЛ_2026",
    cipherTarget: "HAPPY_BIRTHDAY_LEGEND",
    bpm: 112,
    messages: [
      "Сохранение главного послания в памяти...",
      "Восстановление всех модулей на 100%...",
      "Синхронизация праздничного салюта...",
      "Калибровка финального экрана...",
      "Все системы готовы.",
      "ДОБРО ПОЖАЛОВАТЬ В ТВОЙ ДЕНЬ.",
    ],
  },
];

const TOTAL_DURATION = STAGES.reduce((total, stage) => total + stage.duration, 0);

const STAGE_ICONS: Record<ActiveStagePhase, ReactNode> = {
  boot: <Cpu size={34} />,
  connection: <Wifi size={34} />,
  scan: <Radar size={34} />,
  identity: <Fingerprint size={34} />,
  override: <KeyRound size={34} />,
  warning: <AlertTriangle size={34} />,
  critical: <ShieldAlert size={34} />,
  reboot: <RefreshCw size={34} />,
};

const CIPHER_GLYPHS = "0123456789ABCDEF#$%&*@+";

function buildDecryptedString(target: string, ratio: number, seed: number): string {
  const lockedCount = Math.floor(target.length * Math.min(1, Math.max(0, ratio)));
  let result = "";
  for (let i = 0; i < target.length; i++) {
    if (i < lockedCount || target[i] === "_") {
      result += target[i];
    } else {
      const idx = (i * 7 + seed * 13) % CIPHER_GLYPHS.length;
      result += CIPHER_GLYPHS[idx];
    }
  }
  return result;
}

function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function triggerHaptic(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Игнорируем на iOS Safari
    }
  }
}

function useIsMobile(breakpoint = 650): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(`(max-width: ${breakpoint}px)`).matches;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const handleChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
    };

    setIsMobile(mediaQuery.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [breakpoint]);

  return isMobile;
}

function App() {
  const isMobile = useIsMobile(650);

  const [phase, setPhase] = useState<Phase>("welcome");
  const [progress, setProgress] = useState(0);
  const [stageProgress, setStageProgress] = useState(0);
  const [bootIndex, setBootIndex] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [glitch, setGlitch] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [cipherTick, setCipherTick] = useState(0);
  const [saluteCount, setSaluteCount] = useState(0);

  const appRef = useRef<HTMLElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const terminalBodyRef = useRef<HTMLDivElement>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Хронометраж с защитой от прыжков времени при сворачивании вкладки
  const elapsedMsRef = useRef<number>(0);
  const lastTickRef = useRef<number>(0);
  const isPausedRef = useRef<boolean>(false);

  // Актуальные ref-значения для обработчиков visibilitychange / focus / unlock
  const phaseRef = useRef<Phase>("welcome");
  const soundEnabledRef = useRef<boolean>(true);
  const pendingAudioResumeRef = useRef<boolean>(false);

  const animationRef = useRef<number | null>(null);
  const glitchTimeoutRef = useRef<number | null>(null);
  const prevPhaseRef = useRef<Phase>("welcome");

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const isProtocolRunning = phase !== "welcome" && phase !== "final";

  const currentStageIndex = useMemo(() => {
    const idx = STAGES.findIndex((stage) => stage.phase === phase);
    return idx >= 0 ? idx : 0;
  }, [phase]);

  const currentStage = STAGES[currentStageIndex];

  const remainingSeconds = Math.max(
    0,
    Math.ceil(TOTAL_DURATION / 1000) - elapsedSeconds
  );

  const decryptedStream = useMemo(
    () =>
      buildDecryptedString(
        currentStage.cipherTarget,
        stageProgress / 100,
        cipherTick
      ),
    [cipherTick, currentStage.cipherTarget, stageProgress]
  );

  const randomParticles = useMemo<ParticleConfig[]>(() => {
    const count = isMobile ? 18 : 40;
    return Array.from({ length: count }, (_, id) => ({
      id,
      delay: `${(id * 0.23) % 5.5}s`,
      left: `${(id * 29.7 + 7) % 100}%`,
      duration: `${4.5 + (id % 5) * 1.1}s`,
      size: `${3 + (id % 3)}px`,
    }));
  }, [isMobile]);

  const fireCelebrationConfetti = useCallback((intense = true) => {
    const colors = ["#a855f7", "#c084fc", "#a5ffd2", "#ffd166", "#ffffff", "#ff6bd6"];

    void confetti({
      particleCount: intense ? 75 : 45,
      spread: 85,
      startVelocity: 42,
      origin: { x: 0.5, y: 0.55 },
      colors,
      ticks: 240,
      scalar: 1.05,
      disableForReducedMotion: true,
    });

    if (!intense) return;

    window.setTimeout(() => {
      void confetti({
        particleCount: 45,
        angle: 60,
        spread: 62,
        origin: { x: 0.04, y: 0.72 },
        colors,
        ticks: 260,
        disableForReducedMotion: true,
      });
      void confetti({
        particleCount: 45,
        angle: 120,
        spread: 62,
        origin: { x: 0.96, y: 0.72 },
        colors,
        ticks: 260,
        disableForReducedMotion: true,
      });
    }, 240);
  }, []);

  const playSynthCue = useCallback(
    (type: "click" | "stage" | "line" | "warning" | "critical" | "final" | "salute") => {
      if (!soundEnabledRef.current) return;

      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;

        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") {
          void ctx.resume();
        }

        const now = ctx.currentTime;

        if (type === "click") {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.exponentialRampToValueAtTime(1040, now + 0.1);
          gain.gain.setValueAtTime(0.085, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.13);
        } else if (type === "line") {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(760, now);
          osc.frequency.exponentialRampToValueAtTime(920, now + 0.035);
          gain.gain.setValueAtTime(0.02, now);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.04);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.045);
        } else if (type === "stage") {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(340, now);
          osc.frequency.exponentialRampToValueAtTime(720, now + 0.18);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.21);
        } else if (type === "warning" || type === "critical") {
          const pulses = type === "critical" ? 3 : 2;
          for (let i = 0; i < pulses; i++) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const t = now + i * 0.14;
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(type === "critical" ? 190 : 260, t);
            osc.frequency.linearRampToValueAtTime(
              type === "critical" ? 130 : 215,
              t + 0.11
            );
            gain.gain.setValueAtTime(0.055, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
            osc.connect(gain).connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.13);
          }
        } else if (type === "final" || type === "salute") {
          const notes =
            type === "final"
              ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
              : [659.25, 880, 1174.66, 1567.98];
          notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const t = now + i * 0.08;
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.07, t);
            gain.gain.exponentialRampToValueAtTime(0.0008, t + 1.1);
            osc.connect(gain).connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 1.12);
          });
        }
      } catch {
        // Игнорируем ограничения Web Audio
      }
    },
    []
  );

  const stopMusic = useCallback(() => {
    pendingAudioResumeRef.current = false;
    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    audio.currentTime = 0;
  }, []);

  const ensureAudioInstance = useCallback(() => {
    if (!audioRef.current) {
      const audio = new Audio(MUSIC_URL);
      audio.loop = true;
      audio.volume = 0.65;
      audio.preload = "auto";
      audio.setAttribute("playsinline", "true");
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  // Надёжный запуск / возобновление музыки с fallback на первое касание, если браузер заблокировал фоновый play()
  const resumeMusicSafe = useCallback(
    async (resetPosition = false) => {
      if (!soundEnabledRef.current || phaseRef.current === "welcome") return;

      if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
        void audioCtxRef.current.resume().catch(() => {});
      }

      const audio = ensureAudioInstance();
      audio.loop = true;

      try {
        if (resetPosition) {
          audio.currentTime = 0;
        }
        if (audio.paused) {
          await audio.play();
        }
        pendingAudioResumeRef.current = false;
      } catch {
        // Если браузер требует жест пользователя после разворачивания вкладки
        pendingAudioResumeRef.current = true;
      }
    },
    [ensureAudioInstance]
  );

  const startProtocol = useCallback(() => {
    elapsedMsRef.current = 0;
    lastTickRef.current = performance.now();
    isPausedRef.current = false;

    setProgress(0);
    setStageProgress(0);
    setBootIndex(0);
    setElapsedSeconds(0);
    setSaluteCount(0);
    setGlitch(false);

    phaseRef.current = "boot";
    triggerHaptic([18, 30, 28]);
    playSynthCue("click");
    void resumeMusicSafe(true);
    setPhase("boot");
  }, [playSynthCue, resumeMusicSafe]);

  const restart = useCallback(() => {
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    elapsedMsRef.current = 0;
    lastTickRef.current = performance.now();
    isPausedRef.current = false;

    confetti.reset();
    stopMusic();
    triggerHaptic(15);
    playSynthCue("click");

    phaseRef.current = "welcome";
    setProgress(0);
    setStageProgress(0);
    setBootIndex(0);
    setElapsedSeconds(0);
    setGlitch(false);
    setPhase("welcome");
  }, [playSynthCue, stopMusic]);

  const handleManualSalute = useCallback(() => {
    setSaluteCount((c) => c + 1);
    triggerHaptic([20, 30, 45]);
    playSynthCue("salute");
    fireCelebrationConfetti(true);

    if (!isMobile) {
      gsap.fromTo(
        ".final-symbol",
        { scale: 1.18, rotation: -8 },
        { scale: 1, rotation: 0, duration: 0.65, ease: "elastic.out(1, 0.45)" }
      );
    }
  }, [fireCelebrationConfetti, isMobile, playSynthCue]);

  const toggleSound = useCallback(() => {
    triggerHaptic(10);
    const next = !soundEnabledRef.current;
    soundEnabledRef.current = next;
    setSoundEnabled(next);

    if (!next) {
      pendingAudioResumeRef.current = false;
      audioRef.current?.pause();
    } else if (phaseRef.current !== "welcome") {
      void resumeMusicSafe(false);
    }
  }, [resumeMusicSafe]);

  // 3D-наклон + голографический блик карточки через GSAP quickTo (на десктопе)
  const handleCardPointerMove = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      const el = e.currentTarget;
      const rect = el.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      const relY = (e.clientY - rect.top) / rect.height;

      el.style.setProperty("--mx", `${(relX * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(relY * 100).toFixed(1)}%`);

      if (!isMobile) {
        const rotY = (relX - 0.5) * 7;
        const rotX = (0.5 - relY) * 7;
        gsap.to(el, {
          rotateX: rotX,
          rotateY: rotY,
          transformPerspective: 900,
          duration: 0.4,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
    },
    [isMobile]
  );

  const handleCardPointerLeave = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (isMobile) return;
      gsap.to(e.currentTarget, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.6,
        ease: "power3.out",
        overwrite: "auto",
      });
    },
    [isMobile]
  );

  // Параллакс квантовой сферы за курсором через GSAP quickTo
  useEffect(() => {
    if (isMobile || phase !== "welcome" || !orbRef.current) return;

    const orb = orbRef.current;
    const xTo = gsap.quickTo(orb, "x", { duration: 0.6, ease: "power3.out" });
    const yTo = gsap.quickTo(orb, "y", { duration: 0.6, ease: "power3.out" });

    const onMove = (e: globalThis.MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 26;
      const ny = (e.clientY / window.innerHeight - 0.5) * 26;
      xTo(nx);
      yTo(ny);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      gsap.set(orb, { x: 0, y: 0 });
    };
  }, [isMobile, phase]);

  // Синхронизация паузы времени и музыки при сворачивании / разворачивании вкладки или окна
  useEffect(() => {
    const pauseEverything = () => {
      isPausedRef.current = true;
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
      }
    };

    const resumeEverything = () => {
      isPausedRef.current = false;
      lastTickRef.current = performance.now();

      if (soundEnabledRef.current && phaseRef.current !== "welcome") {
        void resumeMusicSafe(false);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        pauseEverything();
      } else {
        resumeEverything();
      }
    };

    const handlePageHide = () => {
      pauseEverything();
    };

    const handlePageShow = () => {
      if (!document.hidden) {
        resumeEverything();
      }
    };

    const handleWindowFocus = () => {
      if (!document.hidden) {
        resumeEverything();
      }
    };

    // Если браузер заблокировал фоновый play(), первый тап/клик сразу включит музыку обратно
    const handleUserUnlock = () => {
      if (
        !document.hidden &&
        soundEnabledRef.current &&
        phaseRef.current !== "welcome" &&
        (pendingAudioResumeRef.current || audioRef.current?.paused)
      ) {
        void resumeMusicSafe(false);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("focus", handleWindowFocus);
    window.addEventListener("pointerdown", handleUserUnlock, { passive: true });
    window.addEventListener("touchstart", handleUserUnlock, { passive: true });
    window.addEventListener("keydown", handleUserUnlock);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("focus", handleWindowFocus);
      window.removeEventListener("pointerdown", handleUserUnlock);
      window.removeEventListener("touchstart", handleUserUnlock);
      window.removeEventListener("keydown", handleUserUnlock);
    };
  }, [resumeMusicSafe]);

  // Главный цикл прогресса без скачков времени после сворачивания
  useEffect(() => {
    if (!isProtocolRunning) return;

    let active = true;
    let lastProgress = -1;
    let lastStageProgress = -1;
    let lastSecond = -1;
    let lastCipherStep = -1;
    let lastMessageIndex = -1;
    let lastPhase: Phase = phase;

    lastTickRef.current = performance.now();

    const update = (now: number) => {
      if (!active) return;

      if (document.hidden || isPausedRef.current) {
        lastTickRef.current = now;
        animationRef.current = requestAnimationFrame(update);
        return;
      }

      // Ограничиваем шаг кадра до 120мс, чтобы сворачивание не вызывало прыжок
      const dt = Math.max(0, Math.min(now - lastTickRef.current, 120));
      lastTickRef.current = now;
      elapsedMsRef.current += dt;

      const time = elapsedMsRef.current;

      const nextSecond = Math.floor(time / 1000);
      if (nextSecond !== lastSecond) {
        lastSecond = nextSecond;
        setElapsedSeconds(nextSecond);
      }

      const nextCipherStep = Math.floor(time / 110);
      if (nextCipherStep !== lastCipherStep) {
        lastCipherStep = nextCipherStep;
        setCipherTick(nextCipherStep);
      }

      const nextProgress = Math.min(
        100,
        Math.floor((time / TOTAL_DURATION) * 100)
      );
      if (nextProgress !== lastProgress) {
        lastProgress = nextProgress;
        setProgress(nextProgress);
      }

      let accumulated = 0;
      let selectedStage = STAGES[STAGES.length - 1];
      let stageTime = 0;

      for (const stage of STAGES) {
        if (time < accumulated + stage.duration) {
          selectedStage = stage;
          stageTime = time - accumulated;
          break;
        }
        accumulated += stage.duration;
      }

      if (selectedStage.phase !== lastPhase) {
        lastPhase = selectedStage.phase;
        lastMessageIndex = -1;
        setPhase(selectedStage.phase);
      }

      const ratio = Math.min(
        1,
        Math.max(0, stageTime / selectedStage.duration)
      );
      const nextStagePct = Math.floor(ratio * 100);
      if (nextStagePct !== lastStageProgress) {
        lastStageProgress = nextStagePct;
        setStageProgress(nextStagePct);
      }

      const messageIndex = Math.min(
        selectedStage.messages.length - 1,
        Math.floor(ratio * selectedStage.messages.length)
      );

      if (messageIndex !== lastMessageIndex) {
        lastMessageIndex = messageIndex;
        setBootIndex(messageIndex);
      }

      if (time >= TOTAL_DURATION) {
        setProgress(100);
        setStageProgress(100);
        setPhase("final");
        return;
      }

      animationRef.current = requestAnimationFrame(update);
    };

    animationRef.current = requestAnimationFrame(update);

    return () => {
      active = false;
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [isProtocolRunning]);

  // GSAP-анимация новых строк терминала + автопрокрутка
  useEffect(() => {
    if (!isProtocolRunning || !terminalBodyRef.current) return;

    terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight;
    if (bootIndex > 0) {
      playSynthCue("line");
    }

    const lines = terminalBodyRef.current.querySelectorAll(".terminal-line");
    const latestLine = lines[lines.length - 1];
    if (latestLine) {
      gsap.fromTo(
        latestLine,
        { opacity: 0, x: -14 },
        { opacity: 1, x: 0, duration: 0.32, ease: "power2.out" }
      );
    }
  }, [bootIndex, isProtocolRunning, phase, playSynthCue]);

  // Главная GSAP-хореография переходов между фазами + запуск салюта в финале
  useEffect(() => {
    if (prevPhaseRef.current !== phase) {
      prevPhaseRef.current = phase;

      if (phase === "warning") {
        triggerHaptic([40, 60, 40]);
        playSynthCue("warning");
      } else if (phase === "critical") {
        triggerHaptic([70, 50, 70, 50, 90]);
        playSynthCue("critical");
      } else if (phase === "final") {
        triggerHaptic([35, 45, 70, 45, 110]);
        playSynthCue("final");
        fireCelebrationConfetti(true);
      } else if (phase !== "welcome" && phase !== "boot") {
        triggerHaptic(12);
        playSynthCue("stage");
      }
    }

    if (!mainRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      if (phase === "welcome") {
        tl.fromTo(
          ".system-label",
          { opacity: 0, y: -12 },
          { opacity: 1, y: 0, duration: 0.55 }
        )
          .fromTo(
            ".orb-container",
            { opacity: 0, scale: 0.78, rotation: -18 },
            {
              opacity: 1,
              scale: 1,
              rotation: 0,
              duration: 0.85,
              ease: "back.out(1.5)",
            },
            "-=0.3"
          )
          .fromTo(
            ".hero-eyebrow, .hero-title h1, .hero-description",
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.65, stagger: 0.1 },
            "-=0.5"
          )
          .fromTo(
            ".launch-panel",
            { opacity: 0, y: 24, scale: 0.96 },
            { opacity: 1, y: 0, scale: 1, duration: 0.7 },
            "-=0.4"
          )
          .fromTo(
            ".launch-meta > div, .launch-button, .launch-hint",
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.45, stagger: 0.06 },
            "-=0.4"
          );
      } else if (phase === "final") {
        tl.fromTo(
          ".final-shockwave",
          { opacity: 0.95, scale: 0.2 },
          { opacity: 0, scale: 2.8, duration: 1.35, ease: "power2.out" }
        )
          .fromTo(
            ".final-badge",
            { opacity: 0, y: -16, scale: 0.9 },
            { opacity: 1, y: 0, scale: 1, duration: 0.55 },
            0.05
          )
          .fromTo(
            ".final-symbol",
            { opacity: 0, scale: 0.45, rotation: -30 },
            {
              opacity: 1,
              scale: 1,
              rotation: 0,
              duration: 0.95,
              ease: "elastic.out(1, 0.5)",
            },
            0.15
          )
          .fromTo(
            ".final-overline, .final-heading h1",
            { opacity: 0, y: 24, scale: 0.95 },
            { opacity: 1, y: 0, scale: 1, duration: 0.75, stagger: 0.1 },
            0.3
          )
          .fromTo(
            ".final-message",
            { opacity: 0, y: 24, scale: 0.97 },
            { opacity: 1, y: 0, scale: 1, duration: 0.8 },
            0.5
          )
          .fromTo(
            ".final-message p, .final-message strong",
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.55, stagger: 0.14 },
            0.68
          )
          .fromTo(
            ".final-signature, .final-actions",
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.55, stagger: 0.1 },
            1.0
          );
      } else {
        tl.fromTo(
          ".boot-icon",
          { opacity: 0, scale: 0.65, rotation: -12 },
          {
            opacity: 1,
            scale: 1,
            rotation: 0,
            duration: 0.55,
            ease: "back.out(1.7)",
          }
        )
          .fromTo(
            ".boot-label, .boot-screen h2",
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.45, stagger: 0.07 },
            "-=0.35"
          )
          .fromTo(
            ".terminal-window, .progress-section, .boot-footer",
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.5, stagger: 0.07 },
            "-=0.3"
          );

        if (phase === "warning" || phase === "critical") {
          gsap.fromTo(
            ".terminal-window",
            { x: phase === "critical" ? -6 : -3 },
            {
              x: phase === "critical" ? 6 : 3,
              duration: 0.06,
              repeat: phase === "critical" ? 10 : 5,
              yoyo: true,
              clearProps: "x",
            }
          );
        }
      }
    }, mainRef);

    return () => ctx.revert();
  }, [fireCelebrationConfetti, phase, playSynthCue]);

  // Периодический микро-глитч
  useEffect(() => {
    const interval = window.setInterval(() => {
      setGlitch(true);
      glitchTimeoutRef.current = window.setTimeout(() => {
        setGlitch(false);
      }, 210);
    }, 4300);

    return () => {
      window.clearInterval(interval);
      if (glitchTimeoutRef.current !== null) {
        window.clearTimeout(glitchTimeoutRef.current);
      }
    };
  }, []);

  // Горячие клавиши: Enter — старт, Пробел — салют в финале, M — звук, R — повтор
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      const key = event.key.toLowerCase();

      if (key === "m") {
        toggleSound();
      } else if (key === "enter" && phase === "welcome") {
        startProtocol();
      } else if (key === " " && phase === "final") {
        event.preventDefault();
        handleManualSalute();
      } else if (key === "r" && phase === "final") {
        restart();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleManualSalute, phase, restart, startProtocol, toggleSound]);

  // Очистка при размонтировании
  useEffect(() => {
    return () => {
      confetti.reset();
      stopMusic();
      audioRef.current = null;
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [stopMusic]);

  const statusLabel =
    phase === "critical"
      ? isMobile
        ? "ПЕРЕГРУЗКА"
        : "КРИТИЧЕСКАЯ ПЕРЕГРУЗКА"
      : phase === "warning"
        ? isMobile
          ? "ВСПЛЕСК"
          : "ВСПЛЕСК ЭНЕРГИИ"
        : phase === "final"
          ? isMobile
            ? "ОТКРЫТО"
            : "ПОСЛАНИЕ ОТКРЫТО"
          : isProtocolRunning
            ? isMobile
              ? `АКТИВЕН ${progress}%`
              : `ПРОТОКОЛ АКТИВЕН // ${progress}%`
            : isMobile
              ? "В СЕТИ"
              : "СИСТЕМА В СЕТИ";

  return (
    <main
      ref={appRef}
      className={`app phase-${phase} ${isMobile ? "is-mobile" : ""} ${glitch ? "screen-glitch" : ""}`}
    >
      <MatrixBackground />

      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="ambient ambient-three" />

      <div className="noise" />
      <div className="scanlines" />
      <div className="screen-vignette" />

      <header className="topbar">
        <div className="brand">
          <motion.div
            className="brand-icon"
            whileHover={{ rotate: -6, scale: 1.08 }}
            transition={{ type: "spring", stiffness: 360, damping: 18 }}
          >
            <Zap size={18} />
          </motion.div>

          <span>
            pyrokinesis-<span>dr-bestREPER</span>
          </span>

          <span className="brand-version">/ СИСТЕМА 3.0</span>
        </div>

        <motion.div
          layout
          className="top-status"
          role="status"
          aria-live="polite"
        >
          <span className="live-dot" />
          <span>{statusLabel}</span>
        </motion.div>

        <motion.button
          whileTap={{ scale: 0.94 }}
          className={`sound-toggle ${soundEnabled ? "active" : ""}`}
          onClick={toggleSound}
          type="button"
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? "Выключить звук" : "Включить звук"}
        >
          {soundEnabled ? (
            <span className="eq-bars" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          ) : (
            <AudioLines size={16} />
          )}
          <span>{soundEnabled ? "ЗВУК ВКЛ" : "ЗВУК ВЫКЛ"}</span>
        </motion.button>
      </header>

      <div className="corner corner-tl" aria-hidden="true" />
      <div className="corner corner-tr" aria-hidden="true" />
      <div className="corner corner-bl" aria-hidden="true" />
      <div className="corner corner-br" aria-hidden="true" />

      <section className="main-content" ref={mainRef}>
        {phase === "welcome" && (
          <div className="welcome-screen">
            <div className="system-label">
              <span className="label-line" />
              {RECIPIENT_TAG}
              <span className="label-line" />
            </div>

            <div className="orb-container" ref={orbRef} aria-hidden="true">
              <div className="orb-ring ring-one" />
              <div className="orb-ring ring-two" />
              <div className="orb-ring ring-three" />

              <div className="orb-core">
                <Fingerprint size={isMobile ? 40 : 52} strokeWidth={1.15} />
              </div>

              <div className="orb-spark spark-one" />
              <div className="orb-spark spark-two" />
              <div className="orb-spark spark-three" />
            </div>

            <div className="hero-title">
              <div className="hero-eyebrow">
                <Crown size={12} className="purple-text" />
                <span className="purple-text">ПРИОРИТЕТ №1</span>
                <span className="divider-dot">/</span>
                ЗАКРЫТЫЙ КАНАЛ
              </div>

              <h1
                className={glitch ? "glitch-text" : ""}
                data-text="НЕЧТО ОСОБЕННОЕ"
              >
                НЕЧТО
                <span>ОСОБЕННОЕ.</span>
              </h1>

              <p className="hero-description">
                Этот протокол собран специально для тебя.
                <br />
                Один запуск и система откроет послание, которое по-настоящему
                важно.
              </p>
            </div>

            <div
              className="launch-panel holo-card"
              onMouseMove={handleCardPointerMove}
              onMouseLeave={handleCardPointerLeave}
            >
              <div className="launch-meta">
                <div>
                  <span className="meta-label">ПРОТОКОЛ</span>
                  <strong>pyrokinesis 2026</strong>
                </div>

                <div>
                  <span className="meta-label">УРОВЕНЬ</span>
                  <strong className="purple-text">VIPАРЬ // ОСОБЫЙ</strong>
                </div>

                <div>
                  <span className="meta-label">СТАТУС</span>
                  <strong className="green-text">ГОТОВ</strong>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.97 }}
                className="launch-button"
                onClick={startProtocol}
                type="button"
              >
                <span className="button-icon">
                  <Terminal size={19} />
                </span>

                <span>ЗАПУСТИТЬ ПРОТОКОЛ</span>

                <ArrowRight size={18} className="button-arrow" />
              </motion.button>

              <div className="launch-hint">
                <Lock size={11} />
                ШИФРОВАНИЕ 4096-BIT • ДОСТУП ТОЛЬКО ДЛЯ ТЕБЯ
              </div>
            </div>
          </div>
        )}

        {isProtocolRunning && (
          <div className={`boot-screen stage-${phase}`}>
            <div className="boot-icon">{STAGE_ICONS[phase]}</div>

            <div className="boot-label">
              pyrokinesis-dr-bestREPER // {currentStage.badge}
            </div>

            <h2>
              {currentStage.title}
              <span>{currentStage.subtitle.toUpperCase()}</span>
            </h2>

            <div
              className="terminal-window holo-card"
              onMouseMove={handleCardPointerMove}
              onMouseLeave={handleCardPointerLeave}
            >
              <div className="terminal-header">
                <div className="terminal-dots">
                  <i />
                  <i />
                  <i />
                </div>

                <span>root@dr-bestREPER:~/{phase}</span>

                <span className="telemetry-bpm">
                  <Heart size={11} /> {currentStage.bpm} BPM
                </span>
              </div>

              <div className="cipher-strip" aria-hidden="true">
                <span className="cipher-tag">ПОТОК</span>
                <code className="cipher-stream">{decryptedStream}</code>
                <span className="cipher-pct">{stageProgress}%</span>
              </div>

              <div
                className="terminal-content"
                ref={terminalBodyRef}
                aria-live="polite"
              >
                {currentStage.messages
                  .slice(0, bootIndex + 1)
                  .map((message, i) => (
                    <div className="terminal-line" key={`${phase}-${i}`}>
                      <span className="terminal-prompt">&gt;</span>
                      <span className="terminal-text">{message}</span>

                      <span className="terminal-check">
                        {i < bootIndex ? <Check size={13} /> : "▌"}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="progress-section">
              <div className="progress-info">
                <span>
                  {isMobile
                    ? `ЭТАП ${stageProgress}%`
                    : `${currentStage.code} // ЭТАП ${stageProgress}%`}
                </span>
                <strong>{progress}%</strong>
              </div>

              <div
                className="progress-track"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
              >
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="boot-footer">
              <span>
                <Radio size={13} />
                ВРЕМЯ {formatDuration(elapsedSeconds * 1000)}
              </span>

              {!isMobile && (
                <span>ОСТАЛОСЬ {formatDuration(remainingSeconds * 1000)}</span>
              )}

              <span>
                <ShieldCheck size={13} />
                ЦЕЛОСТНОСТЬ ПОДТВЕРЖДЕНА
              </span>
            </div>

            <div className="stage-indicator" aria-hidden="true">
              {STAGES.map((stage, index) => (
                <span
                  key={stage.phase}
                  className={currentStageIndex >= index ? "completed" : ""}
                >
                  {currentStageIndex === index && (
                    <motion.i
                      layoutId="activeStageGlow"
                      className="stage-active-glow"
                      transition={{ type: "spring", stiffness: 380, damping: 28 }}
                    />
                  )}
                </span>
              ))}
            </div>

            <div className="stage-counter">
              {String(currentStageIndex + 1).padStart(2, "0")}
              {" / "}
              {String(STAGES.length).padStart(2, "0")}
            </div>
          </div>
        )}

        {phase === "final" && (
          <div className="final-screen">
            <div className="final-shockwave" aria-hidden="true" />

            <div className="final-particles" aria-hidden="true">
              {randomParticles.map((particle) => (
                <span
                  key={particle.id}
                  style={
                    {
                      "--delay": particle.delay,
                      "--left": particle.left,
                      "--duration": particle.duration,
                      "--size": particle.size,
                    } as CSSProperties
                  }
                />
              ))}
            </div>

            <motion.div
              whileHover={{ scale: 1.04 }}
              className="final-badge"
            >
              <Sparkles size={14} />
              ПОСЛАНИЕ ДЛЯ ОСОБЕННОГО ЧЕЛОВЕКА
            </motion.div>

            <motion.div
              whileTap={{ scale: 0.9 }}
              onClick={handleManualSalute}
              className="final-symbol"
              title="Нажми, чтобы запустить салют!"
              role="button"
              tabIndex={0}
              aria-label="Запустить праздничный салют"
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleManualSalute();
                }
              }}
            >
              <div className="final-symbol-ring" />

              <div className="final-symbol-inner">
                <Sparkles size={isMobile ? 32 : 40} />
              </div>
            </motion.div>

            <div className="final-heading">
              <div className="final-overline">СЕГОДНЯ ТВОЙ ОСОБЕННЫЙ ДЕНЬ</div>

              <h1>
                С ДНЁМ
                <span>РОЖДЕНИЯ!</span>
              </h1>
            </div>

            <div
              className="final-message holo-card"
              onMouseMove={handleCardPointerMove}
              onMouseLeave={handleCardPointerLeave}
            >
              <div className="message-line" />

              <p>
                Есть люди, рядом с которыми мир становится светлее, спокойнее и
                по настоящему радостнее, ты именно такой человек.
              </p>

              <p>
                Пусть этот год принесёт тебе большие радости, пусть сбываются мечты,
                верных людей рядом и сотни поводов искренне улыбаться каждый день.
              </p>

              <strong>Спасибо, что ты есть. Ты невероятный человек!</strong>

              <div className="message-line" />
            </div>

            <div className="final-signature">
              <span>ОТПРАВЛЕНО ОТ ВСЕГО СЕРДЦА</span>
              <strong>
                {SENDER_SIGNATURE} <span>///</span>
              </strong>
            </div>

            <div className="final-actions">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                className="salute-button"
                onClick={handleManualSalute}
                type="button"
              >
                <Sparkles size={15} />
                <span>
                  ЗАПУСТИТЬ САЛЮТ
                  <AnimatePresence mode="popLayout">
                    {saluteCount > 0 && (
                      <motion.em
                        key={saluteCount}
                        initial={{ opacity: 0, y: -6, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="salute-counter"
                      >
                        ×{saluteCount + 1}
                      </motion.em>
                    )}
                  </AnimatePresence>
                </span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                className="restart-button"
                onClick={restart}
                type="button"
              >
                ПОВТОРИТЬ ПРОТОКОЛ <ArrowRight size={15} />
              </motion.button>
            </div>
          </div>
        )}
      </section>

      <footer className="footer">
        <div className="footer-left">
          <span className="footer-dot" />
          ЦИФРОВОЙ ПРОТОКОЛ pyrokinesis-dr-bestREPER
        </div>

        <div className="footer-center">
          <span>26.12.2026</span>
          <span className="footer-separator">/</span>
          <span>ПРИОРИТЕТ №1</span>
        </div>

        <div className="footer-right">
          <span>СБОРКА 16.12.26</span>
          <Activity size={13} />
        </div>
      </footer>
    </main>
  );
}

export default App;
