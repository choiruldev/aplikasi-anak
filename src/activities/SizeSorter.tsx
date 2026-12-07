import { useEffect, useRef, useState, type JSX } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IconSpeaker, VisualStarMeter } from '../components/Art.tsx';
import { playBubblePop, playGentlePop, playSuccessChime, speakPhrase, stopVoice } from '../lib/audio.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';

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
  const px = Math.round(76 * scale);
  return (
    <svg width={px} height={px} viewBox="0 0 80 80" aria-hidden="true">
      {kind === 'elephant' && (
        <>
          <circle cx="18" cy="40" r="14" fill="#6D98B6" />
          <circle cx="62" cy="40" r="14" fill="#6D98B6" />
          <circle cx="40" cy="40" r="22" fill="#89B4D1" stroke="#182421" strokeWidth="2.5" />
          <circle cx="32" cy="34" r="3" fill="#182421" />
          <circle cx="48" cy="34" r="3" fill="#182421" />
          <path d="M40 44v18c0 6 8 6 10 0" stroke="#6D98B6" strokeWidth="8" strokeLinecap="round" fill="none" />
        </>
      )}
      {kind === 'mouse' && (
        <>
          <circle cx="24" cy="26" r="11" fill="#A0A8B0" stroke="#182421" strokeWidth="2" />
          <circle cx="56" cy="26" r="11" fill="#A0A8B0" stroke="#182421" strokeWidth="2" />
          <circle cx="40" cy="44" r="17" fill="#C2C9D1" stroke="#182421" strokeWidth="2.5" />
          <circle cx="34" cy="40" r="2.5" fill="#182421" />
          <circle cx="46" cy="40" r="2.5" fill="#182421" />
          <circle cx="40" cy="48" r="3" fill="#E85A71" />
        </>
      )}
      {kind === 'watermelon' && (
        <>
          <path d="M10 42C10 64 26 70 40 70C54 70 70 64 70 42Z" fill="#2B9361" stroke="#182421" strokeWidth="2.5" />
          <path d="M16 42C16 59 28 64 40 64C52 64 64 59 64 42Z" fill="#E53935" />
          <circle cx="32" cy="50" r="2.5" fill="#182421" />
          <circle cx="48" cy="50" r="2.5" fill="#182421" />
        </>
      )}
      {kind === 'cherry' && (
        <>
          <path d="M28 46C32 26 42 18 42 18C42 18 48 26 52 46" stroke="#2B6E4F" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <circle cx="28" cy="52" r="11" fill="#D93848" stroke="#182421" strokeWidth="2" />
          <circle cx="52" cy="52" r="11" fill="#D93848" stroke="#182421" strokeWidth="2" />
        </>
      )}
      {kind === 'bus' && (
        <>
          <rect x="8" y="20" width="64" height="36" rx="8" fill="#F7B731" stroke="#182421" strokeWidth="2.5" />
          <rect x="14" y="26" width="14" height="12" rx="2" fill="#E6F4FC" />
          <rect x="33" y="26" width="14" height="12" rx="2" fill="#E6F4FC" />
          <rect x="52" y="26" width="14" height="12" rx="2" fill="#E6F4FC" />
          <circle cx="22" cy="58" r="7" fill="#182421" />
          <circle cx="58" cy="58" r="7" fill="#182421" />
        </>
      )}
      {kind === 'bike' && (
        <>
          <circle cx="22" cy="52" r="12" fill="none" stroke="#8045D9" strokeWidth="4" />
          <circle cx="58" cy="52" r="12" fill="none" stroke="#8045D9" strokeWidth="4" />
          <path d="M22 52l14-20h14l8 20" stroke="#2B6E4F" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      )}
      {kind === 'tree' && (
        <>
          <rect x="33" y="46" width="14" height="24" rx="4" fill="#8A5A3B" />
          <circle cx="40" cy="32" r="22" fill="#2B9361" stroke="#182421" strokeWidth="2.5" />
        </>
      )}
      {kind === 'flower' && (
        <>
          <rect x="37" y="42" width="6" height="24" rx="3" fill="#2B9361" />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={40 + Math.cos((a * Math.PI) / 180) * 12} cy={30 + Math.sin((a * Math.PI) / 180) * 12} r="9" fill="#FF80AB" />
          ))}
          <circle cx="40" cy="30" r="8" fill="#FFD166" />
        </>
      )}
      {kind === 'house' && (
        <>
          <polygon points="12,38 40,14 68,38" fill="#E06B34" stroke="#182421" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="18" y="38" width="44" height="30" rx="4" fill="#FFF3D6" stroke="#182421" strokeWidth="2.5" />
          <rect x="34" y="48" width="12" height="20" rx="3" fill="#8A5A3B" />
        </>
      )}
      {kind === 'cup' && (
        <>
          <path d="M22 26H52V48C52 56 46 62 37 62C28 62 22 56 22 48Z" fill="#5DBBF2" stroke="#182421" strokeWidth="2.5" />
          <path d="M52 32C60 32 62 46 52 46" stroke="#182421" strokeWidth="3.5" fill="none" strokeLinecap="round" />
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
  onComplete
}: {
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
            <p className="game-mini-status">{feedback}</p>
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
            <p className="game-mini-status">{feedback}</p>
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
