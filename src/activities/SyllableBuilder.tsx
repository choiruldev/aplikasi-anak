import { useEffect, useMemo, useRef, useState, type JSX } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IconSpeaker, VisualStarMeter } from '../components/Art.tsx';
import { KittenBuddy3D } from '../components/KittenBuddy3D.tsx';
import { playBubblePop, playSuccessChime, speakPhrase, stopVoice } from '../lib/audio.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';
import type { ChildGender } from '../lib/storage.ts';

interface SyllableWord {
  first: string;
  second: string;
  full: string;
  meaning: string;
  emoji: string;
  tint: string;
}

const SYLLABLE_WORDS: SyllableWord[] = [
  { first: 'ba', second: 'ju', full: 'baju', meaning: 'Baju', emoji: '👕', tint: '#E8F3FF' },
  { first: 'bo', second: 'la', full: 'bola', meaning: 'Bola', emoji: '⚽', tint: '#E8F7EE' },
  { first: 'bu', second: 'ku', full: 'buku', meaning: 'Buku', emoji: '📖', tint: '#FFF6E0' },
  { first: 'sa', second: 'pi', full: 'sapi', meaning: 'Sapi', emoji: '🐄', tint: '#EEF6EE' },
  { first: 'to', second: 'pi', full: 'topi', meaning: 'Topi', emoji: '🧢', tint: '#E6F5FA' },
  { first: 'ka', second: 'ki', full: 'kaki', meaning: 'Kaki', emoji: '🦶', tint: '#FFF0E6' },
  { first: 'ro', second: 'ti', full: 'roti', meaning: 'Roti', emoji: '🍞', tint: '#FFF5DC' },
  { first: 'ma', second: 'ta', full: 'mata', meaning: 'Mata', emoji: '👀', tint: '#F2ECFF' },
  { first: 'ku', second: 'da', full: 'kuda', meaning: 'Kuda', emoji: '🐴', tint: '#F8EFE8' },
  { first: 'su', second: 'su', full: 'susu', meaning: 'Susu', emoji: '🥛', tint: '#E8F4FA' },
  { first: 'me', second: 'ja', full: 'meja', meaning: 'Meja', emoji: '🪑', tint: '#FFF1E8' },
  { first: 'ja', second: 'ri', full: 'jari', meaning: 'Jari', emoji: '🖐️', tint: '#FFEFF2' }
];

const EXTRA_PARTS = ['ka', 'ti', 'ro', 'mi', 'lu', 'na', 'po', 'de', 'ga'];

export function SyllableBuilder({
  onComplete,
  gender = 'boy'
}: {
  onComplete: (stickerId: string) => void;
  gender?: ChildGender;
}): JSX.Element {
  const [idx, setIdx] = useState(0);
  const [selectedSecond, setSelectedSecond] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('Pilih suku kata untuk melengkapi kata!');
  const [score, setScore] = useState(0);
  const [rewarded, setRewarded] = useState(false);

  const lockedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const promptTimerRef = useRef<number | null>(null);

  const word = SYLLABLE_WORDS[idx % SYLLABLE_WORDS.length];

  // Always guarantee 3 DISTINCT choices (fixes duplicate-set bug on 'ro-ti', etc.) & shuffled order
  const choices = useMemo(() => {
    const distractors = EXTRA_PARTS.filter((p) => p !== word.second && p !== word.first);
    const d1 = distractors[idx % distractors.length];
    const d2 = distractors[(idx + 3) % distractors.length];
    const list = [word.second, d1, d2];
    // Deterministic-free shuffle per word index
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }, [idx, word.first, word.second]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (promptTimerRef.current !== null) window.clearTimeout(promptTimerRef.current);
      stopVoice();
    };
  }, []);

  useEffect(() => {
    if (promptTimerRef.current !== null) window.clearTimeout(promptTimerRef.current);
    promptTimerRef.current = window.setTimeout(() => {
      promptTimerRef.current = null;
      speakPhrase(word.meaning);
    }, idx === 0 ? 180 : 440);
    return () => {
      if (promptTimerRef.current !== null) {
        window.clearTimeout(promptTimerRef.current);
        promptTimerRef.current = null;
      }
    };
  }, [idx, word.meaning]);

  const pickSyllable = (part: string) => {
    if (lockedRef.current) return;
    setSelectedSecond(part);
    if (part === word.second) {
      lockedRef.current = true;
      triggerHaptic('success');
      playSuccessChime();
      setFeedback(`Hebat! ${word.first} + ${word.second} = ${word.meaning}!`);
      speakPhrase(`${word.first}. ${word.second}. ${word.meaning}!`);
      const next = score + 1;
      setScore(next);
      if (next >= 4 && !rewarded) {
        setRewarded(true);
        fireConfetti();
        onComplete('sticker-alphabet');
      }
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        lockedRef.current = false;
        setSelectedSecond(null);
        setFeedback('Pilih suku kata untuk melengkapi kata!');
        setIdx((p) => (p + 1) % SYLLABLE_WORDS.length);
      }, 2750);
    } else {
      playBubblePop(250);
      setFeedback(`Belum pas! Yuk coba suku kata lain untuk "${word.meaning}"!`);
      speakPhrase(part);
    }
  };

  return (
    <section className="game-clean-stage" aria-label="Suku Kata">
      <div className="game-top-bar">
        <VisualStarMeter count={Math.min(score, 5)} total={5} />
        <button
          type="button"
          className="icon-tool-btn"
          onClick={() => speakPhrase(`${word.meaning}. ${word.first} dan ${word.second}`)}
          aria-label="Dengar kata"
        >
          <IconSpeaker size={18} />
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={word.full}
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.97 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'inherit' }}
        >
          {/* Illustrated picture clue above syllable slots */}
          <div
            className="syllable-clue-card"
            style={{ backgroundColor: word.tint }}
            onClick={() => speakPhrase(word.meaning)}
          >
            <span className="syllable-clue-emoji" aria-hidden="true">{word.emoji}</span>
            <strong>{word.meaning}</strong>
          </div>

          <div className="syllable-slots-row">
            <div className="syllable-box is-filled">{word.first}</div>
            <span className="syllable-plus">+</span>
            <div className={`syllable-box ${selectedSecond === word.second ? 'is-ok' : ''}`}>
              {selectedSecond ?? '?'}
            </div>
            <span className="syllable-plus">=</span>
            <div className="syllable-word-result">
              {selectedSecond === word.second ? word.full : '...'}
            </div>
          </div>

          <KittenBuddy3D
            gender={gender}
            size={66}
            mood={selectedSecond === word.second ? 'cheer' : selectedSecond !== null ? 'curious' : 'happy'}
            speech={feedback}
          />

          <div className="syllable-choices-row">
            {choices.map((part) => (
              <motion.button
                key={part}
                type="button"
                className="syllable-pick-btn"
                whileTap={{ scale: 0.92 }}
                onClick={() => pickSyllable(part)}
              >
                {part}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
