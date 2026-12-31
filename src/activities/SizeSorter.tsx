import { useEffect, useId, useRef, useState, type JSX } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IconSpeaker, VisualStarMeter } from '../components/Art.tsx';
import { KittenBuddy3D } from '../components/KittenBuddy3D.tsx';
import { playBubblePop, playGentlePop, playSuccessChime, speakPhrase, stopVoice } from '../lib/audio.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';
import type { ChildGender } from '../lib/storage.ts';

type ObjKind = 'elephant' | 'mouse' | 'watermelon' | 'cherry' | 'bus' | 'bike' | 'tree' | 'flower' | 'house' | 'cup';

interface PairRound {
  id: string;
  bigKind: ObjKind;
  bigName: string;
  smallKind: ObjKind;
  smallName: string;
  ask: 'besar' | 'kecil';
}

const PAIR_ROUNDS: PairRound[] = [
  { id: 'p1', bigKind: 'elephant', bigName: 'Gajah', smallKind: 'mouse', smallName: 'Tikus', ask: 'besar' },
  { id: 'p2', bigKind: 'watermelon', bigName: 'Semangka', smallKind: 'cherry', smallName: 'Ceri', ask: 'kecil' },
  { id: 'p3', bigKind: 'bus', bigName: 'Bus', smallKind: 'bike', smallName: 'Sepeda', ask: 'besar' },
  { id: 'p4', bigKind: 'tree', bigName: 'Pohon', smallKind: 'flower', smallName: 'Bunga', ask: 'kecil' },
  { id: 'p5', bigKind: 'house', bigName: 'Rumah', smallKind: 'cup', smallName: 'Cangkir', ask: 'besar' },
  { id: 'p6', bigKind: 'elephant', bigName: 'Gajah', smallKind: 'cherry', smallName: 'Ceri', ask: 'kecil' }
];

const ORDER_KINDS: ObjKind[] = ['watermelon', 'elephant', 'tree', 'bus', 'flower', 'house'];

