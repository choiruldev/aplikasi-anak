import { useEffect, useRef, useState, type JSX } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IconSpeaker, VisualStarMeter } from '../components/Art.tsx';
import { playBubblePop, playGentlePop, playSuccessChime, speakPhrase, stopVoice } from '../lib/audio.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';

type BodyPartId = 'mata' | 'hidung' | 'mulut' | 'telinga' | 'tangan' | 'kaki';
type EmotionId = 'happy' | 'sad' | 'calm' | 'angry';

const BODY_LABELS: Record<BodyPartId, { name: string; say: string }> = {
  mata: { name: 'Mata', say: 'Mata! Untuk melihat dunia.' },
  telinga: { name: 'Telinga', say: 'Telinga! Untuk mendengar musik.' },
  hidung: { name: 'Hidung', say: 'Hidung! Untuk mencium bunga.' },
  mulut: { name: 'Mulut', say: 'Mulut! Untuk tersenyum dan bicara.' },
  tangan: { name: 'Tangan', say: 'Tangan! Untuk melambai dan memeluk.' },
  kaki: { name: 'Kaki', say: 'Kaki! Untuk berjalan dan melompat.' }
};

interface EmotionStory {
  id: string;
  scene: string;
  answer: EmotionId;
}

const STORIES: EmotionStory[] = [
  { id: 's1', scene: 'Dapat kado mainan baru! Perasaannya...', answer: 'happy' },
  { id: 's2', scene: 'Balon terbang lepas ke langit... Perasaannya...', answer: 'sad' },
  { id: 's3', scene: 'Dipeluk hangat Ayah dan Bunda. Perasaannya...', answer: 'calm' },
  { id: 's4', scene: 'Menara balok jatuh kena senggol! Perasaannya...', answer: 'angry' },
  { id: 's5', scene: 'Main ayunan bersama teman di taman! Perasaannya...', answer: 'happy' },
  { id: 's6', scene: 'Es krim kesukaan terjatuh ke lantai... Perasaannya...', answer: 'sad' }
];

const EMOTIONS: Array<{ id: EmotionId; label: string; bg: string }> = [
  { id: 'happy', label: 'Senang', bg: '#FFF4D6' },
  { id: 'sad', label: 'Sedih', bg: '#E6F1FF' },
  { id: 'calm', label: 'Tenang', bg: '#E6F6EC' },
  { id: 'angry', label: 'Kesal', bg: '#FFEAE8' }
];

const SVG_PIVOT = { transformBox: 'fill-box' as const, transformOrigin: 'center' };

function EmotionFaceSvg({ id, size = 56 }: { id: EmotionId; size?: number }): JSX.Element {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <circle
        cx="32"
        cy="32"
        r="25"
        fill={id === 'happy' ? '#FFD166' : id === 'sad' ? '#9BC9FF' : id === 'calm' ? '#9EE2BF' : '#FFA69E'}
        stroke="#182421"
        strokeWidth="2.5"
      />
      {id === 'angry' ? (
        <>
          <path d="M19 23L27 27M45 23L37 27" stroke="#182421" strokeWidth="3" strokeLinecap="round" />
          <circle cx="24" cy="30" r="2.6" fill="#182421" />
          <circle cx="40" cy="30" r="2.6" fill="#182421" />
          <path d="M23 44C27 39 37 39 41 44" stroke="#182421" strokeWidth="3" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <circle cx="23" cy="27" r="3" fill="#182421" />
          <circle cx="41" cy="27" r="3" fill="#182421" />
          {id === 'happy' && <path d="M21 37C25 45 39 45 43 37" stroke="#182421" strokeWidth="3" strokeLinecap="round" fill="none" />}
          {id === 'sad' && <path d="M22 44C26 38 38 38 42 44" stroke="#182421" strokeWidth="3" strokeLinecap="round" fill="none" />}
          {id === 'calm' && <line x1="24" y1="40" x2="40" y2="40" stroke="#182421" strokeWidth="3" strokeLinecap="round" />}
        </>
      )}
    </svg>
  );
}

