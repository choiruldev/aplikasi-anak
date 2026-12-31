import { useEffect, useRef, useState, type JSX } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { VisualStarMeter } from '../components/Art.tsx';
import { KittenBuddy3D } from '../components/KittenBuddy3D.tsx';
import { playBubblePop, playStepNote, playSuccessChime, speakPhrase, stopVoice } from '../lib/audio.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';
import type { ChildGender } from '../lib/storage.ts';
import {
  generateMathQuestion,
  type MathQuestionMode,
  type PatternToken
} from '../lib/mathGame.ts';

function TokenShapeSvg({ token, size = 34 }: { token: PatternToken; size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      {token === 'circle' && <circle cx="20" cy="20" r="14" fill="#E85A5A" />}
      {token === 'square' && <rect x="7" y="7" width="26" height="26" rx="5" fill="#2D8CF0" />}
      {token === 'triangle' && <polygon points="20,5 35,33 5,33" fill="#2B9361" />}
      {token === 'star' && (
        <polygon
          points="20,4 24.5,14 35,15.5 27.5,23 29.2,34 20,28.8 10.8,34 12.5,23 5,15.5 15.5,14"
          fill="#F7B731"
        />
      )}
    </svg>
  );
}

const ITEM_EMOJI: Record<'apple' | 'star' | 'duck' | 'berry', string> = {
  apple: '🍎',
  star: '⭐',
  duck: '🦆',
  berry: '🍓'
};

const TOKEN_LABEL: Record<PatternToken, string> = {
  circle: 'Lingkaran',
  square: 'Persegi',
  triangle: 'Segitiga',
  star: 'Bintang'
};

export function MathPatterns({
  onComplete,
  gender = 'boy'
}: {
  onComplete: (stickerId: string) => void;
  gender?: ChildGender;
}): JSX.Element {
  const [mode, setMode] = useState<MathQuestionMode>('add');
  const [seed, setSeed] = useState(11);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('Pilih jawaban yang tepat!');
  const [rewarded, setRewarded] = useState(false);
  const [tappedFruits, setTappedFruits] = useState<Set<string>>(() => new Set());

  const lockedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const item = generateMathQuestion(mode, seed);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      stopVoice();
    };
  }, []);

  function switchMode(nextMode: MathQuestionMode): void {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    stopVoice();
    lockedRef.current = false;
    setMode(nextMode);
    setSeed((s) => s + 7);
    setTappedFruits(new Set());
    setFeedback('Pilih jawaban yang tepat!');
  }

  function tapFruitHelper(key: string): void {
    triggerHaptic('tap');
    setTappedFruits((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      playStepNote(Math.max(1, next.size));
      return next;
    });
  }

  function handlePick(opt: string): void {
    if (lockedRef.current) return;
    if (opt === item.answer) {
      lockedRef.current = true;
      triggerHaptic('success');
      playSuccessChime();
      setFeedback('Hebat, jawaban benar!');
      speakPhrase(mode === 'pattern' ? 'Pola tepat!' : `Betul, ${opt}!`);
      const next = score + 1;
      setScore(next);
      if (next >= 5 && !rewarded) {
        setRewarded(true);
        fireConfetti();
        onComplete('sticker-numbers');
      }
      const advanceDelay = mode === 'pattern' ? 2650 : 1950;
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        lockedRef.current = false;
        setSeed((s) => s + 13);
        setTappedFruits(new Set());
        setFeedback('Soal baru! Yuk hitung!');
      }, advanceDelay);
    } else {
      playBubblePop(240);
      setFeedback('Hitung pelan sekali lagi ya!');
    }
  }

  return (
    <section className="game-clean-stage" aria-label="Hitung dan Pola">
      <div className="game-top-bar">
        <VisualStarMeter count={Math.min(score, 5)} total={5} />
        <div className="chip-row" role="tablist">
          {(
            [
              ['add', 'Tambah (+)'],
              ['sub', 'Kurang (-)'],
              ['pattern', 'Pola']
            ] as Array<[MathQuestionMode, string]>
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              className={`pill-btn touch-safe ${mode === m ? 'is-active' : ''}`}
              onClick={() => switchMode(m)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${mode}-${seed}`}
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.97 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'inherit' }}
        >
          <KittenBuddy3D
            gender={gender}
            size={66}
            mood={feedback.startsWith('Hebat') ? 'cheer' : feedback.startsWith('Hitung') ? 'curious' : 'happy'}
            speech={feedback}
          />

          {mode === 'pattern' ? (
            <div className="math-visual-card">
              {item.patternTokens?.map((tok, i) => (
                <span key={i} className="pattern-token">
                  <TokenShapeSvg token={tok} size={36} />
                </span>
              ))}
              <span className="pattern-token is-blank">?</span>
            </div>
          ) : (
            <div className="math-visual-card">
              <div className="math-dots-group">
                {Array.from({ length: item.a }).map((_, i) => {
                  const k = `a-${i}`;
                  const active = tappedFruits.has(k);
                  return (
                    <motion.button
                      key={k}
                      type="button"
                      onClick={() => tapFruitHelper(k)}
                      whileTap={{ scale: 0.85 }}
                      animate={active ? { scale: 1.18, y: -3 } : { scale: 1, y: 0 }}
                      className="math-fruit-emoji"
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: '2px',
                        cursor: 'pointer',
                        filter: active ? 'drop-shadow(0 3px 4px rgba(0,0,0,0.22))' : undefined
                      }}
                      aria-label={`Hitung benda ${i + 1}`}
                    >
                      {ITEM_EMOJI[item.itemKind]}
                    </motion.button>
                  );
                })}
              </div>
              <strong>{mode === 'add' ? '+' : '−'}</strong>
              <div className="math-dots-group">
                {Array.from({ length: item.b }).map((_, i) => {
                  const k = `b-${i}`;
                  const active = tappedFruits.has(k);
                  return (
                    <motion.button
                      key={k}
                      type="button"
                      onClick={() => tapFruitHelper(k)}
                      whileTap={{ scale: 0.85 }}
                      animate={active ? { scale: 1.18, y: -3 } : { scale: 1, y: 0 }}
                      className={`math-fruit-emoji ${mode === 'sub' ? 'is-crossed' : ''}`}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: '2px',
                        cursor: 'pointer'
                      }}
                      aria-label={`Hitung benda kelompok dua ${i + 1}`}
                    >
                      {ITEM_EMOJI[item.itemKind]}
                    </motion.button>
                  );
                })}
              </div>
              <strong>= ?</strong>
            </div>
          )}

          <div className="syllable-choices-row">
            {item.options.map((opt) => (
              <motion.button
                key={opt}
                type="button"
                className="syllable-pick-btn"
                whileTap={{ scale: 0.92 }}
                onClick={() => handlePick(opt)}
                aria-label={mode === 'pattern' ? TOKEN_LABEL[opt as PatternToken] ?? opt : `Jawaban ${opt}`}
              >
                {mode === 'pattern' ? <TokenShapeSvg token={opt as PatternToken} size={38} /> : opt}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