function ObjectArt({ kind, scale = 1 }: { kind: ObjKind; scale?: number }): JSX.Element {
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `sz3d-${kind}-${rawUid}`;
  const px = Math.round(82 * scale);

  return (
    <svg className="pp-clay-fig" width={px} height={px} viewBox="0 0 80 80" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-ele`} cx="35%" cy="25%" r="74%">
          <stop offset="0%" stopColor="#CBE8FA" />
          <stop offset="56%" stopColor="#7DB6DA" />
          <stop offset="100%" stopColor="#467CA4" />
        </radialGradient>
        <radialGradient id={`${uid}-mouse`} cx="35%" cy="25%" r="74%">
          <stop offset="0%" stopColor="#F1F5F9" />
          <stop offset="58%" stopColor="#B8C4D4" />
          <stop offset="100%" stopColor="#7A899E" />
        </radialGradient>
        <radialGradient id={`${uid}-red`} cx="34%" cy="26%" r="74%">
          <stop offset="0%" stopColor="#FFA8A8" />
          <stop offset="56%" stopColor="#F0475B" />
          <stop offset="100%" stopColor="#B31E34" />
        </radialGradient>
        <radialGradient id={`${uid}-green`} cx="34%" cy="25%" r="74%">
          <stop offset="0%" stopColor="#9AF0BE" />
          <stop offset="56%" stopColor="#2EB872" />
          <stop offset="100%" stopColor="#167647" />
        </radialGradient>
        <radialGradient id={`${uid}-gold`} cx="34%" cy="24%" r="74%">
          <stop offset="0%" stopColor="#FFF5B2" />
          <stop offset="58%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </radialGradient>
        <radialGradient id={`${uid}-blue`} cx="34%" cy="24%" r="74%">
          <stop offset="0%" stopColor="#B3E8FF" />
          <stop offset="58%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </radialGradient>
      </defs>
      <ellipse cx="40" cy="72" rx="22" ry="4.5" fill="#0F1E36" opacity="0.14" />
      {kind === 'elephant' && (
        <>
          <circle cx="17" cy="40" r="14" fill={`url(#${uid}-ele)`} />
          <circle cx="19" cy="41" r="8" fill="#F9B8C6" opacity="0.72" />
          <circle cx="63" cy="40" r="14" fill={`url(#${uid}-ele)`} />
          <circle cx="61" cy="41" r="8" fill="#F9B8C6" opacity="0.72" />
          <circle cx="40" cy="40" r="22" fill={`url(#${uid}-ele)`} />
          <ellipse cx="32" cy="28" rx="7" ry="3.2" fill="#FFFFFF" opacity="0.48" transform="rotate(-18 32 28)" />
          <circle cx="32" cy="36" r="3.6" fill="#172033" />
          <circle cx="30.8" cy="34.8" r="1.4" fill="#FFFFFF" />
          <circle cx="48" cy="36" r="3.6" fill="#172033" />
          <circle cx="46.8" cy="34.8" r="1.4" fill="#FFFFFF" />
          <path d="M40 44v17c0 6 8 6 9 0" stroke={`url(#${uid}-ele)`} strokeWidth="9" strokeLinecap="round" fill="none" />
        </>
      )}
      {kind === 'mouse' && (
        <>
          <circle cx="23" cy="26" r="11.5" fill={`url(#${uid}-mouse)`} />
          <circle cx="24" cy="27" r="6.5" fill="#FFB8CE" />
          <circle cx="57" cy="26" r="11.5" fill={`url(#${uid}-mouse)`} />
          <circle cx="56" cy="27" r="6.5" fill="#FFB8CE" />
          <circle cx="40" cy="45" r="18" fill={`url(#${uid}-mouse)`} />
          <ellipse cx="33" cy="34" rx="6" ry="2.8" fill="#FFFFFF" opacity="0.55" transform="rotate(-18 33 34)" />
          <circle cx="33" cy="42" r="3.2" fill="#172033" />
          <circle cx="32" cy="40.8" r="1.2" fill="#FFFFFF" />
          <circle cx="47" cy="42" r="3.2" fill="#172033" />
          <circle cx="46" cy="40.8" r="1.2" fill="#FFFFFF" />
          <ellipse cx="40" cy="49" rx="4.2" ry="3" fill="#FF7A93" />
        </>
      )}
      {kind === 'watermelon' && (
        <>
          <path d="M10 38C10 62 25 69 40 69C55 69 70 62 70 38Z" fill={`url(#${uid}-green)`} />
          <path d="M16 38C16 57 27 63 40 63C53 63 64 57 64 38Z" fill={`url(#${uid}-red)`} />
          <ellipse cx="29" cy="44" rx="7" ry="2.6" fill="#FFFFFF" opacity="0.38" />
          <ellipse cx="31" cy="51" rx="2.2" ry="3.2" fill="#2A1418" />
          <ellipse cx="40" cy="54" rx="2.2" ry="3.2" fill="#2A1418" />
          <ellipse cx="49" cy="51" rx="2.2" ry="3.2" fill="#2A1418" />
        </>
      )}
      {kind === 'cherry' && (
        <>
          <path d="M26 48C30 26 40 16 40 16C40 16 48 26 54 48" stroke="#249B6B" strokeWidth="4" fill="none" strokeLinecap="round" />
          <ellipse cx="48" cy="18" rx="9" ry="5" transform="rotate(-22 48 18)" fill={`url(#${uid}-green)`} />
          <circle cx="26" cy="53" r="12.5" fill={`url(#${uid}-red)`} />
          <ellipse cx="22" cy="48" rx="4" ry="2.2" fill="#FFFFFF" opacity="0.65" transform="rotate(-28 22 48)" />
          <circle cx="54" cy="53" r="12.5" fill={`url(#${uid}-red)`} />
          <ellipse cx="50" cy="48" rx="4" ry="2.2" fill="#FFFFFF" opacity="0.65" transform="rotate(-28 50 48)" />
        </>
      )}
      {kind === 'bus' && (
        <>
          <rect x="8" y="20" width="64" height="38" rx="12" fill={`url(#${uid}-gold)`} />
          <rect x="14" y="26" width="14" height="13" rx="4" fill="#E0F4FF" />
          <rect x="33" y="26" width="14" height="13" rx="4" fill="#E0F4FF" />
          <rect x="52" y="26" width="14" height="13" rx="4" fill="#E0F4FF" />
          <rect x="14" y="22" width="24" height="3.5" rx="1.8" fill="#FFFFFF" opacity="0.52" />
          <circle cx="22" cy="59" r="8" fill="#1E293B" />
          <circle cx="22" cy="59" r="3.2" fill="#CBD5E1" />
          <circle cx="58" cy="59" r="8" fill="#1E293B" />
          <circle cx="58" cy="59" r="3.2" fill="#CBD5E1" />
        </>
      )}
      {kind === 'bike' && (
        <>
          <circle cx="22" cy="52" r="13" fill="none" stroke="#6366F1" strokeWidth="5.5" />
          <circle cx="58" cy="52" r="13" fill="none" stroke="#6366F1" strokeWidth="5.5" />
          <path d="M22 52l14-21h14l8 21M36 31l8 21" stroke="#10B981" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="22" cy="52" r="3.5" fill="#F59E0B" />
          <circle cx="58" cy="52" r="3.5" fill="#F59E0B" />
        </>
      )}
      {kind === 'tree' && (
        <>
          <rect x="33" y="45" width="14" height="25" rx="6" fill="#9A623C" />
          <circle cx="28" cy="36" r="15" fill={`url(#${uid}-green)`} />
          <circle cx="52" cy="36" r="15" fill={`url(#${uid}-green)`} />
          <circle cx="40" cy="27" r="19" fill={`url(#${uid}-green)`} />
          <ellipse cx="34" cy="18" rx="6.5" ry="3.2" fill="#FFFFFF" opacity="0.38" transform="rotate(-18 34 18)" />
          <circle cx="32" cy="34" r="3.5" fill="#FF7A7A" />
          <circle cx="49" cy="30" r="3.5" fill="#FFD166" />
        </>
      )}
      {kind === 'flower' && (
        <>
          <rect x="37" y="42" width="6.5" height="26" rx="3.2" fill="#249B6B" />
          <ellipse cx="28" cy="56" rx="8" ry="4.5" transform="rotate(-24 28 56)" fill={`url(#${uid}-green)`} />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={40 + Math.cos((a * Math.PI) / 180) * 13} cy={30 + Math.sin((a * Math.PI) / 180) * 13} r="10" fill="#FF85B3" />
          ))}
          <circle cx="40" cy="30" r="9.5" fill={`url(#${uid}-gold)`} />
          <ellipse cx="37" cy="26" rx="3.5" ry="1.8" fill="#FFFFFF" opacity="0.65" />
        </>
      )}
      {kind === 'house' && (
        <>
          <rect x="18" y="36" width="44" height="32" rx="8" fill="#FFF7E6" />
          <path d="M10 39L40 13L70 39C71 40 70 43 68 43H12C10 43 9 40 10 39Z" fill={`url(#${uid}-red)`} />
          <rect x="33" y="47" width="14" height="21" rx="6" fill="#A0623B" />
          <circle cx="43" cy="58" r="1.8" fill="#FFD166" />
          <rect x="22" y="45" width="8" height="8" rx="2.5" fill="#BAE6FD" />
        </>
      )}
      {kind === 'cup' && (
        <>
          <path d="M51 32C61 32 63 48 51 48" stroke="#0EA5E9" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M21 25H53V49C53 58 46 65 37 65C28 65 21 58 21 49Z" fill={`url(#${uid}-blue)`} />
          <ellipse cx="37" cy="25" rx="16" ry="4.5" fill="#E0F6FF" />
          <ellipse cx="29" cy="38" rx="3.2" ry="9" fill="#FFFFFF" opacity="0.45" />
        </>
      )}
    </svg>
  );
}

