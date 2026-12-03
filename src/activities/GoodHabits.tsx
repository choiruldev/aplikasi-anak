import { useEffect, useRef, useState, type JSX, type PointerEvent as ReactPointerEvent } from 'react';
import { motion } from 'motion/react';
import { VisualStarMeter } from '../components/Art.tsx';
import { playBubblePop, playGentlePop, playSuccessChime, speakPhrase, stopVoice } from '../lib/audio.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';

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

function renderToySvg(toyId: string, color: string, size = 54): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      {toyId === 'ball' && (
        <>
          <circle cx="30" cy="30" r="22" fill={color} stroke="#182421" strokeWidth="3" />
          <path d="M12 24C22 20 38 20 48 24" stroke="#FFFFFF" strokeWidth="3" fill="none" opacity="0.65" />
        </>
      )}
      {toyId === 'block' && (
        <>
          <rect x="10" y="10" width="40" height="40" rx="8" fill={color} stroke="#182421" strokeWidth="3" />
          <text x="30" y="37" textAnchor="middle" fontSize="20" fontWeight="800" fill="#182421">
            A
          </text>
        </>
      )}
      {toyId === 'car' && (
        <>
          <path d="M16 24L22 14H38L44 24Z" fill="#FFF4E0" stroke="#182421" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="8" y="24" width="44" height="18" rx="6" fill={color} stroke="#182421" strokeWidth="3" />
          <circle cx="18" cy="44" r="6" fill="#182421" />
          <circle cx="42" cy="44" r="6" fill="#182421" />
        </>
      )}
    </svg>
  );
}

export function GoodHabits({
  onComplete
}: {
  onComplete: (stickerId: string) => void;
}): JSX.Element {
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
            className="habit-svg-arena"
            role="img"
            aria-label="Cuci Tangan"
            style={{ touchAction: 'none', cursor: 'pointer' }}
            onPointerDown={(e) => handleSvgPointerDown(e, 'handwash')}
            onPointerMove={(e) => handleSvgPointerMove(e, 'handwash')}
            onPointerUp={handleSvgPointerUp}
            onPointerCancel={handleSvgPointerUp}
          >
            <rect width="300" height="240" rx="22" fill="#E6F5FC" />
            <path
              d="M98 188V100c0-11 18-11 18 0v32V76c0-11 18-11 18 0v56V68c0-11 18-11 18 0v64V80c0-11 18-11 18 0v66l16-14c10-8 24 4 14 16l-28 42c-12 18-28 28-48 28-24 0-42-14-42-30Z"
              fill="#FBD3B6"
              stroke="#C98A63"
              strokeWidth="4"
            />
            {HAND_SPOTS.map((s) => {
              const clean = cleanedHands.includes(s.id);
              return (
                <g key={s.id} pointerEvents="none">
                  {clean ? (
                    <>
                      <circle cx={s.cx} cy={s.cy} r="18" fill="#7AD2FA" fillOpacity="0.6" stroke="#FFFFFF" strokeWidth="2.5" />
                      <circle cx={s.cx - 5} cy={s.cy - 5} r="4.5" fill="#FFFFFF" />
                    </>
                  ) : (
                    <circle cx={s.cx} cy={s.cy} r="19" fill="#8A5A3B" stroke="#5E3A23" strokeWidth="2.5" />
                  )}
                </g>
              );
            })}
            {scrubPos && (
              <g pointerEvents="none">
                <circle cx={scrubPos.x} cy={scrubPos.y} r="20" fill="#B3E8FF" fillOpacity="0.65" stroke="#FFFFFF" strokeWidth="3" />
                <circle cx={scrubPos.x - 12} cy={scrubPos.y - 10} r="7" fill="#FFFFFF" fillOpacity="0.8" />
                <circle cx={scrubPos.x + 12} cy={scrubPos.y + 8} r="5" fill="#FFFFFF" fillOpacity="0.7" />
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
            className="habit-svg-arena"
            role="img"
            aria-label="Sikat Gigi"
            style={{ touchAction: 'none', cursor: 'pointer' }}
            onPointerDown={(e) => handleSvgPointerDown(e, 'brush')}
            onPointerMove={(e) => handleSvgPointerMove(e, 'brush')}
            onPointerUp={handleSvgPointerUp}
            onPointerCancel={handleSvgPointerUp}
          >
            <rect width="300" height="240" rx="22" fill="#FFF0F4" />
            <ellipse cx="150" cy="134" rx="98" ry="62" fill="#E85A71" stroke="#B53147" strokeWidth="5" />
            <rect x="78" y="92" width="144" height="40" rx="14" fill="#FFFFFF" stroke="#D5DCE0" strokeWidth="3" />
            <rect x="86" y="140" width="128" height="36" rx="14" fill="#FFFFFF" stroke="#D5DCE0" strokeWidth="3" />
            {TOOTH_SPOTS.map((s) => {
              const clean = cleanedTeeth.includes(s.id);
              return (
                <g key={s.id} pointerEvents="none">
                  {clean ? (
                    <polygon
                      points={`${s.cx},${s.cy - 11} ${s.cx + 3},${s.cy - 3} ${s.cx + 11},${s.cy} ${s.cx + 3},${s.cy + 3} ${s.cx},${s.cy + 11} ${s.cx - 3},${s.cy + 3} ${s.cx - 11},${s.cy} ${s.cx - 3},${s.cy - 3}`}
                      fill="#5DBBF2"
                    />
                  ) : (
                    <circle cx={s.cx} cy={s.cy} r="15" fill="#F7C948" stroke="#D99B00" strokeWidth="2.5" />
                  )}
                </g>
              );
            })}
            {scrubPos && (
              <g pointerEvents="none" transform={`translate(${scrubPos.x}, ${scrubPos.y})`}>
                <rect x="-20" y="-8" width="26" height="14" rx="5" fill="#7AD2FA" stroke="#1E88E5" strokeWidth="2.5" />
                <rect x="4" y="-5" width="38" height="10" rx="5" fill="#FF8A65" stroke="#D84315" strokeWidth="2" />
                <circle cx="-12" cy="-12" r="5" fill="#FFFFFF" fillOpacity="0.85" />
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
                  {renderToySvg(toy.id, toy.color, 54)}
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
                      {renderToySvg(toy.id, toy.color, 36)}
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
