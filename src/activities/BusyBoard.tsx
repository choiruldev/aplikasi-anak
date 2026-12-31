import { useId, useRef, useState, type JSX, type PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AnimalIllustration } from '../components/Art.tsx';
import {
  playBoingSound,
  playBubblePop,
  playGentlePop,
  playGiggleFlutter,
  playNote,
  playSuccessChime
} from '../lib/audio.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';
import type { ChildGender } from '../lib/storage.ts';

const PENTATONIC_FREQS = [261.63, 293.66, 329.63, 392.0, 440.0];
const SURPRISE_ANIMALS = ['cat', 'duck', 'frog', 'bird'] as const;
const SPRING_CALM = { type: 'spring' as const, stiffness: 260, damping: 22 };

/**
 * Digital Busy Board 3D — Inspired by Pok Pok Playroom (2026 Calm Montessori Trend).
 * Open-ended, zero-score, zero-fail tactile 3D clay toy board for toddlers 6m–3y.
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
  const [windowNight, setWindowNight] = useState(nightMode);
  const [gearTurns, setGearTurns] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [surpriseIdx, setSurpriseIdx] = useState(0);
  const [bellTick, setBellTick] = useState(0);
  const [beadStep, setBeadStep] = useState(2);
  const [touchedToys, setTouchedToys] = useState<string[]>([]);
  const rewardedRef = useRef(false);

  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `bb3d-${rawUid}`;
  const isGirl = gender === 'girl';

  function recordPlay(toyId: string): void {
    setTouchedToys((prev) => {
      if (prev.includes(toyId)) return prev;
      const next = [...prev, toyId];
      if (next.length >= 5 && !rewardedRef.current) {
        rewardedRef.current = true;
        playSuccessChime();
        fireConfetti({ count: 24 });
        onComplete('sticker-sensory');
      }
      return next;
    });
  }

  function handleLampToggle(): void {
    triggerHaptic('tap');
    setLampOn((prev) => {
      const next = !prev;
      playNote(next ? 523.25 : 349.23, 0.14);
      return next;
    });
    recordPlay('lamp');
  }

  function handleWindowFlip(): void {
    triggerHaptic('tap');
    setWindowNight((prev) => {
      const next = !prev;
      playNote(next ? 329.63 : 587.33, 0.22);
      return next;
    });
    recordPlay('window');
  }

  function handleGearSpin(): void {
    triggerHaptic('tap');
    const next = gearTurns + 1;
    setGearTurns(next);
    playNote(PENTATONIC_FREQS[next % PENTATONIC_FREQS.length], 0.12);
    recordPlay('gears');
  }

  function handleDrawerToggle(): void {
    triggerHaptic('tap');
    if (drawerOpen) {
      playGentlePop();
      setDrawerOpen(false);
    } else {
      playGiggleFlutter();
      setSurpriseIdx((i) => (i + 1) % SURPRISE_ANIMALS.length);
      setDrawerOpen(true);
    }
    recordPlay('drawer');
  }

  function handleBellRing(): void {
    triggerHaptic('tap');
    setBellTick((t) => t + 1);
    playNote(587.33, 0.22);
    window.setTimeout(() => playNote(440.0, 0.28), 170);
    recordPlay('bell');
  }

  function handleBeadPointer(e: ReactPointerEvent<HTMLDivElement>): void {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const nextStep = Math.round(ratio * 4);
    if (nextStep !== beadStep) {
      triggerHaptic('tap');
      setBeadStep(nextStep);
      playNote(PENTATONIC_FREQS[nextStep], 0.16);
      recordPlay('beads');
    }
  }

  function handleBeadTap(step: number): void {
    triggerHaptic('tap');
    setBeadStep(step);
    playBubblePop(320 + step * 70);
    playNote(PENTATONIC_FREQS[step], 0.16);
    recordPlay('beads');
  }

  const surpriseAnimal = SURPRISE_ANIMALS[surpriseIdx];

  return (
    <section
      className={`pp-busyboard-shell ${isGirl ? 'is-lavender' : ''} ${nightMode ? 'is-night' : ''}`}
      aria-label="Papan Sibuk 3D Montessori"
    >
      <div className="pp-busyboard-head">
        <span className="pp-busyboard-kicker">✨ Main Bebas · Tanpa Timer &amp; Tanpa Kalah</span>
        <span className="pp-busyboard-dots" aria-label={`${touchedToys.length} dari 6 mainan dicoba`}>
          {[0, 1, 2, 3, 4, 5].map((idx) => (
            <span
              key={idx}
              className={`pp-bb-dot ${idx < touchedToys.length ? 'is-lit' : ''}`}
            />
          ))}
        </span>
      </div>

      <div className="pp-busyboard-grid">
        {/* 1. Saklar Lampu Bintang 3D */}
        <motion.button
          type="button"
          className={`pp-bb-tile is-lamp ${lampOn ? 'is-lamp-on' : ''}`}
          whileTap={{ scale: 0.96 }}
          transition={SPRING_CALM}
          onClick={handleLampToggle}
          aria-pressed={lampOn}
          aria-label={lampOn ? 'Matikan lampu bintang' : 'Nyalakan lampu bintang'}
        >
          <svg viewBox="0 0 120 110" className="pp-bb-svg" aria-hidden="true">
            <defs>
              <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFE98A" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#FFE98A" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`${uid}-star`} cx="35%" cy="28%" r="72%">
                <stop offset="0%" stopColor={lampOn ? '#FFFCE0' : '#E2E8F0'} />
                <stop offset="60%" stopColor={lampOn ? '#FFD166' : '#CBD5E1'} />
                <stop offset="100%" stopColor={lampOn ? '#F59E0B' : '#94A3B8'} />
              </radialGradient>
            </defs>
            {lampOn && <circle cx="60" cy="40" r="38" fill={`url(#${uid}-glow)`} />}
            <path
              d="M60 12L67 28L84 30L71 41L74 58L60 49L46 58L49 41L36 30L53 28Z"
              fill={`url(#${uid}-star)`}
            />
            {/* Tactile 3D Toggle Pill */}
            <rect x="34" y="72" width="52" height="26" rx="13" fill={lampOn ? '#10B981' : '#CBD5E1'} />
            <motion.circle
              cx={lampOn ? 73 : 47}
              cy="85"
              r="10"
              fill="#FFFFFF"
              animate={{ cx: lampOn ? 73 : 47 }}
              transition={SPRING_CALM}
            />
          </svg>
          <strong>{lampOn ? 'Lampu Nyala' : 'Lampu Mati'}</strong>
        </motion.button>

        {/* 2. Jendela Siang & Malam 3D */}
        <motion.button
          type="button"
          className={`pp-bb-tile is-window ${windowNight ? 'is-win-night' : ''}`}
          whileTap={{ scale: 0.96 }}
          transition={SPRING_CALM}
          onClick={handleWindowFlip}
          aria-pressed={windowNight}
          aria-label={windowNight ? 'Ubah jendela ke siang' : 'Ubah jendela ke malam'}
        >
          <svg viewBox="0 0 120 110" className="pp-bb-svg" aria-hidden="true">
            <defs>
              <clipPath id={`${uid}-wclip`}>
                <path d="M22 46C22 22 39 10 60 10C81 10 98 22 98 46V94H22Z" />
              </clipPath>
              <linearGradient id={`${uid}-wsky`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={windowNight ? '#13183A' : '#8AD4FF'} />
                <stop offset="100%" stopColor={windowNight ? '#2C3772' : '#EBF8FF'} />
              </linearGradient>
              <radialGradient id={`${uid}-wsun`} cx="35%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#FFF8C9" />
                <stop offset="60%" stopColor="#FFD166" />
                <stop offset="100%" stopColor="#F59E0B" />
              </radialGradient>
            </defs>
            <g clipPath={`url(#${uid}-wclip)`}>
              <rect x="20" y="8" width="80" height="88" fill={`url(#${uid}-wsky)`} />
              <circle cx="60" cy="44" r="16" fill={`url(#${uid}-wsun)`} />
              {windowNight ? (
                <>
                  <circle cx="66" cy="39" r="13" fill="#18204B" />
                  <circle cx="38" cy="32" r="2.2" fill="#FFF3B0" />
                  <circle cx="84" cy="28" r="2.4" fill="#BAE6FD" />
                  <circle cx="80" cy="56" r="1.8" fill="#FFFFFF" />
                </>
              ) : (
                <g opacity="0.92">
                  <ellipse cx="44" cy="60" rx="14" ry="6.5" fill="#FFFFFF" />
                  <circle cx="38" cy="56" r="7" fill="#FFFFFF" />
                  <circle cx="48" cy="55" r="8" fill="#FFFFFF" />
                </g>
              )}
              <ellipse cx="60" cy="100" rx="52" ry="24" fill={windowNight ? '#1E6352' : '#6AD99E'} />
            </g>
            {/* Cozy Rounded Window Frame */}
            <path
              d="M22 46C22 22 39 10 60 10C81 10 98 22 98 46V94H22Z"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <rect x="16" y="92" width="88" height="8" rx="4" fill="#F1E7DA" />
          </svg>
          <strong>{windowNight ? 'Langit Malam' : 'Langit Siang'}</strong>
        </motion.button>

        {/* 3. Roda Gigi Pelangi 3D */}
        <motion.button
          type="button"
          className="pp-bb-tile is-gears"
          whileTap={{ scale: 0.96 }}
          transition={SPRING_CALM}
          onClick={handleGearSpin}
          aria-label="Putar roda gigi warna"
        >
          <svg viewBox="0 0 120 110" className="pp-bb-svg" aria-hidden="true">
            <defs>
              <radialGradient id={`${uid}-g1`} cx="35%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#99E2FF" />
                <stop offset="100%" stopColor="#0284C7" />
              </radialGradient>
              <radialGradient id={`${uid}-g2`} cx="35%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#FFF0A6" />
                <stop offset="100%" stopColor="#F59E0B" />
              </radialGradient>
              <radialGradient id={`${uid}-g3`} cx="35%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#A7F3D0" />
                <stop offset="100%" stopColor="#10B981" />
              </radialGradient>
            </defs>
            {/* Big Blue Gear */}
            <motion.g
              animate={{ rotate: gearTurns * 60 }}
              transition={{ type: 'spring', stiffness: 130, damping: 16 }}
              style={{ transformOrigin: '42px 60px' }}
            >
              {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                <rect
                  key={a}
                  x="37"
                  y="32"
                  width="10"
                  height="12"
                  rx="4"
                  fill="#0EA5E9"
                  transform={`rotate(${a} 42 60)`}
                />
              ))}
              <circle cx="42" cy="60" r="22" fill={`url(#${uid}-g1)`} />
              <circle cx="42" cy="60" r="8" fill="#FFFFFF" />
            </motion.g>
            {/* Medium Gold Gear (Counter-rotates!) */}
            <motion.g
              animate={{ rotate: -gearTurns * 90 }}
              transition={{ type: 'spring', stiffness: 130, damping: 16 }}
              style={{ transformOrigin: '80px 40px' }}
            >
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <rect
                  key={a}
                  x="76"
                  y="19"
                  width="8"
                  height="10"
                  rx="3.5"
                  fill="#F59E0B"
                  transform={`rotate(${a} 80 40)`}
                />
              ))}
              <circle cx="80" cy="40" r="16" fill={`url(#${uid}-g2)`} />
              <circle cx="80" cy="40" r="6" fill="#FFFFFF" />
            </motion.g>
            {/* Small Mint Gear */}
            <motion.g
              animate={{ rotate: gearTurns * 90 }}
              transition={{ type: 'spring', stiffness: 130, damping: 16 }}
              style={{ transformOrigin: '84px 78px' }}
            >
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <rect
                  key={a}
                  x="80.5"
                  y="60"
                  width="7"
                  height="9"
                  rx="3"
                  fill="#10B981"
                  transform={`rotate(${a} 84 78)`}
                />
              ))}
              <circle cx="84" cy="78" r="13.5" fill={`url(#${uid}-g3)`} />
              <circle cx="84" cy="78" r="5" fill="#FFFFFF" />
            </motion.g>
          </svg>
          <strong>Roda Gigi</strong>
        </motion.button>

        {/* 4. Laci Kejutan 3D */}
        <motion.button
          type="button"
          className="pp-bb-tile is-drawer"
          whileTap={{ scale: 0.96 }}
          transition={SPRING_CALM}
          onClick={handleDrawerToggle}
          aria-expanded={drawerOpen}
          aria-label={drawerOpen ? 'Tutup laci kejutan' : 'Buka laci kejutan'}
        >
          <div className="pp-bb-drawer-stage">
            <AnimatePresence mode="wait">
              {drawerOpen && (
                <motion.div
                  key={surpriseAnimal}
                  className="pp-bb-surprise-pop"
                  initial={{ y: 24, scale: 0.5, opacity: 0 }}
                  animate={{ y: -8, scale: 1, opacity: 1 }}
                  exit={{ y: 20, scale: 0.5, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                >
                  <AnimalIllustration id={surpriseAnimal} size={62} />
                </motion.div>
              )}
            </AnimatePresence>
            <motion.div
              className="pp-bb-drawer-front"
              animate={{ y: drawerOpen ? 8 : 0 }}
              transition={SPRING_CALM}
            >
              <span className="pp-bb-drawer-knob" />
            </motion.div>
          </div>
          <strong>{drawerOpen ? 'Cilukba!' : 'Laci Kejutan'}</strong>
        </motion.button>

        {/* 5. Bel Musik 3D */}
        <motion.button
          type="button"
          className="pp-bb-tile is-bell"
          whileTap={{ scale: 0.94 }}
          transition={SPRING_CALM}
          onClick={handleBellRing}
          aria-label="Bunyikan bel musik"
        >
          <div className="pp-bb-bell-stage">
            <AnimatePresence>
              {bellTick > 0 && (
                <motion.span
                  key={bellTick}
                  className="pp-bb-bell-note"
                  initial={{ y: 8, opacity: 1, scale: 0.7 }}
                  animate={{ y: -26, opacity: 0, scale: 1.25 }}
                  transition={{ duration: 0.75, ease: 'easeOut' }}
                  aria-hidden="true"
                >
                  🎵
                </motion.span>
              )}
            </AnimatePresence>
            <svg viewBox="0 0 120 100" className="pp-bb-svg" aria-hidden="true">
              <defs>
                <radialGradient id={`${uid}-bell`} cx="34%" cy="26%" r="74%">
                  <stop offset="0%" stopColor="#FFF5B8" />
                  <stop offset="56%" stopColor="#FBBF24" />
                  <stop offset="100%" stopColor="#D97706" />
                </radialGradient>
              </defs>
              <ellipse cx="60" cy="84" rx="34" ry="8" fill="#0F1E36" opacity="0.14" />
              <rect x="26" y="70" width="68" height="14" rx="7" fill="#334155" />
              <path d="M30 72C30 42 43 26 60 26C77 26 90 42 90 72Z" fill={`url(#${uid}-bell)`} />
              <ellipse cx="48" cy="44" rx="8" ry="4.5" fill="#FFFFFF" opacity="0.65" transform="rotate(-32 48 44)" />
              <motion.rect
                x="53"
                y="18"
                width="14"
                height="10"
                rx="5"
                fill="#0284C7"
                animate={{ y: bellTick > 0 ? [18, 22, 18] : 18 }}
                transition={{ duration: 0.2 }}
                key={bellTick}
              />
            </svg>
          </div>
          <strong>Bel Ding-Dong</strong>
        </motion.button>

        {/* 6. Bola Geser Pelangi 3D (Montessori Bead Slider) */}
        <div className="pp-bb-tile is-beads" role="group" aria-label="Bola geser pelangi">
          <div
            className="pp-bb-slider-track"
            onPointerDown={handleBeadPointer}
            onPointerMove={(e) => {
              if (e.buttons === 1) handleBeadPointer(e);
            }}
          >
            <div className="pp-bb-slider-rail" />
            <div className="pp-bb-slider-stops">
              {['#FF6B6B', '#FBBF24', '#10B981', '#38BDF8', '#818CF8'].map((hex, i) => (
                <button
                  key={hex}
                  type="button"
                  className={`pp-bb-stop-dot ${beadStep === i ? 'is-active' : ''}`}
                  style={{ backgroundColor: hex }}
                  onClick={() => handleBeadTap(i)}
                  aria-label={`Geser nada ${i + 1}`}
                />
              ))}
            </div>
            <motion.div
              className="pp-bb-slider-bead"
              animate={{ left: `${beadStep * 25}%` }}
              transition={SPRING_CALM}
              onClick={() => {
                playBoingSound();
                handleBeadTap((beadStep + 1) % 5);
              }}
            />
          </div>
          <strong>Geser Nada Pelangi</strong>
        </div>
      </div>
    </section>
  );
}
