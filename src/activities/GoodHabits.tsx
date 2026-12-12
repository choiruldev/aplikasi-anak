import { useEffect, useId, useRef, useState, type JSX, type PointerEvent as ReactPointerEvent } from 'react';
import { motion } from 'motion/react';
import { VisualStarMeter } from '../components/Art.tsx';
import { playBubblePop, playGentlePop, playSuccessChime, speakPhrase, stopVoice } from '../lib/audio.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';
import type { ChildGender } from '../lib/storage.ts';

type HabitMode = 'handwash' | 'brush' | 'tidy';

const HAND_SPOTS = [
  { id: 'h1', cx: 118, cy: 138 },
  { id: 'h2', cx: 162, cy: 156 },
  { id: 'h3', cx: 144, cy: 96 },
  { id: 'h4', cx: 192, cy: 118 },
  { id: 'h5', cx: 130, cy: 184 }
];

const TOOTH_SPOTS = [
  { id: 't1', cx: 108, cy: 112 },
  { id: 't2', cx: 146, cy: 112 },
  { id: 't3', cx: 184, cy: 112 },
  { id: 't4', cx: 126, cy: 158 },
  { id: 't5', cx: 170, cy: 158 }
];

const TOYS = [
  { id: 'ball', label: 'Bola', color: '#2D8CF0' },
  { id: 'block', label: 'Balok', color: '#F7B731' },
  { id: 'car', label: 'Mobil', color: '#E07A18' }
];

function ClayToySvg({ toyId, color, size = 58 }: { toyId: string; color: string; size?: number }): JSX.Element {
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `toy3d-${toyId}-${rawUid}`;
  return (
    <svg className="pp-clay-fig" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-main`} cx="34%" cy="24%" r="74%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="30%" stopColor={color} />
          <stop offset="100%" stopColor={color} />
        </radialGradient>
        <radialGradient id={`${uid}-ball`} cx="32%" cy="26%" r="74%">
          <stop offset="0%" stopColor="#99E2FF" />
          <stop offset="56%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#0369A1" />
        </radialGradient>
        <radialGradient id={`${uid}-blk`} cx="32%" cy="24%" r="76%">
          <stop offset="0%" stopColor="#FFF4B2" />
          <stop offset="58%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </radialGradient>
        <radialGradient id={`${uid}-car`} cx="32%" cy="26%" r="76%">
          <stop offset="0%" stopColor="#FFB088" />
          <stop offset="58%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#C2410C" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="57" rx="18" ry="4" fill="#0F1E36" opacity="0.14" />
      {toyId === 'ball' && (
        <>
          <circle cx="32" cy="31" r="23" fill={`url(#${uid}-ball)`} />
          <path d="M12 27Q32 19 52 27" stroke="#FFD166" strokeWidth="6" strokeLinecap="round" fill="none" />
          <ellipse cx="23" cy="20" rx="7.5" ry="3.8" fill="#FFFFFF" opacity="0.65" transform="rotate(-24 23 20)" />
        </>
      )}
      {toyId === 'block' && (
        <>
          <rect x="11" y="10" width="42" height="42" rx="13" fill={`url(#${uid}-blk)`} />
          <rect x="16" y="14" width="20" height="5" rx="2.5" fill="#FFFFFF" opacity="0.52" />
          <text x="32" y="39" textAnchor="middle" fontSize="22" fontWeight="900" fill="#7C2D12">
            A
          </text>
        </>
      )}
      {toyId === 'car' && (
        <>
          <path d="M18 28C21 16 26 14 32 14C38 14 43 16 46 28Z" fill="#BAE6FD" />
          <rect x="8" y="25" width="48" height="20" rx="9" fill={`url(#${uid}-car)`} />
          <rect x="14" y="28" width="20" height="4.5" rx="2.2" fill="#FFFFFF" opacity="0.48" />
          <circle cx="20" cy="46" r="7.5" fill="#1E293B" />
          <circle cx="20" cy="46" r="3" fill="#CBD5E1" />
          <circle cx="44" cy="46" r="7.5" fill="#1E293B" />
          <circle cx="44" cy="46" r="3" fill="#CBD5E1" />
        </>
      )}
      {!['ball', 'block', 'car'].includes(toyId) && (
        <circle cx="32" cy="31" r="22" fill={`url(#${uid}-main)`} />
      )}
    </svg>
  );
}