export function BodyEmotions({
  onComplete
}: {
  onComplete: (stickerId: string) => void;
}): JSX.Element {
  const [tab, setTab] = useState<'body' | 'emotions'>('body');
  const [activePart, setActivePart] = useState<BodyPartId | null>(null);
  const [partPulseKey, setPartPulseKey] = useState(0);
  const [seenParts, setSeenParts] = useState<BodyPartId[]>([]);
  const [storyIdx, setStoryIdx] = useState(0);
  const [storyScore, setStoryScore] = useState(0);
  const [feedback, setFeedback] = useState('Ketuk bagian tubuh si kecil!');
  const [rewarded, setRewarded] = useState(false);

  const lockedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const promptTimerRef = useRef<number | null>(null);

  const story = STORIES[storyIdx % STORIES.length];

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
    if (tab === 'emotions') {
      promptTimerRef.current = window.setTimeout(() => {
        promptTimerRef.current = null;
        speakPhrase(story.scene);
      }, 420);
    }
    return () => {
      if (promptTimerRef.current !== null) {
        window.clearTimeout(promptTimerRef.current);
        promptTimerRef.current = null;
      }
    };
  }, [tab, storyIdx, story.scene]);

  function tapBodyPart(part: BodyPartId): void {
    triggerHaptic('tap');
    playGentlePop();
    setActivePart(part);
    setPartPulseKey((k) => k + 1);
    setFeedback(BODY_LABELS[part].say);
    speakPhrase(BODY_LABELS[part].say);
    setSeenParts((prev) => {
      const next = prev.includes(part) ? prev : [...prev, part];
      if (next.length >= 5 && !rewarded) {
        setRewarded(true);
        triggerHaptic('success');
        playSuccessChime();
        fireConfetti();
        onComplete('sticker-peekaboo');
      }
      return next;
    });
  }

  function answerEmotion(picked: EmotionId): void {
    if (lockedRef.current) return;
    if (picked === story.answer) {
      lockedRef.current = true;
      triggerHaptic('success');
      playSuccessChime();
      fireConfetti({ count: 28 });
      const label = EMOTIONS.find((e) => e.id === picked)?.label ?? '';
      setFeedback(`Betul! Ekspresi ${label}!`);
      speakPhrase(`Betul, ${label}!`);
      const next = storyScore + 1;
      setStoryScore(next);
      if (next >= 3 && !rewarded) {
        setRewarded(true);
        onComplete('sticker-peekaboo');
      }
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        lockedRef.current = false;
        setFeedback('Pilih ekspresi yang cocok!');
        setStoryIdx((i) => (i + 1) % STORIES.length);
      }, 2200);
    } else {
      playBubblePop(250);
      setFeedback('Yuk coba ekspresi satu lagi!');
    }
  }

  return (
    <section className="game-clean-stage" aria-label="Tubuh dan Emosi">
      <div className="game-top-bar">
        <VisualStarMeter count={tab === 'body' ? Math.min(5, seenParts.length) : Math.min(4, storyScore)} total={tab === 'body' ? 5 : 4} />
        <div className="game-top-tools">
          <div className="chip-row" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'body'}
              className={`pill-btn touch-safe ${tab === 'body' ? 'is-active' : ''}`}
              onClick={() => {
                if (timerRef.current !== null) {
                  window.clearTimeout(timerRef.current);
                  timerRef.current = null;
                }
                stopVoice();
                lockedRef.current = false;
                setTab('body');
                setFeedback('Ketuk mata, telinga, tangan, atau kaki!');
              }}
            >
              Tubuhku
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'emotions'}
              className={`pill-btn touch-safe ${tab === 'emotions' ? 'is-active' : ''}`}
              onClick={() => {
                lockedRef.current = false;
                setTab('emotions');
                setFeedback('Pilih ekspresi yang cocok!');
              }}
            >
              Cerita Emosi
            </button>
          </div>
          {tab === 'emotions' && (
            <button
              type="button"
              className="icon-tool-btn"
              onClick={() => speakPhrase(story.scene)}
              aria-label="Dengar cerita"
            >
              <IconSpeaker size={18} />
            </button>
          )}
        </div>
      </div>

      {tab === 'body' ? (
        <div className="habit-visual-stage">
          <p className="game-mini-status">{feedback}</p>
          <svg viewBox="0 0 280 280" className="body-character-svg" role="img" aria-label="Karakter anak interaktif">
            <rect width="280" height="280" rx="24" fill="#F2F9F4" />
            {/* Shirt & Body */}
            <rect x="96" y="136" width="88" height="74" rx="26" fill="#2B6E4F" />
            {/* Ears (wiggle on tap) */}
            <motion.g
              key={activePart === 'telinga' ? `ear-${partPulseKey}` : 'ear'}
              animate={activePart === 'telinga' ? { rotate: [0, -8, 8, -4, 0] } : { rotate: 0 }}
              transition={{ duration: 0.45 }}
              style={{ ...SVG_PIVOT, cursor: 'pointer' }}
              role="button"
              tabIndex={0}
              aria-label="Telinga"
              onClick={() => tapBodyPart('telinga')}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && tapBodyPart('telinga')}
            >
              <circle cx="78" cy="84" r="22" fill="transparent" />
              <circle cx="202" cy="84" r="22" fill="transparent" />
              <circle cx="78" cy="84" r="16" fill={activePart === 'telinga' ? '#F7B731' : '#FBD3B6'} stroke="#182421" strokeWidth="3" />
              <circle cx="202" cy="84" r="16" fill={activePart === 'telinga' ? '#F7B731' : '#FBD3B6'} stroke="#182421" strokeWidth="3" />
            </motion.g>
            {/* Head */}
            <circle cx="140" cy="84" r="56" fill="#FBD3B6" stroke="#182421" strokeWidth="3.5" />
            {/* Hair */}
            <path d="M88 72C94 34 186 34 192 72C170 52 110 52 88 72Z" fill="#2B2420" />
            {/* Eyes (playful blink on tap) */}
            <motion.g
              key={activePart === 'mata' ? `eye-${partPulseKey}` : 'eye'}
              animate={activePart === 'mata' ? { scaleY: [1, 0.15, 1, 0.2, 1] } : { scaleY: 1 }}
              transition={{ duration: 0.5 }}
              style={{ ...SVG_PIVOT, cursor: 'pointer' }}
              role="button"
              tabIndex={0}
              aria-label="Mata"
              onClick={() => tapBodyPart('mata')}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && tapBodyPart('mata')}
            >
              <circle cx="118" cy="80" r="19" fill="transparent" />
              <circle cx="162" cy="80" r="19" fill="transparent" />
              <circle cx="118" cy="80" r="14" fill={activePart === 'mata' ? '#FFF2B2' : '#FFFFFF'} stroke="#182421" strokeWidth="3" />
              <circle cx="162" cy="80" r="14" fill={activePart === 'mata' ? '#FFF2B2' : '#FFFFFF'} stroke="#182421" strokeWidth="3" />
              <circle cx="118" cy="80" r="5" fill="#182421" />
              <circle cx="162" cy="80" r="5" fill="#182421" />
              <circle cx="116" cy="78" r="1.8" fill="#FFFFFF" />
              <circle cx="160" cy="78" r="1.8" fill="#FFFFFF" />
            </motion.g>
            {/* Nose (boop bounce on tap with generous invisible hitbox) */}
            <motion.g
              key={activePart === 'hidung' ? `nose-${partPulseKey}` : 'nose'}
              animate={activePart === 'hidung' ? { scale: [1, 1.38, 0.92, 1] } : { scale: 1 }}
              transition={{ duration: 0.4 }}
              style={{ ...SVG_PIVOT, cursor: 'pointer' }}
              role="button"
              tabIndex={0}
              aria-label="Hidung"
              onClick={() => tapBodyPart('hidung')}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && tapBodyPart('hidung')}
            >
              <circle cx="140" cy="96" r="16" fill="transparent" />
              <circle cx="140" cy="96" r="9" fill={activePart === 'hidung' ? '#F7B731' : '#F2A384'} stroke="#182421" strokeWidth="2.5" />
            </motion.g>
            {/* Mouth (happy smile pop on tap with wide toddler-friendly hitbox) */}
            <motion.g
              key={activePart === 'mulut' ? `mouth-${partPulseKey}` : 'mouth'}
              animate={activePart === 'mulut' ? { scale: [1, 1.28, 1] } : { scale: 1 }}
              transition={{ duration: 0.42 }}
              style={{ ...SVG_PIVOT, cursor: 'pointer' }}
              role="button"
              tabIndex={0}
              aria-label="Mulut"
              onClick={() => tapBodyPart('mulut')}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && tapBodyPart('mulut')}
            >
              <rect x="112" y="106" width="56" height="28" rx="14" fill="transparent" />
              <path
                d="M122 114C130 126 150 126 158 114"
                stroke={activePart === 'mulut' ? '#D8435E' : '#182421'}
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
            </motion.g>
            {/* Hands (cheerful wave on tap) */}
            <motion.g
              key={activePart === 'tangan' ? `hand-${partPulseKey}` : 'hand'}
              animate={activePart === 'tangan' ? { rotate: [0, -14, 14, -8, 0] } : { rotate: 0 }}
              transition={{ duration: 0.55 }}
              style={{ ...SVG_PIVOT, cursor: 'pointer' }}
              role="button"
              tabIndex={0}
              aria-label="Tangan"
              onClick={() => tapBodyPart('tangan')}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && tapBodyPart('tangan')}
            >
              <rect x="46" y="146" width="52" height="26" rx="13" fill={activePart === 'tangan' ? '#F7B731' : '#FBD3B6'} stroke="#182421" strokeWidth="3" />
              <rect x="182" y="146" width="52" height="26" rx="13" fill={activePart === 'tangan' ? '#F7B731' : '#FBD3B6'} stroke="#182421" strokeWidth="3" />
            </motion.g>
            {/* Feet (happy hop on tap) */}
            <motion.g
              key={activePart === 'kaki' ? `foot-${partPulseKey}` : 'foot'}
              animate={activePart === 'kaki' ? { y: [0, -10, 0, -6, 0] } : { y: 0 }}
              transition={{ duration: 0.5 }}
              style={{ ...SVG_PIVOT, cursor: 'pointer' }}
              role="button"
              tabIndex={0}
              aria-label="Kaki"
              onClick={() => tapBodyPart('kaki')}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && tapBodyPart('kaki')}
            >
              <rect x="102" y="206" width="30" height="52" rx="14" fill={activePart === 'kaki' ? '#F7B731' : '#E07A18'} stroke="#182421" strokeWidth="3" />
              <rect x="148" y="206" width="30" height="52" rx="14" fill={activePart === 'kaki' ? '#F7B731' : '#E07A18'} stroke="#182421" strokeWidth="3" />
            </motion.g>
          </svg>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={story.id}
            className="habit-visual-stage"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <div className="story-prompt-card" onClick={() => speakPhrase(story.scene)} style={{ cursor: 'pointer' }}>
              <p>{story.scene}</p>
            </div>
            <p className="game-mini-status">{feedback}</p>
            <div className="edu-cards-grid">
              {EMOTIONS.map((em) => (
                <motion.button
                  key={em.id}
                  type="button"
                  className="edu-word-card"
                  style={{ backgroundColor: em.bg }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => answerEmotion(em.id)}
                >
                  <EmotionFaceSvg id={em.id} size={58} />
                  <strong>{em.label}</strong>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </section>
  );
}
