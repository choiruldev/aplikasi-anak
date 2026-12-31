import { useEffect, useRef, useState, type JSX } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IconSpeaker, VisualStarMeter } from '../components/Art.tsx';
import { KittenBuddy3D } from '../components/KittenBuddy3D.tsx';
import { playBubblePop, playGentlePop, playSuccessChime, speakPhrase, stopVoice } from '../lib/audio.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';
import type { ChildGender } from '../lib/storage.ts';

type WordCategory = 'Buah' | 'Rumah' | 'Kendaraan';

interface WordCard {
  id: string;
  idLabel: string;
  enLabel: string;
  category: WordCategory;
  tint: string;
  color: string;
  emoji: string;
}

const WORDS: WordCard[] = [
  // Buah (6)
  { id: 'apel', idLabel: 'Apel', enLabel: 'Apple', category: 'Buah', tint: '#FFEAEA', color: '#D94848', emoji: '🍎' },
  { id: 'pisang', idLabel: 'Pisang', enLabel: 'Banana', category: 'Buah', tint: '#FFF8DC', color: '#D98A00', emoji: '🍌' },
  { id: 'jeruk', idLabel: 'Jeruk', enLabel: 'Orange', category: 'Buah', tint: '#FFF1E2', color: '#E07A18', emoji: '🍊' },
  { id: 'semangka', idLabel: 'Semangka', enLabel: 'Watermelon', category: 'Buah', tint: '#E8F7EE', color: '#2B6E4F', emoji: '🍉' },
  { id: 'anggur', idLabel: 'Anggur', enLabel: 'Grapes', category: 'Buah', tint: '#F3EBFF', color: '#8045D9', emoji: '🍇' },
  { id: 'stroberi', idLabel: 'Stroberi', enLabel: 'Strawberry', category: 'Buah', tint: '#FFEAEE', color: '#D8435E', emoji: '🍓' },
  // Rumah (6)
  { id: 'bola', idLabel: 'Bola', enLabel: 'Ball', category: 'Rumah', tint: '#E7F3FF', color: '#2D6CDF', emoji: '⚽' },
  { id: 'buku', idLabel: 'Buku', enLabel: 'Book', category: 'Rumah', tint: '#EAF7EE', color: '#2B6E4F', emoji: '📖' },
  { id: 'gelas', idLabel: 'Gelas', enLabel: 'Cup', category: 'Rumah', tint: '#E6F7FA', color: '#12899C', emoji: '🥛' },
  { id: 'sendok', idLabel: 'Sendok', enLabel: 'Spoon', category: 'Rumah', tint: '#F2F4F7', color: '#53645B', emoji: '🥄' },
  { id: 'bantal', idLabel: 'Bantal', enLabel: 'Pillow', category: 'Rumah', tint: '#F5EEFF', color: '#7E57C2', emoji: '🛏️' },
  { id: 'sepatu', idLabel: 'Sepatu', enLabel: 'Shoes', category: 'Rumah', tint: '#FFF2E6', color: '#D95E32', emoji: '👟' },
  // Kendaraan (6)
  { id: 'mobil', idLabel: 'Mobil', enLabel: 'Car', category: 'Kendaraan', tint: '#FFF0E5', color: '#E07A18', emoji: '🚗' },
  { id: 'sepeda', idLabel: 'Sepeda', enLabel: 'Bicycle', category: 'Kendaraan', tint: '#F2ECFF', color: '#8045D9', emoji: '🚲' },
  { id: 'bus', idLabel: 'Bus', enLabel: 'Bus', category: 'Kendaraan', tint: '#FFF7DB', color: '#C68500', emoji: '🚌' },
  { id: 'kereta', idLabel: 'Kereta', enLabel: 'Train', category: 'Kendaraan', tint: '#E7F5EE', color: '#2B6E4F', emoji: '🚂' },
  { id: 'pesawat', idLabel: 'Pesawat', enLabel: 'Airplane', category: 'Kendaraan', tint: '#E7F3FF', color: '#1982C4', emoji: '✈️' },
  { id: 'kapal', idLabel: 'Kapal', enLabel: 'Boat', category: 'Kendaraan', tint: '#E6F6F9', color: '#12899C', emoji: '⛵' }
];

