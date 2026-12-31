import { useEffect, useId, useRef, useState, type JSX, type PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AnimalIllustration } from '../components/Art.tsx';
import { KittenBuddy3D, type KittenMood } from '../components/KittenBuddy3D.tsx';
import {
  playBoingSound,
  playBubblePop,
  playGentlePop,
  playNote,
  playRealAnimalSfx,
  playSuccessChime,
  preloadAnimalSfx
} from '../lib/audio.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';
import type { ChildGender } from '../lib/storage.ts';

const PENTATONIC_FREQS = [261.63, 293.66, 329.63, 392.0, 440.0];
const SURPRISE_ANIMALS = ['cat', 'duck', 'frog', 'bird', 'cow', 'elephant'] as const;
const KEY_COLORS = [
  { top: '#FF8A8A', mid: '#F43F5E', lip: '#BE123C' },
  { top: '#FFE08A', mid: '#F59E0B', lip: '#B45309' },
  { top: '#86EFAC', mid: '#10B981', lip: '#047857' },
  { top: '#7DD3FC', mid: '#0EA5E9', lip: '#0369A1' },
  { top: '#C4B5FD', mid: '#6366F1', lip: '#4338CA' }
];
const SPRING_BOUNCY = { type: 'spring' as const, stiffness: 320, damping: 18 };
const SPRING_CALM = { type: 'spring' as const, stiffness: 260, damping: 22 };

/**
 * 2.5D Living Wooden & Clay Busy Board — Inspired by Pok Pok Playroom × Petit Planet.
 * Every toy has tactile 2.5D depth (extruded lips, soft shadows, perspective) AND
 * continuous idle + joyful interactive animations at 60fps GPU-only cost.
 */