export function GoodHabits({
  gender = 'boy',
  nightMode = false,
  onComplete
}: {
  gender?: ChildGender;
  nightMode?: boolean;
  onComplete: (stickerId: string) => void;
}): JSX.Element {
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `hab3d-${rawUid}`;
  const isGirl = gender === 'girl';
  const [mode, setMode] = useState<HabitMode>('handwash');
  const [cleanedHands, setCleanedHands] = useState<string[]>([]);
  const [cleanedTeeth, setCleanedTeeth] = useState<string[]>([]);
  const [storedToys, setStoredToys] = useState<string[]>([]);
  const [completedModes, setCompletedModes] = useState<HabitMode[]>([]);
  const [rewarded, setRewarded] = useState(false);
  const [scrubPos, setScrubPos] = useState<{ x: number; y: number } | null>(null);

  const isScrubbingRef = useRef(false);
  const cleanedHandsRef = useRef<string[]>([]);
  const cleanedTeethRef = useRef<string[]>([]);
  cleanedHandsRef.current = cleanedHands;
  cleanedTeethRef.current = cleanedTeeth;

  useEffect(() => {
    return () => stopVoice();
  }, []);

  function markModeDone(finishedMode: HabitMode, praise: string): void {
    triggerHaptic('success');
    playSuccessChime();
    fireConfetti({ count: 35 });
    speakPhrase(praise);
    setCompletedModes((prev) => {
      const next = prev.includes(finishedMode) ? prev : [...prev, finishedMode];
      if (next.length >= 2 && !rewarded) {
        setRewarded(true);
        onComplete('sticker-motor');
      }
      return next;
    });
  }

  function cleanHandSpot(id: string): void {
    if (cleanedHandsRef.current.includes(id)) return;
    triggerHaptic('tap');
    playBubblePop(420 + cleanedHandsRef.current.length * 45);
    const next = [...cleanedHandsRef.current, id];
    cleanedHandsRef.current = next;
    setCleanedHands(next);
    if (next.length >= HAND_SPOTS.length) {
      markModeDone('handwash', 'Hore! Tangan bersih berkilau!');
    }
  }

  function cleanToothSpot(id: string): void {
    if (cleanedTeethRef.current.includes(id)) return;
    triggerHaptic('tap');
    playBubblePop(500 + cleanedTeethRef.current.length * 45);
    const next = [...cleanedTeethRef.current, id];
    cleanedTeethRef.current = next;
    setCleanedTeeth(next);
    if (next.length >= TOOTH_SPOTS.length) {
      markModeDone('brush', 'Hebat! Gigi putih bersih!');
    }
  }

  // Real mobile-touch & mouse drag-scrub coordinate hit-testing in SVG space (300x240)
  function scrubSvgAt(e: ReactPointerEvent<SVGSVGElement>, target: 'handwash' | 'brush'): void {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 300;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 240;
    setScrubPos({ x, y });

    const spots = target === 'handwash' ? HAND_SPOTS : TOOTH_SPOTS;
    const hitRadius = target === 'handwash' ? 29 : 26;
    for (const s of spots) {
      if (Math.hypot(x - s.cx, y - s.cy) <= hitRadius) {
        if (target === 'handwash') cleanHandSpot(s.id);
        else cleanToothSpot(s.id);
      }
    }
  }

  function handleSvgPointerDown(e: ReactPointerEvent<SVGSVGElement>, target: 'handwash' | 'brush'): void {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic events
    }
    isScrubbingRef.current = true;
    scrubSvgAt(e, target);
  }

  function handleSvgPointerMove(e: ReactPointerEvent<SVGSVGElement>, target: 'handwash' | 'brush'): void {
    if (!isScrubbingRef.current) return;
    scrubSvgAt(e, target);
  }

  function handleSvgPointerUp(e: ReactPointerEvent<SVGSVGElement>): void {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    isScrubbingRef.current = false;
    setScrubPos(null);
  }

  function storeToy(id: string): void {
    if (storedToys.includes(id)) return;
    triggerHaptic('tap');
    playGentlePop();
    const next = [...storedToys, id];
    setStoredToys(next);
    speakPhrase('Masuk kotak!');
    if (next.length >= TOYS.length) {
      markModeDone('tidy', 'Pintar! Semua mainan sudah rapi!');
    }
  }

  const resetCurrent = () => {
    playGentlePop();
    if (mode === 'handwash') {
      cleanedHandsRef.current = [];
      setCleanedHands([]);
    } else if (mode === 'brush') {
      cleanedTeethRef.current = [];
      setCleanedTeeth([]);
    } else {
      setStoredToys([]);
    }
  };

  return (
    <section className="game-clean-stage" aria-label="Kebiasaan Baik">
      <div className="game-top-bar">
        <VisualStarMeter count={completedModes.length} total={3} />
        <div className="chip-row" role="tablist">
          {(
            [
              ['handwash', 'Cuci Tangan'],
              ['brush', 'Sikat Gigi'],
              ['tidy', 'Rapikan']
            ] as Array<[HabitMode, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              className={`pill-btn touch-safe ${mode === id ? 'is-active' : ''}`}
              onClick={() => {
                setScrubPos(null);
                isScrubbingRef.current = false;
                setMode(id);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'handwash' && (
        <div className="habit-visual-stage">
          <p className="game-mini-status">
            {cleanedHands.length >= HAND_SPOTS.length
              ? 'Tangan bersih berkilau!'
              : 'Gosok atau ketuk noda lumpur dengan sabun!'}
          </p>
          <svg
            viewBox="0 0 300 240"
            className="habit-svg-arena pp-habit-arena"
            role="img"
            aria-label="Cuci Tangan"
            style={{ touchAction: 'none', cursor: 'pointer' }}
            onPointerDown={(e) => handleSvgPointerDown(e, 'handwash')}
            onPointerMove={(e) => handleSvgPointerMove(e, 'handwash')}
            onPointerUp={handleSvgPointerUp}
            onPointerCancel={handleSvgPointerUp}
          >
            <defs>
              <linearGradient id={`${uid}-wsky`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={nightMode ? '#112545' : isGirl ? '#E6E0FF' : '#C2EBFF'} />
                <stop offset="100%" stopColor={nightMode ? '#1C3966' : '#F2FAFF'} />
              </linearGradient>
              <radialGradient id={`${uid}-hand`} cx="36%" cy="26%" r="74%">
                <stop offset="0%" stopColor="#FFF4EA" />
                <stop offset="62%" stopColor="#FDD6BA" />
                <stop offset="100%" stopColor="#DE9D7B" />
              </radialGradient>
              <radialGradient id={`${uid}-bub`} cx="30%" cy="26%" r="72%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
                <stop offset="45%" stopColor="#7DD3FC" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#0284C7" stopOpacity="0.82" />
              </radialGradient>
              <radialGradient id={`${uid}-mud`} cx="35%" cy="28%" r="74%">
                <stop offset="0%" stopColor="#B67C53" />
                <stop offset="62%" stopColor="#855232" />
                <stop offset="100%" stopColor="#58331B" />
              </radialGradient>
            </defs>
            <rect width="300" height="240" rx="24" fill={`url(#${uid}-wsky)`} />
            <ellipse cx="150" cy="252" rx="190" ry="62" fill={nightMode ? '#194A5A' : '#A6E6F7'} opacity="0.65" />
            <ellipse cx="150" cy="218" rx="68" ry="12" fill="#0F1E36" opacity="0.12" />
            <path
              d="M98 188V100c0-11 18-11 18 0v32V76c0-11 18-11 18 0v56V68c0-11 18-11 18 0v64V80c0-11 18-11 18 0v66l16-14c10-8 24 4 14 16l-28 42c-12 18-28 28-48 28-24 0-42-14-42-30Z"
              fill={`url(#${uid}-hand)`}
            />
            {HAND_SPOTS.map((s) => {
              const clean = cleanedHands.includes(s.id);
              return (
                <g key={s.id} pointerEvents="none">
                  {clean ? (
                    <>
                      <circle cx={s.cx} cy={s.cy} r="19" fill={`url(#${uid}-bub)`} />
                      <ellipse cx={s.cx - 6} cy={s.cy - 6} rx="6" ry="3.2" fill="#FFFFFF" opacity="0.9" transform={`rotate(-28 ${s.cx - 6} ${s.cy - 6})`} />
                    </>
                  ) : (
                    <>
                      <circle cx={s.cx} cy={s.cy} r="18" fill={`url(#${uid}-mud)`} />
                      <circle cx={s.cx - 8} cy={s.cy + 8} r="7" fill={`url(#${uid}-mud)`} />
                      <circle cx={s.cx + 9} cy={s.cy - 7} r="6" fill={`url(#${uid}-mud)`} />
                    </>
                  )}
                </g>
              );
            })}
            {scrubPos && (
              <g pointerEvents="none">
                <circle cx={scrubPos.x} cy={scrubPos.y} r="22" fill={`url(#${uid}-bub)`} />
                <circle cx={scrubPos.x - 13} cy={scrubPos.y - 11} r="8" fill="#FFFFFF" fillOpacity="0.88" />
                <circle cx={scrubPos.x + 14} cy={scrubPos.y + 9} r="6" fill="#FFFFFF" fillOpacity="0.82" />
              </g>
            )}
          </svg>
          {cleanedHands.length >= HAND_SPOTS.length && (
            <button type="button" className="btn-primary-calm" onClick={() => setMode('brush')}>
              Lanjut Sikat Gigi →
            </button>
          )}
        </div>
      )}

      {mode === 'brush' && (
        <div className="habit-visual-stage">
          <p className="game-mini-status">
            {cleanedTeeth.length >= TOOTH_SPOTS.length
              ? 'Gigi putih & sehat!'
              : 'Gosok semua noda kuning di gigi!'}
          </p>
          <svg
            viewBox="0 0 300 240"
            className="habit-svg-arena pp-habit-arena"
            role="img"
            aria-label="Sikat Gigi"
            style={{ touchAction: 'none', cursor: 'pointer' }}
            onPointerDown={(e) => handleSvgPointerDown(e, 'brush')}
            onPointerMove={(e) => handleSvgPointerMove(e, 'brush')}
            onPointerUp={handleSvgPointerUp}
            onPointerCancel={handleSvgPointerUp}
          >
            <defs>
              <linearGradient id={`${uid}-bsky`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={nightMode ? '#22173B' : '#FFE8F0'} />
                <stop offset="100%" stopColor={nightMode ? '#332252' : '#FFF7FA'} />
              </linearGradient>
              <radialGradient id={`${uid}-lip`} cx="38%" cy="24%" r="76%">
                <stop offset="0%" stopColor="#FF96AE" />
                <stop offset="56%" stopColor="#EC5577" />
                <stop offset="100%" stopColor="#B22B4B" />
              </radialGradient>
              <radialGradient id={`${uid}-tooth`} cx="40%" cy="22%" r="78%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="76%" stopColor="#F4F9FF" />
                <stop offset="100%" stopColor="#D6E6F5" />
              </radialGradient>
              <radialGradient id={`${uid}-plaque`} cx="35%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#FFF099" />
                <stop offset="65%" stopColor="#F5B82E" />
                <stop offset="100%" stopColor="#C98608" />
              </radialGradient>
            </defs>
            <rect width="300" height="240" rx="24" fill={`url(#${uid}-bsky)`} />
            <ellipse cx="150" cy="204" rx="88" ry="12" fill="#0F1E36" opacity="0.12" />
            <ellipse cx="150" cy="130" rx="102" ry="66" fill={`url(#${uid}-lip)`} />
            <ellipse cx="150" cy="132" rx="86" ry="50" fill="#7D1E38" />
            <rect x="78" y="88" width="144" height="42" rx="18" fill={`url(#${uid}-tooth)`} />
            <rect x="86" y="138" width="128" height="38" rx="16" fill={`url(#${uid}-tooth)`} />
            {/* Subtle glossy tooth dividers */}
            <path d="M114 90V128M150 90V128M186 90V128M122 140V174M150 140V174M178 140V174" stroke="#D9E7F4" strokeWidth="2.2" />
            {TOOTH_SPOTS.map((s) => {
              const clean = cleanedTeeth.includes(s.id);
              return (
                <g key={s.id} pointerEvents="none">
                  {clean ? (
                    <polygon
                      points={`${s.cx},${s.cy - 13} ${s.cx + 3.8},${s.cy - 3.8} ${s.cx + 13},${s.cy} ${s.cx + 3.8},${s.cy + 3.8} ${s.cx},${s.cy + 13} ${s.cx - 3.8},${s.cy + 3.8} ${s.cx - 13},${s.cy} ${s.cx - 3.8},${s.cy - 3.8}`}
                      fill="#38BDF8"
                    />
                  ) : (
                    <circle cx={s.cx} cy={s.cy} r="15" fill={`url(#${uid}-plaque)`} />
                  )}
                </g>
              );
            })}
            {scrubPos && (
              <g pointerEvents="none" transform={`translate(${scrubPos.x}, ${scrubPos.y})`}>
                <rect x="-22" y="-9" width="28" height="16" rx="7" fill="#7DD3FC" />
                <rect x="4" y="-6" width="42" height="11" rx="5.5" fill="#FF7A59" />
                <circle cx="-12" cy="-12" r="7" fill="#FFFFFF" fillOpacity="0.92" />
                <circle cx="-2" cy="-14" r="5" fill="#E0F7FF" fillOpacity="0.9" />
              </g>
            )}
          </svg>
          {cleanedTeeth.length >= TOOTH_SPOTS.length && (
            <button type="button" className="btn-primary-calm" onClick={() => setMode('tidy')}>
              Lanjut Rapikan Mainan →
            </button>
          )}
        </div>
      )}

      {mode === 'tidy' && (
        <div className="habit-visual-stage">
          <p className="game-mini-status">
            {storedToys.length >= TOYS.length
              ? 'Semua mainan rapi di kotak!'
              : 'Ketuk mainan untuk dimasukkan ke kotak!'}
          </p>

          <div className="tidy-toys-row">
            {TOYS.map((toy) => {
              const stored = storedToys.includes(toy.id);
              return (
                <motion.button
                  key={toy.id}
                  type="button"
                  disabled={stored}
                  className={`tidy-toy-btn ${stored ? 'is-stored' : ''}`}
                  onClick={() => storeToy(toy.id)}
                  animate={
                    stored
                      ? { y: 36, scale: 0.72, opacity: 0.25 }
                      : { y: 0, scale: 1, opacity: 1 }
                  }
                  whileTap={!stored ? { scale: 0.92 } : undefined}
                  transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                >
                  <ClayToySvg toyId={toy.id} color={toy.color} size={62} />
                  <strong>{stored ? '✓ Masuk' : toy.label}</strong>
                </motion.button>
              );
            })}
          </div>

          <motion.div
            className="toy-box-visual"
            animate={{ scale: storedToys.length > 0 ? [1, 1.04, 1] : 1 }}
            key={storedToys.length}
            transition={{ duration: 0.35 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}
          >
            {storedToys.length > 0 && (
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                {storedToys.map((id) => {
                  const toy = TOYS.find((t) => t.id === id);
                  if (!toy) return null;
                  return (
                    <motion.div
                      key={id}
                      initial={{ y: -32, scale: 0.5, opacity: 0 }}
                      animate={{ y: 0, scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                    >
                      <ClayToySvg toyId={toy.id} color={toy.color} size={40} />
                    </motion.div>
                  );
                })}
              </div>
            )}
            <strong>📦 Kotak Mainan ({storedToys.length}/{TOYS.length})</strong>
          </motion.div>

          {storedToys.length >= TOYS.length && (
            <button type="button" className="btn-outline touch-safe" onClick={resetCurrent}>
              Main Lagi
            </button>
          )}
        </div>
      )}
    </section>
  );
}