function shuffleCards<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildWordChoices(target: WordCard): WordCard[] {
  const others = shuffleCards(WORDS.filter((w) => w.category === target.category && w.id !== target.id)).slice(0, 2);
  return shuffleCards([target, ...others]);
}

export function FirstWords({
  gender = 'boy',
  onComplete
}: {
  gender?: ChildGender;
  onComplete: (stickerId: string) => void;
}): JSX.Element {
  const [mode, setMode] = useState<'explore' | 'quiz'>('explore');
  const [category, setCategory] = useState<WordCategory>('Buah');
  const [bilingual, setBilingual] = useState(false);
  const [tappedIds, setTappedIds] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [quizTarget, setQuizTarget] = useState<WordCard>(WORDS[0]);
  const [quizChoices, setQuizChoices] = useState<WordCard[]>(() => buildWordChoices(WORDS[0]));
  const [quizScore, setQuizScore] = useState(0);
  const [quizMsg, setQuizMsg] = useState('Ketuk gambar sesuai kata!');
  const [rewarded, setRewarded] = useState(false);

  const quizLockedRef = useRef(false);
  const quizTimerRef = useRef<number | null>(null);
  const promptTimerRef = useRef<number | null>(null);

  const visibleWords = WORDS.filter((w) => w.category === category);

  useEffect(() => {
    return () => {
      if (quizTimerRef.current !== null) window.clearTimeout(quizTimerRef.current);
      if (promptTimerRef.current !== null) window.clearTimeout(promptTimerRef.current);
      stopVoice();
    };
  }, []);

  function speakCard(w: WordCard, useEnglish = bilingual): void {
    speakPhrase(useEnglish ? w.enLabel : w.idLabel, useEnglish ? 'en-US' : 'id-ID');
  }

  function handleTap(word: WordCard): void {
    triggerHaptic('tap');
    playGentlePop();
    setActiveId(word.id);
    speakCard(word);
    if (!tappedIds.includes(word.id)) {
      const next = [...tappedIds, word.id];
      setTappedIds(next);
      if (next.length >= 6 && !rewarded) {
        setRewarded(true);
        triggerHaptic('success');
        fireConfetti();
        playSuccessChime();
        onComplete('sticker-alphabet');
      }
    }
  }

  function nextQuiz(cat: WordCategory = category, avoidId?: string, useEnglish = bilingual): void {
    if (quizTimerRef.current !== null) {
      window.clearTimeout(quizTimerRef.current);
      quizTimerRef.current = null;
    }
    if (promptTimerRef.current !== null) {
      window.clearTimeout(promptTimerRef.current);
      promptTimerRef.current = null;
    }
    quizLockedRef.current = false;
    const list = WORDS.filter((w) => w.category === cat);
    const eligible = avoidId && list.length > 1 ? list.filter((w) => w.id !== avoidId) : list;
    const chosen = eligible[Math.floor(Math.random() * eligible.length)] ?? WORDS[0];
    setQuizTarget(chosen);
    setQuizChoices(buildWordChoices(chosen));
    setQuizMsg(useEnglish ? `Where is ${chosen.enLabel}?` : `Mana ${chosen.idLabel}?`);
    promptTimerRef.current = window.setTimeout(() => {
      promptTimerRef.current = null;
      speakCard(chosen, useEnglish);
    }, 420);
  }

  function answerQuiz(choice: WordCard): void {
    if (quizLockedRef.current) return;
    if (choice.id === quizTarget.id) {
      quizLockedRef.current = true;
      triggerHaptic('success');
      playSuccessChime();
      fireConfetti({ count: 24 });
      const next = quizScore + 1;
      setQuizScore(next);
      setQuizMsg(bilingual ? `Great! This is ${choice.enLabel}!` : `Hebat! Ini ${choice.idLabel}!`);
      if (next >= 3 && !rewarded) {
        setRewarded(true);
        onComplete('sticker-alphabet');
      }
      quizTimerRef.current = window.setTimeout(() => {
        quizTimerRef.current = null;
        nextQuiz(category, choice.id);
      }, 1900);
    } else {
      playBubblePop(250);
      setQuizMsg(
        bilingual
          ? `That's ${choice.enLabel}. Find ${quizTarget.enLabel}!`
          : `Itu ${choice.idLabel}. Yuk cari ${quizTarget.idLabel}!`
      );
      speakCard(quizTarget);
    }
  }

  return (
    <section className="game-clean-stage" aria-label="Kata Pertama">
      <div className="game-top-bar">
        <div className="chip-row">
          <button
            type="button"
            className={`pill-btn touch-safe ${mode === 'explore' ? 'is-active' : ''}`}
            onClick={() => {
              if (quizTimerRef.current !== null) {
                window.clearTimeout(quizTimerRef.current);
                quizTimerRef.current = null;
              }
              if (promptTimerRef.current !== null) {
                window.clearTimeout(promptTimerRef.current);
                promptTimerRef.current = null;
              }
              quizLockedRef.current = false;
              stopVoice();
              setMode('explore');
            }}
          >
            Kartu (18)
          </button>
          <button
            type="button"
            className={`pill-btn touch-safe ${mode === 'quiz' ? 'is-active' : ''}`}
            onClick={() => {
              setMode('quiz');
              nextQuiz(category);
            }}
          >
            Cari ({quizScore})
          </button>
        </div>

        <div className="game-top-tools">
          <VisualStarMeter count={Math.min(5, tappedIds.length)} total={5} />
          <button
            type="button"
            className={`pill-btn touch-safe ${bilingual ? 'is-active' : ''}`}
            onClick={() => {
              const nextLang = !bilingual;
              setBilingual(nextLang);
              if (mode === 'quiz') {
                setQuizMsg(nextLang ? `Where is ${quizTarget.enLabel}?` : `Mana ${quizTarget.idLabel}?`);
                speakCard(quizTarget, nextLang);
              }
            }}
          >
            {bilingual ? 'EN' : 'ID'}
          </button>
          {mode === 'quiz' && (
            <button type="button" className="icon-tool-btn" onClick={() => speakCard(quizTarget)} aria-label="Ulangi kata">
              <IconSpeaker size={18} />
            </button>
          )}
        </div>
      </div>

      <div className="chip-row" role="tablist" aria-label="Kategori kata">
        {(['Buah', 'Rumah', 'Kendaraan'] as WordCategory[]).map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={category === cat}
            className={`pill-btn touch-safe ${category === cat ? 'is-active' : ''}`}
            onClick={() => {
              setCategory(cat);
              if (mode === 'quiz') nextQuiz(cat);
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {mode === 'explore' ? (
        <div className="edu-cards-grid">
          {visibleWords.map((word) => (
            <motion.button
              key={word.id}
              type="button"
              className={`edu-word-card ${activeId === word.id ? 'is-active' : ''}`}
              style={{ backgroundColor: word.tint }}
              whileTap={{ scale: 0.92 }}
              onClick={() => handleTap(word)}
            >
              <span className="word-card-emoji" aria-hidden="true">{word.emoji}</span>
              <strong style={{ color: word.color }}>{bilingual ? word.enLabel : word.idLabel}</strong>
            </motion.button>
          ))}
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={`fw-${category}-${quizScore}-${quizTarget.id}`}
            className="habit-visual-stage"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <KittenBuddy3D
              gender={gender}
              size={68}
              mood={quizMsg.startsWith('Betul') || quizMsg.startsWith('Great') || quizMsg.startsWith('Hebat') ? 'cheer' : 'curious'}
              speech={quizMsg}
            />
            <div className="edu-cards-grid is-three-col">
              {quizChoices.map((choice) => (
                <motion.button
                  key={choice.id}
                  type="button"
                  className="edu-word-card"
                  style={{ backgroundColor: choice.tint }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => answerQuiz(choice)}
                >
                  <span className="word-card-emoji" aria-hidden="true">{choice.emoji}</span>
                  <strong>{bilingual ? choice.enLabel : choice.idLabel}</strong>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </section>
  );
}