export function BusyBoard({
  gender = 'boy',
  nightMode = false,
  onComplete
}: {
  gender?: ChildGender;
  nightMode?: boolean;
  onComplete: (stickerId: string) => void;
}): JSX.Element {
  const [lampOn, setLampOn] = useState(true);
  const [lampSparkTick, setLampSparkTick] = useState(0);
  const [windowNight, setWindowNight] = useState(nightMode);
  const [gearAngle, setGearAngle] = useState(0);
  const [gearTurbo, setGearTurbo] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [surpriseIdx, setSurpriseIdx] = useState(0);
  const [bellTick, setBellTick] = useState(0);
  const [beadStep, setBeadStep] = useState(2);
  const [beadBounceTick, setBeadBounceTick] = useState(0);
  const [touchedToys, setTouchedToys] = useState<string[]>([]);
  const [kittenMood, setKittenMood] = useState<KittenMood>('wave');
  const [kittenSpeech, setKittenSpeech] = useState('Meong! Yuk ketuk mainannya!');
  const rewardedRef = useRef(false);
  const gearTimerRef = useRef<number | null>(null);
  const moodTimerRef = useRef<number | null>(null);

  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `bb25d-${rawUid}`;
  const isGirl = gender === 'girl';

  useEffect(() => {
    preloadAnimalSfx([...SURPRISE_ANIMALS]);
    return () => {
      if (gearTimerRef.current !== null) window.clearTimeout(gearTimerRef.current);
      if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
    };
  }, []);

  function reactKitten(nextMood: KittenMood, text: string): void {
    setKittenMood(nextMood);
    setKittenSpeech(text);
    if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
    moodTimerRef.current = window.setTimeout(() => {
      moodTimerRef.current = null;
      setKittenMood('idle');
    }, 1500);
  }

  function recordPlay(toyId: string): void {
    setTouchedToys((prev) => {
      if (prev.includes(toyId)) return prev;
      const next = [...prev, toyId];
      if (next.length >= 5 && !rewardedRef.current) {
        rewardedRef.current = true;
        playSuccessChime();
        fireConfetti({ count: 28 });
        onComplete('sticker-sensory');
      }
      return next;
    });
  }

  function handleLampToggle(): void {
    triggerHaptic('tap');
    setLampOn((prev) => {
      const next = !prev;
      playNote(next ? 587.33 : 329.63, 0.16);
      if (next) setLampSparkTick((t) => t + 1);
      reactKitten(next ? 'happy' : 'sleep', next ? 'Asyik! Lampu bintang menyala!' : 'Ssst... waktunya tidur nyenyak!');
      return next;
    });
    recordPlay('lamp');
  }

  function handleWindowFlip(): void {
    triggerHaptic('tap');
    setWindowNight((prev) => {
      const next = !prev;
      playNote(next ? 349.23 : 523.25, 0.22);
      window.setTimeout(() => playNote(next ? 293.66 : 659.25, 0.22), 140);
      reactKitten(next ? 'curious' : 'happy', next ? 'Wah, ada bulan & bintang!' : 'Pagi cerah, matahari tersenyum!');
      return next;
    });
    recordPlay('window');
  }

  function handleGearSpin(): void {
    triggerHaptic('tap');
    setGearAngle((a) => a + 180);
    setGearTurbo(true);
    reactKitten('cheer', 'Wuuush! Roda giginya berputar!');
    playNote(PENTATONIC_FREQS[Math.floor(Math.random() * PENTATONIC_FREQS.length)], 0.12);
    window.setTimeout(() => playNote(PENTATONIC_FREQS[3], 0.1), 130);
    if (gearTimerRef.current !== null) window.clearTimeout(gearTimerRef.current);
    gearTimerRef.current = window.setTimeout(() => {
      gearTimerRef.current = null;
      setGearTurbo(false);
    }, 1100);
    recordPlay('gears');
  }

  function handleDrawerToggle(): void {
    triggerHaptic('tap');
    if (drawerOpen) {
      playGentlePop();
      setDrawerOpen(false);
      reactKitten('curious', 'Loh, sembunyi lagi! Buka yuk!');
    } else {
      const nextIdx = (surpriseIdx + 1) % SURPRISE_ANIMALS.length;
      setSurpriseIdx(nextIdx);
      setDrawerOpen(true);
      playBoingSound();
      playRealAnimalSfx(SURPRISE_ANIMALS[nextIdx]);
      reactKitten('cheer', 'Cilukbaa! Ada teman keluar!');
    }
    recordPlay('drawer');
  }

  function handleBellRing(): void {
    triggerHaptic('tap');
    setBellTick((t) => t + 1);
    playNote(659.25, 0.2);
    window.setTimeout(() => playNote(523.25, 0.28), 165);
    reactKitten('happy', 'Ding-dong! Suara bel merdu!');
    recordPlay('bell');
  }

  function handleBeadTap(step: number): void {
    triggerHaptic('tap');
    setBeadStep(step);
    setBeadBounceTick((t) => t + 1);
    playBubblePop(320 + step * 75);
    playNote(PENTATONIC_FREQS[step], 0.18);
    reactKitten('happy', 'Boing! Bola pelangi melompat!');
    recordPlay('beads');
  }

  function handleBeadPointer(e: ReactPointerEvent<HTMLDivElement>): void {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const nextStep = Math.round(ratio * 4);
    if (nextStep !== beadStep) {
      handleBeadTap(nextStep);
    }
  }

  const surpriseAnimal = SURPRISE_ANIMALS[surpriseIdx];

  return (
    <section
      className={`pp-bb25-board ${isGirl ? 'is-lavender' : ''} ${nightMode ? 'is-night' : ''}`}
      aria-label="Papan Sibuk 2.5D Montessori"
    >
      {/* Top Wooden Rail Header with Living Baby Kitten Guide */}
      <div className="pp-bb25-header">
        <KittenBuddy3D mood={kittenMood} size={64} gender={gender} speech={kittenSpeech} />
        <span className="pp-busyboard-dots" aria-label={`${touchedToys.length} dari 6 mainan dicoba`}>
          {[0, 1, 2, 3, 4, 5].map((idx) => (
            <span key={idx} className={`pp-bb-dot ${idx < touchedToys.length ? 'is-lit' : ''}`} />
          ))}
        </span>
      </div>

      <div className="pp-bb25-grid">
        {/* 1. 2.5D Lampu Bintang & Saklar Timbul */}
        <motion.button
          type="button"
          className={`pp-bb25-tile is-lamp ${lampOn ? 'is-lamp-on' : ''}`}
          whileTap={{ y: 4, scale: 0.98 }}
          transition={SPRING_BOUNCY}
          onClick={handleLampToggle}
          aria-pressed={lampOn}
          aria-label={lampOn ? 'Matikan lampu bintang' : 'Nyalakan lampu bintang'}
        >
          <div className="pp-bb25-stage">
            <AnimatePresence>
              {lampOn && lampSparkTick > 0 && (
                <motion.div
                  key={lampSparkTick}
                  className="pp-bb25-burst-ring"
                  initial={{ scale: 0.4, opacity: 0.95 }}
                  animate={{ scale: 1.85, opacity: 0 }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                  aria-hidden="true"
                />
              )}
            </AnimatePresence>

            <svg viewBox="0 0 140 120" className="pp-bb25-svg" aria-hidden="true">
              <defs>
                <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFE875" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="#FFD166" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#FFD166" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={`${uid}-star`} cx="34%" cy="26%" r="74%">
                  <stop offset="0%" stopColor={lampOn ? '#FFFCE6' : '#E2E8F0'} />
                  <stop offset="58%" stopColor={lampOn ? '#FFD166' : '#CBD5E1'} />
                  <stop offset="100%" stopColor={lampOn ? '#E68A00' : '#94A3B8'} />
                </radialGradient>
                <linearGradient id={`${uid}-swbase`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={lampOn ? '#34D399' : '#CBD5E1'} />
                  <stop offset="100%" stopColor={lampOn ? '#059669' : '#94A3B8'} />
                </linearGradient>
              </defs>

              {/* Pulsing 3D Halo & Light Rays */}
              {lampOn && (
                <g className="pp-anim-star" style={{ transformOrigin: '70px 44px' }}>
                  <circle cx="70" cy="44" r="42" fill={`url(#${uid}-glow)`} />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                    <line
                      key={a}
                      x1={70 + Math.cos((a * Math.PI) / 180) * 28}
                      y1={44 + Math.sin((a * Math.PI) / 180) * 28}
                      x2={70 + Math.cos((a * Math.PI) / 180) * 36}
                      y2={44 + Math.sin((a * Math.PI) / 180) * 36}
                      stroke="#FBBF24"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      opacity="0.85"
                    />
                  ))}
                </g>
              )}

              {/* Floating 3D Clay Star Lamp */}
              <g className={lampOn ? 'pp-anim-float-med' : ''}>
                <path
                  d="M70 16L78 33L97 35.5L83 48L86.5 66L70 57L53.5 66L57 48L43 35.5L62 33Z"
                  fill={`url(#${uid}-star)`}
                />
                {/* Cute sleeping/smiling face on star */}
                {lampOn ? (
                  <>
                    <circle cx="63" cy="42" r="2.4" fill="#5A2812" />
                    <circle cx="77" cy="42" r="2.4" fill="#5A2812" />
                    <path d="M65 48Q70 53 75 48" stroke="#5A2812" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                  </>
                ) : (
                  <>
                    <path d="M60 43Q63 46 66 43" stroke="#475569" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                    <path d="M74 43Q77 46 80 43" stroke="#475569" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                  </>
                )}
              </g>

              {/* 2.5D Extruded Toggle Switch */}
              <rect x="38" y="81" width="64" height="30" rx="15" fill="#0F1E36" opacity="0.16" />
              <rect x="38" y="77" width="64" height="30" rx="15" fill={`url(#${uid}-swbase)`} />
              <motion.g animate={{ x: lampOn ? 30 : 0 }} transition={SPRING_BOUNCY}>
                <circle cx="55" cy="94" r="12" fill="#0F1E36" opacity="0.18" />
                <circle cx="55" cy="91" r="12" fill="#FFFFFF" />
                <ellipse cx="51" cy="86" rx="4.5" ry="2.2" fill="#FFFFFF" opacity="0.9" />
              </motion.g>
            </svg>
          </div>
          <strong>{lampOn ? 'Lampu Bintang ✨' : 'Lampu Tidur 🌙'}</strong>
        </motion.button>

        {/* 2. 2.5D Jendela Petit Planet dengan Awan & Bintang Hidup */}
        <motion.button
          type="button"
          className={`pp-bb25-tile is-window ${windowNight ? 'is-win-night' : ''}`}
          whileTap={{ y: 4, scale: 0.98 }}
          transition={SPRING_BOUNCY}
          onClick={handleWindowFlip}
          aria-pressed={windowNight}
          aria-label={windowNight ? 'Ubah jendela ke siang' : 'Ubah jendela ke malam'}
        >
          <div className="pp-bb25-stage">
            <svg viewBox="0 0 140 120" className="pp-bb25-svg" aria-hidden="true">
              <defs>
                <clipPath id={`${uid}-wclip`}>
                  <path d="M26 50C26 22 45 10 70 10C95 10 114 22 114 50V102H26Z" />
                </clipPath>
                <linearGradient id={`${uid}-wsky`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={windowNight ? '#11163A' : '#7DD3FC'} />
                  <stop offset="100%" stopColor={windowNight ? '#2B3675' : '#EBF8FF'} />
                </linearGradient>
                <radialGradient id={`${uid}-wsun`} cx="34%" cy="26%" r="72%">
                  <stop offset="0%" stopColor="#FFFAD1" />
                  <stop offset="56%" stopColor="#FFD166" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </radialGradient>
              </defs>
              {/* 2.5D Outer Sill Shadow */}
              <rect x="18" y="103" width="104" height="11" rx="5.5" fill="#0F1E36" opacity="0.16" />

              <g clipPath={`url(#${uid}-wclip)`}>
                <rect x="24" y="8" width="92" height="96" fill={`url(#${uid}-wsky)`} />

                {/* Floating Sun or Glowing Moon */}
                <g className="pp-anim-float-slow">
                  <circle cx="72" cy="44" r="18" fill={`url(#${uid}-wsun)`} />
                  {windowNight ? (
                    <circle cx="79" cy="39" r="14" fill="#182052" />
                  ) : (
                    <>
                      <circle cx="67" cy="43" r="2" fill="#5A2812" />
                      <circle cx="77" cy="43" r="2" fill="#5A2812" />
                      <path d="M68 49Q72 52 76 49" stroke="#5A2812" strokeWidth="2" strokeLinecap="round" fill="none" />
                    </>
                  )}
                </g>

                {windowNight ? (
                  <>
                    <g className="pp-anim-star" style={{ transformOrigin: '44px 36px' }}>
                      <path d="M44 29L46 34L51 36L46 38L44 43L42 38L37 36L42 34Z" fill="#FFF3B0" />
                    </g>
                    <circle cx="96" cy="32" r="2.6" fill="#BAE6FD" className="pp-anim-star" />
                    <circle cx="92" cy="64" r="2" fill="#FFFFFF" />
                  </>
                ) : (
                  <g className="pp-anim-cloud">
                    <ellipse cx="48" cy="64" rx="16" ry="7.5" fill="#FFFFFF" />
                    <circle cx="41" cy="59" r="8" fill="#FFFFFF" />
                    <circle cx="53" cy="58" r="9.5" fill="#FFFFFF" />
                  </g>
                )}

                {/* Curved Petit Planet Hill inside window */}
                <ellipse cx="70" cy="112" rx="60" ry="28" fill={windowNight ? '#1D6452' : '#65DC9D'} />
                <circle cx="44" cy="96" r="4" fill="#FFD166" />
                <circle cx="96" cy="94" r="4" fill="#FF9E8A" />
              </g>

              {/* 2.5D Wooden Window Arch Frame */}
              <path
                d="M26 50C26 22 45 10 70 10C95 10 114 22 114 50V102H26Z"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <rect x="18" y="98" width="104" height="10" rx="5" fill="#F5E6D3" />
            </svg>
          </div>
          <strong>{windowNight ? 'Jendela Malam 🌙' : 'Jendela Pagi ☀️'}</strong>
        </motion.button>

        {/* 3. 2.5D Mesin Roda Gigi Berputar Hidup */}
        <motion.button
          type="button"
          className={`pp-bb25-tile is-gears ${gearTurbo ? 'is-turbo' : ''}`}
          whileTap={{ y: 4, scale: 0.98 }}
          transition={SPRING_BOUNCY}
          onClick={handleGearSpin}
          aria-label="Putar mesin roda gigi warna"
        >
          <div className="pp-bb25-stage">
            <svg viewBox="0 0 140 120" className="pp-bb25-svg" aria-hidden="true">
              <defs>
                <radialGradient id={`${uid}-g1`} cx="34%" cy="24%" r="74%">
                  <stop offset="0%" stopColor="#99E2FF" />
                  <stop offset="60%" stopColor="#0EA5E9" />
                  <stop offset="100%" stopColor="#0369A1" />
                </radialGradient>
                <radialGradient id={`${uid}-g2`} cx="34%" cy="24%" r="74%">
                  <stop offset="0%" stopColor="#FFF2A6" />
                  <stop offset="60%" stopColor="#FBBF24" />
                  <stop offset="100%" stopColor="#D97706" />
                </radialGradient>
                <radialGradient id={`${uid}-g3`} cx="34%" cy="24%" r="74%">
                  <stop offset="0%" stopColor="#A7F3D0" />
                  <stop offset="60%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#047857" />
                </radialGradient>
              </defs>

              {/* Soft 2.5D shadows behind gears */}
              <circle cx="48" cy="72" r="26" fill="#0F1E36" opacity="0.14" />
              <circle cx="94" cy="48" r="19" fill="#0F1E36" opacity="0.14" />
              <circle cx="98" cy="90" r="16" fill="#0F1E36" opacity="0.14" />

              {/* Big Blue Gear (continuous gentle idle spin + turbo tap spin!) */}
              <motion.g
                animate={{ rotate: gearAngle }}
                transition={{ type: 'spring', stiffness: 75, damping: 14 }}
                style={{ transformOrigin: '48px 66px' }}
              >
                <g className="pp-gear-idle-cw" style={{ transformOrigin: '48px 66px' }}>
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                    <rect key={a} x="42" y="34" width="12" height="14" rx="4.5" fill="#0284C7" transform={`rotate(${a} 48 66)`} />
                  ))}
                  <circle cx="48" cy="66" r="24" fill={`url(#${uid}-g1)`} />
                  <circle cx="48" cy="66" r="10" fill="#FFFFFF" />
                  <circle cx="48" cy="66" r="4.5" fill="#0369A1" />
                </g>
              </motion.g>

              {/* Gold Gear (counter-rotates in sync!) */}
              <motion.g
                animate={{ rotate: -gearAngle * 1.4 }}
                transition={{ type: 'spring', stiffness: 75, damping: 14 }}
                style={{ transformOrigin: '94px 42px' }}
              >
                <g className="pp-gear-idle-ccw" style={{ transformOrigin: '94px 42px' }}>
                  {[0, 60, 120, 180, 240, 300].map((a) => (
                    <rect key={a} x="89.5" y="18" width="9" height="11" rx="4" fill="#D97706" transform={`rotate(${a} 94 42)`} />
                  ))}
                  <circle cx="94" cy="42" r="18" fill={`url(#${uid}-g2)`} />
                  <circle cx="94" cy="42" r="7.5" fill="#FFFFFF" />
                  <circle cx="94" cy="42" r="3.5" fill="#B45309" />
                </g>
              </motion.g>

              {/* Emerald Gear */}
              <motion.g
                animate={{ rotate: gearAngle * 1.6 }}
                transition={{ type: 'spring', stiffness: 75, damping: 14 }}
                style={{ transformOrigin: '98px 84px' }}
              >
                <g className="pp-gear-idle-cw" style={{ transformOrigin: '98px 84px' }}>
                  {[0, 60, 120, 180, 240, 300].map((a) => (
                    <rect key={a} x="94" y="64" width="8" height="10" rx="3.5" fill="#059669" transform={`rotate(${a} 98 84)`} />
                  ))}
                  <circle cx="98" cy="84" r="15" fill={`url(#${uid}-g3)`} />
                  <circle cx="98" cy="84" r="6" fill="#FFFFFF" />
                  <circle cx="98" cy="84" r="2.8" fill="#047857" />
                </g>
              </motion.g>
            </svg>
          </div>
          <strong>{gearTurbo ? 'Wuuush! Putar!' : 'Roda Gigi ⚙️'}</strong>
        </motion.button>

        {/* 4. 2.5D Laci Kejutan Hewan Bersuara Asli */}
        <motion.button
          type="button"
          className="pp-bb25-tile is-drawer"
          whileTap={{ y: 4, scale: 0.98 }}
          transition={SPRING_BOUNCY}
          onClick={handleDrawerToggle}
          aria-expanded={drawerOpen}
          aria-label={drawerOpen ? 'Tutup laci kejutan' : 'Buka laci kejutan'}
        >
          <div className="pp-bb25-drawer-stage">
            {/* Recessed 2.5D Drawer Cavity */}
            <div className="pp-bb25-drawer-box" aria-hidden="true" />
            <AnimatePresence mode="wait">
              {drawerOpen && (
                <motion.div
                  key={surpriseAnimal}
                  className="pp-bb25-surprise-pop"
                  initial={{ y: 26, scale: 0.4, opacity: 0 }}
                  animate={{ y: -14, scale: 1.05, opacity: 1 }}
                  exit={{ y: 20, scale: 0.4, opacity: 0 }}
                  transition={SPRING_BOUNCY}
                >
                  <div className="pp-anim-float-med">
                    <AnimalIllustration id={surpriseAnimal} size={68} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <motion.div
              className="pp-bb25-drawer-front"
              animate={{ y: drawerOpen ? 10 : 0, scale: drawerOpen ? 1.04 : 1 }}
              transition={SPRING_BOUNCY}
            >
              <span className="pp-bb25-drawer-knob" />
            </motion.div>
          </div>
          <strong>{drawerOpen ? 'Cilukbaa! 🎉' : 'Laci Kejutan 🎁'}</strong>
        </motion.button>

        {/* 5. 2.5D Bel Musik Bergetar + Gelombang Nada */}
        <motion.button
          type="button"
          className="pp-bb25-tile is-bell"
          whileTap={{ y: 4, scale: 0.96 }}
          transition={SPRING_BOUNCY}
          onClick={handleBellRing}
          aria-label="Bunyikan bel musik"
        >
          <div className="pp-bb25-stage">
            <AnimatePresence>
              {bellTick > 0 && (
                <motion.div
                  key={`notes-${bellTick}`}
                  className="pp-bb25-notes-burst"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.85 }}
                  aria-hidden="true"
                >
                  <motion.span initial={{ y: 6, x: -10, scale: 0.6 }} animate={{ y: -28, x: -24, scale: 1.2 }}>🎵</motion.span>
                  <motion.span initial={{ y: 4, x: 10, scale: 0.6 }} animate={{ y: -32, x: 24, scale: 1.15 }}>✨</motion.span>
                </motion.div>
              )}
            </AnimatePresence>
            <motion.svg
              key={bellTick}
              viewBox="0 0 140 112"
              className="pp-bb25-svg"
              animate={bellTick > 0 ? { rotate: [0, -7, 7, -4, 0], scaleY: [1, 0.9, 1.06, 1] } : {}}
              transition={{ duration: 0.45 }}
              aria-hidden="true"
            >
              <defs>
                <radialGradient id={`${uid}-bell`} cx="34%" cy="24%" r="74%">
                  <stop offset="0%" stopColor="#FFF7C2" />
                  <stop offset="56%" stopColor="#FBBF24" />
                  <stop offset="100%" stopColor="#C26A06" />
                </radialGradient>
              </defs>
              <ellipse cx="70" cy="96" rx="44" ry="9" fill="#0F1E36" opacity="0.16" />
              {/* 2.5D Extruded Base */}
              <rect x="26" y="76" width="88" height="18" rx="9" fill="#1E293B" />
              <rect x="26" y="72" width="88" height="14" rx="7" fill="#475569" />
              {/* 3D Gold Dome */}
              <path d="M32 76C32 42 48 24 70 24C92 24 108 42 108 76Z" fill={`url(#${uid}-bell)`} />
              <ellipse cx="55" cy="46" rx="10" ry="5" fill="#FFFFFF" opacity="0.68" transform="rotate(-32 55 46)" />
              {/* Chunky Push Knob */}
              <rect x="61" y="14" width="18" height="12" rx="6" fill="#0284C7" />
              <rect x="64" y="15" width="8" height="3.5" rx="1.7" fill="#FFFFFF" opacity="0.6" />
            </motion.svg>
          </div>
          <strong>Bel Ding-Dong 🔔</strong>
        </motion.button>

        {/* 6. 2.5D Xilofon Bola Menggelinding Pelangi */}
        <div className="pp-bb25-tile is-beads" role="group" aria-label="Bola pelangi xylophone">
          <div
            className="pp-bb25-xylo-stage"
            onPointerDown={handleBeadPointer}
            onPointerMove={(e) => {
              if (e.buttons === 1) handleBeadPointer(e);
            }}
          >
            {/* Rolling Smiling 3D Clay Ball Gliding Across Keys! */}
            <motion.div
              className="pp-bb25-roller"
              animate={{
                left: `${10 + beadStep * 20}%`,
                rotate: beadStep * 90,
                y: beadBounceTick > 0 ? [0, -14, 0] : 0
              }}
              transition={SPRING_BOUNCY}
              aria-hidden="true"
            >
              <span className="pp-bb25-roller-eye" />
              <span className="pp-bb25-roller-eye" />
            </motion.div>

            {/* 5 Chunky 2.5D Raised Xylophone Keys */}
            <div className="pp-bb25-keys-row">
              {KEY_COLORS.map((c, i) => {
                const active = beadStep === i;
                return (
                  <motion.button
                    key={c.mid}
                    type="button"
                    className={`pp-bb25-key ${active ? 'is-active' : ''}`}
                    style={{
                      background: `linear-gradient(180deg, ${c.top} 0%, ${c.mid} 100%)`,
                      boxShadow: active ? `0 2px 0 ${c.lip}` : `0 6px 0 ${c.lip}`
                    }}
                    animate={{ y: active ? 4 : 0 }}
                    transition={SPRING_CALM}
                    onClick={() => handleBeadTap(i)}
                    aria-label={`Ketuk nada ${i + 1}`}
                  />
                );
              })}
            </div>
          </div>
          <strong>Bola Nada Pelangi 🌈</strong>
        </div>
      </div>
    </section>
  );
}