const ORDER_SIZES = [
  { id: 's', label: 'Kecil', scale: 0.62, order: 0 },
  { id: 'm', label: 'Sedang', scale: 0.9, order: 1 },
  { id: 'l', label: 'Besar', scale: 1.2, order: 2 }
];

function shuffleOrderItems(): typeof ORDER_SIZES {
  const perms = [
    [ORDER_SIZES[1], ORDER_SIZES[2], ORDER_SIZES[0]],
    [ORDER_SIZES[2], ORDER_SIZES[0], ORDER_SIZES[1]],
    [ORDER_SIZES[2], ORDER_SIZES[1], ORDER_SIZES[0]],
    [ORDER_SIZES[1], ORDER_SIZES[0], ORDER_SIZES[2]]
  ];
  return perms[Math.floor(Math.random() * perms.length)];
}

export function SizeSorter({
  gender = 'boy',
  onComplete
}: {
  gender?: ChildGender;
  onComplete: (stickerId: string) => void;
}): JSX.Element {
  const [level, setLevel] = useState<'compare' | 'order'>('compare');
  const [roundIdx, setRoundIdx] = useState(0);
  const [orderRound, setOrderRound] = useState(0);
  const [scrambledOrder, setScrambledOrder] = useState(() => shuffleOrderItems());
  const [score, setScore] = useState(0);
  const [pickedOrder, setPickedOrder] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('Pilih yang ukurannya cocok!');
  const [rewarded, setRewarded] = useState(false);

  const lockedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const promptTimerRef = useRef<number | null>(null);

  const current = PAIR_ROUNDS[roundIdx % PAIR_ROUNDS.length];
  const bigOnLeft = roundIdx % 2 === 0;
  const orderKind = ORDER_KINDS[orderRound % ORDER_KINDS.length];

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (promptTimerRef.current !== null) window.clearTimeout(promptTimerRef.current);
      stopVoice();
    };
  }, []);

  useEffect(() => {
    if (promptTimerRef.current !== null) {
      window.clearTimeout(promptTimerRef.current);
      promptTimerRef.current = null;
    }
    promptTimerRef.current = window.setTimeout(() => {
      promptTimerRef.current = null;
      if (level === 'compare') {
        speakPhrase(`Mana yang lebih ${current.ask}?`);
      } else {
        speakPhrase('Urutkan dari kecil, sedang, lalu besar!');
      }
    }, 420);
    return () => {
      if (promptTimerRef.current !== null) {
        window.clearTimeout(promptTimerRef.current);
        promptTimerRef.current = null;
      }
    };
  }, [level, roundIdx, orderRound, current.ask]);

  function choosePair(picked: 'besar' | 'kecil'): void {
    if (lockedRef.current) return;
    if (picked === current.ask) {
      lockedRef.current = true;
      triggerHaptic('success');
      playSuccessChime();
      const next = score + 1;
      setScore(next);
      setFeedback(`Betul! Itu yang ${picked}!`);
      speakPhrase(`Betul, ${picked}!`);
      if (next >= 4 && !rewarded) {
        setRewarded(true);
        fireConfetti();
        onComplete('sticker-shapes');
      }
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        lockedRef.current = false;
        setFeedback('Pilih yang ukurannya cocok!');
        setRoundIdx((r) => (r + 1) % PAIR_ROUNDS.length);
      }, 2350);
    } else {
      playBubblePop(240);
      setFeedback(`Yuk cari yang ${current.ask}!`);
      speakPhrase(`Yuk cari yang ${current.ask}!`);
    }
  }

  function pickOrderItem(id: string): void {
    if (lockedRef.current) return;
    const expected = ORDER_SIZES[pickedOrder.length]?.id;
    if (id === expected) {
      triggerHaptic('tap');
      playGentlePop();
      const next = [...pickedOrder, id];
      setPickedOrder(next);
      if (next.length === 3) {
        lockedRef.current = true;
        triggerHaptic('success');
        playSuccessChime();
        fireConfetti();
        setFeedback('Urutan Kecil → Sedang → Besar tepat!');
        const nextScore = score + 1;
        setScore(nextScore);
        if (!rewarded) {
          setRewarded(true);
          onComplete('sticker-shapes');
        }
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null;
          lockedRef.current = false;
          setPickedOrder([]);
          setOrderRound((r) => r + 1);
          setScrambledOrder(shuffleOrderItems());
          setFeedback('Hebat! Coba urutkan gambar baru!');
        }, 2150);
      }
    } else {
      playBubblePop(230);
      const nextLabel = ORDER_SIZES[pickedOrder.length]?.label.toUpperCase() ?? 'KECIL';
      setFeedback(`Pilih yang ${nextLabel} dulu ya!`);
    }
  }

  return (
    <section className="game-clean-stage" aria-label="Besar dan Kecil">
      <div className="game-top-bar">
        <VisualStarMeter count={Math.min(score, 4)} total={4} />
        <div className="game-top-tools">
          <div className="chip-row" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={level === 'compare'}
              className={`pill-btn touch-safe ${level === 'compare' ? 'is-active' : ''}`}
              onClick={() => {
                if (timerRef.current !== null) {
                  window.clearTimeout(timerRef.current);
                  timerRef.current = null;
                }
                lockedRef.current = false;
                setLevel('compare');
                setFeedback('Pilih yang ukurannya cocok!');
              }}
            >
              Bandingkan
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={level === 'order'}
              className={`pill-btn touch-safe ${level === 'order' ? 'is-active' : ''}`}
              onClick={() => {
                if (timerRef.current !== null) {
                  window.clearTimeout(timerRef.current);
                  timerRef.current = null;
                }
                lockedRef.current = false;
                setLevel('order');
                setPickedOrder([]);
                setScrambledOrder(shuffleOrderItems());
                setFeedback('Ketuk dari paling KECIL ke BESAR!');
              }}
            >
              Urutkan 3
            </button>
          </div>
          <button
            type="button"
            className="icon-tool-btn"
            onClick={() =>
              speakPhrase(
                level === 'compare'
                  ? `Mana yang lebih ${current.ask}?`
                  : 'Urutkan dari kecil, sedang, lalu besar!'
              )
            }
            aria-label="Dengar soal"
          >
            <IconSpeaker size={18} />
          </button>
        </div>
      </div>

      {level === 'compare' ? (
        <AnimatePresence mode="wait">
          <motion.div
            key={`cmp-${roundIdx}`}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'inherit' }}
          >
            <h2 className="edu-prompt-title">
              Mana yang lebih <span>{current.ask.toUpperCase()}</span>?
            </h2>
            <KittenBuddy3D
              gender={gender}
              size={66}
              mood={feedback.startsWith('Betul') || feedback.startsWith('Hebat') ? 'cheer' : 'curious'}
              speech={feedback}
            />
            <div className="size-choice-row">
              <motion.button
                type="button"
                className="size-choice-card"
                whileTap={{ scale: 0.94 }}
                onClick={() => choosePair(bigOnLeft ? 'besar' : 'kecil')}
              >
                <ObjectArt kind={bigOnLeft ? current.bigKind : current.smallKind} scale={bigOnLeft ? 1.25 : 0.72} />
                <strong>{bigOnLeft ? current.bigName : current.smallName}</strong>
              </motion.button>
              <motion.button
                type="button"
                className="size-choice-card"
                whileTap={{ scale: 0.94 }}
                onClick={() => choosePair(bigOnLeft ? 'kecil' : 'besar')}
              >
                <ObjectArt kind={bigOnLeft ? current.smallKind : current.bigKind} scale={bigOnLeft ? 0.72 : 1.25} />
                <strong>{bigOnLeft ? current.smallName : current.bigName}</strong>
              </motion.button>
            </div>
          </motion.div>
        </AnimatePresence>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={`ord-${orderRound}`}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'inherit' }}
          >
            <h2 className="edu-prompt-title">Ketuk urutan: <span>Kecil → Sedang → Besar</span></h2>
            <KittenBuddy3D
              gender={gender}
              size={66}
              mood={feedback.startsWith('Urutan') || feedback.startsWith('Hebat') ? 'cheer' : 'curious'}
              speech={feedback}
            />
            <div className="order-three-row">
              {scrambledOrder.map((item) => {
                const done = pickedOrder.includes(item.id);
                return (
                  <motion.button
                    key={`${orderRound}-${item.id}`}
                    type="button"
                    disabled={done}
                    className={`size-choice-card ${done ? 'is-done' : ''}`}
                    whileTap={!done ? { scale: 0.92 } : undefined}
                    onClick={() => pickOrderItem(item.id)}
                  >
                    <ObjectArt kind={orderKind} scale={item.scale} />
                    <strong>{done ? `✓ ${item.label}` : item.label}</strong>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </section>
  );
}
