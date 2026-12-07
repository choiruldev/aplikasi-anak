import { useEffect, useRef, useState, type JSX, type PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IconSpeaker, TapHintFinger, VisualStarMeter } from '../components/Art.tsx';
import {
  playBubblePop,
  playNote,
  playSuccessChime,
  playVoice,
  preloadVoices,
  speakPhrase,
  stopVoice,
  type VoiceClipId
} from '../lib/audio.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';
import { isColorDiscoveryComplete } from '../lib/toddler.ts';

interface ToddlerColorItem {
  id: string;
  name: string;
  hex: string;
  lightHex: string;
  emoji: string;
  itemTitle: string;
  voiceId: VoiceClipId;
  noteFreq: number;
}

const TODDLER_COLORS: ToddlerColorItem[] = [
  { id: 'merah', name: 'MERAH', hex: '#FF3B30', lightHex: '#FFEBEA', emoji: '🍎', itemTitle: 'Apel', voiceId: 'color-toddler-merah', noteFreq: 261.63 },
  { id: 'kuning', name: 'KUNING', hex: '#F7B731', lightHex: '#FFFBEA', emoji: '🍌', itemTitle: 'Pisang', voiceId: 'color-toddler-kuning', noteFreq: 329.63 },
  { id: 'hijau', name: 'HIJAU', hex: '#34C759', lightHex: '#EAF8EE', emoji: '🐸', itemTitle: 'Katak', voiceId: 'color-toddler-hijau', noteFreq: 392.0 },
  { id: 'biru', name: 'BIRU', hex: '#007AFF', lightHex: '#EBF4FE', emoji: '🐳', itemTitle: 'Paus', voiceId: 'color-toddler-biru', noteFreq: 440.0 },
  { id: 'jingga', name: 'JINGGA', hex: '#FF9500', lightHex: '#FFF4E5', emoji: '🍊', itemTitle: 'Jeruk', voiceId: 'color-toddler-jingga', noteFreq: 293.66 },
  { id: 'ungu', name: 'UNGU', hex: '#AF52DE', lightHex: '#F6EBFB', emoji: '🍇', itemTitle: 'Anggur', voiceId: 'color-toddler-ungu', noteFreq: 523.25 }
];

const MIX_RECIPES = [
  { a: 'merah', b: 'kuning', result: 'jingga', label: 'Merah dan Kuning jadi Jingga!' },
  { a: 'biru', b: 'kuning', result: 'hijau', label: 'Biru dan Kuning jadi Hijau!' },
  { a: 'merah', b: 'biru', result: 'ungu', label: 'Merah dan Biru jadi Ungu!' }
];

function shuffleColors(list: ToddlerColorItem[]): ToddlerColorItem[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildFindChoices(targetIdx: number): ToddlerColorItem[] {
  const target = TODDLER_COLORS[targetIdx % TODDLER_COLORS.length];
  const others = shuffleColors(TODDLER_COLORS.filter((c) => c.id !== target.id)).slice(0, 2);
  return shuffleColors([target, ...others]);
}

export function ColorGarden({
  onComplete
}: {
  onComplete: (stickerId: string) => void;
}): JSX.Element {
  const [mode, setMode] = useState<'explore' | 'find' | 'mix'>('explore');
  const [visitedColors, setVisitedColors] = useState<Set<string>>(() => new Set());
  const [rewarded, setRewarded] = useState(false);
  const [featuredColor, setFeaturedColor] = useState<ToddlerColorItem>(TODDLER_COLORS[0]);
  const [findIdx, setFindIdx] = useState(0);
  const [findChoices, setFindChoices] = useState<ToddlerColorItem[]>(() => buildFindChoices(0));
  const [findScore, setFindScore] = useState(0);
  const [findFeedback, setFindFeedback] = useState<string | null>(null);
  const [mixIdx, setMixIdx] = useState(0);
  const [mixRevealed, setMixRevealed] = useState(false);
  const [mixStep, setMixStep] = useState<{ a: boolean; b: boolean }>({ a: false, b: false });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const findLockedRef = useRef(false);
  const findTimerRef = useRef<number | null>(null);
  const doneTimerRef = useRef<number | null>(null);
  const mixTimerRef = useRef<number | null>(null);

  const targetFind = TODDLER_COLORS[findIdx % TODDLER_COLORS.length];
  const recipe = MIX_RECIPES[mixIdx % MIX_RECIPES.length];

  useEffect(() => {
    preloadVoices(['color-toddler-intro', 'color-toddler-done', ...TODDLER_COLORS.map((c) => c.voiceId)]);
    playVoice('color-toddler-intro', 80);
    return () => {
      if (findTimerRef.current !== null) window.clearTimeout(findTimerRef.current);
      if (doneTimerRef.current !== null) window.clearTimeout(doneTimerRef.current);
      if (mixTimerRef.current !== null) window.clearTimeout(mixTimerRef.current);
      stopVoice();
    };
  }, []);

  function rewardIfNeeded(count: number): void {
    if (isColorDiscoveryComplete(count, 4) && !rewarded) {
      setRewarded(true);
      triggerHaptic('success');
      fireConfetti();
      doneTimerRef.current = window.setTimeout(() => {
        doneTimerRef.current = null;
        playSuccessChime();
        playVoice('color-toddler-done', 200);
        onComplete('sticker-colors');
      }, 450);
    }
  }

  function handleSelectColor(color: ToddlerColorItem): void {
    triggerHaptic('tap');
    playNote(color.noteFreq, 0.45, 0.28);
    playVoice(color.voiceId, 160);
    setFeaturedColor(color);
    setVisitedColors((prev) => {
      const next = new Set(prev);
      next.add(color.id);
      rewardIfNeeded(next.size);
      return next;
    });
  }

  function handleBackdropTouch(e: ReactPointerEvent<HTMLDivElement>): void {
    if ((e.target as HTMLElement).closest('button')) return;
    triggerHaptic('tap');
    playNote(featuredColor.noteFreq, 0.35, 0.2);
  }

  function handleFindPick(picked: ToddlerColorItem): void {
    if (findLockedRef.current) return;
    if (picked.id === targetFind.id) {
      findLockedRef.current = true;
      triggerHaptic('success');
      playSuccessChime();
      fireConfetti({ count: 24 });
      const next = findScore + 1;
      setFindScore(next);
      setFindFeedback(`Betul! ${picked.itemTitle} warna ${targetFind.name.toLowerCase()}!`);
      rewardIfNeeded(next + 1);
      const nextIdx = (findIdx + 1) % TODDLER_COLORS.length;
      findTimerRef.current = window.setTimeout(() => {
        findTimerRef.current = null;
        findLockedRef.current = false;
        setFindFeedback(null);
        setFindIdx(nextIdx);
        setFindChoices(buildFindChoices(nextIdx));
        // Speak the NEW target color after a calm breathing beat as the new cards fade in
        playVoice(TODDLER_COLORS[nextIdx].voiceId, 420);
      }, 1850);
    } else {
      playBubblePop(240);
      setFindFeedback(`Itu warna ${picked.name.toLowerCase()}. Yuk cari ${targetFind.name}!`);
      playVoice(targetFind.voiceId);
    }
  }

  const colorById = (id: string) => TODDLER_COLORS.find((c) => c.id === id) ?? TODDLER_COLORS[0];

  function triggerMixReveal(): void {
    if (mixRevealed) return;
    setMixStep({ a: true, b: true });
    setMixRevealed(true);
    triggerHaptic('success');
    playSuccessChime();
    fireConfetti({ count: 24 });
    speakPhrase(recipe.label);
    rewardIfNeeded(4);
  }

  function tapMixIngredient(which: 'a' | 'b'): void {
    if (mixRevealed) return;
    const col = colorById(which === 'a' ? recipe.a : recipe.b);
    triggerHaptic('tap');
    playNote(col.noteFreq, 0.3, 0.22);
    const nextStep = { ...mixStep, [which]: true };
    setMixStep(nextStep);
    if (nextStep.a && nextStep.b) {
      mixTimerRef.current = window.setTimeout(() => {
        mixTimerRef.current = null;
        triggerMixReveal();
      }, 260);
    } else {
      playVoice(col.voiceId);
    }
  }

  return (
    <section
      ref={containerRef}
      className="game-clean-stage"
      onPointerDown={handleBackdropTouch}
      style={{ backgroundColor: mode === 'explore' ? featuredColor.lightHex : undefined, borderRadius: '20px' }}
      aria-label="Taman Warna"
    >
      <div className="game-top-bar">
        <div className="chip-row" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'explore'}
            className={`pill-btn touch-safe ${mode === 'explore' ? 'is-active' : ''}`}
            onClick={() => {
              if (findTimerRef.current !== null) {
                window.clearTimeout(findTimerRef.current);
                findTimerRef.current = null;
              }
              findLockedRef.current = false;
              stopVoice();
              setMode('explore');
            }}
          >
            Kenal
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'find'}
            className={`pill-btn touch-safe ${mode === 'find' ? 'is-active' : ''}`}
            onClick={() => {
              findLockedRef.current = false;
              setMode('find');
              playVoice(targetFind.voiceId, 320);
            }}
          >
            Cari ({findScore})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'mix'}
            className={`pill-btn touch-safe ${mode === 'mix' ? 'is-active' : ''}`}
            onClick={() => {
              if (findTimerRef.current !== null) {
                window.clearTimeout(findTimerRef.current);
                findTimerRef.current = null;
              }
              findLockedRef.current = false;
              stopVoice();
              setMode('mix');
              setMixRevealed(false);
              setMixStep({ a: false, b: false });
            }}
          >
            Campur
          </button>
        </div>
        <div className="game-top-tools">
          {mode === 'find' && (
            <button
              type="button"
              className="icon-tool-btn"
              onClick={() => playVoice(targetFind.voiceId)}
              aria-label="Dengar warna target"
            >
              <IconSpeaker size={18} />
            </button>
          )}
          <VisualStarMeter count={Math.min(5, visitedColors.size + findScore)} total={5} />
        </div>
      </div>

      {mode === 'explore' && (
        <>
          <motion.div
            key={featuredColor.id}
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            className="color-hero-showcase"
            style={{ borderColor: featuredColor.hex }}
          >
            <span className="word-card-emoji" aria-hidden="true">{featuredColor.emoji}</span>
            <strong style={{ color: featuredColor.hex }}>{featuredColor.name}</strong>
            <span>{featuredColor.itemTitle} {featuredColor.name.toLowerCase()}</span>
          </motion.div>

          <div className="edu-cards-grid">
            {TODDLER_COLORS.map((c, idx) => (
              <motion.button
                key={c.id}
                type="button"
                className="color-big-tile"
                style={{ backgroundColor: c.hex, color: '#ffffff' }}
                whileTap={{ scale: 0.92 }}
                onClick={() => handleSelectColor(c)}
              >
                {visitedColors.size === 0 && idx === 0 && (
                  <span className="tile-tap-guide"><TapHintFinger size={32} /></span>
                )}
                <span style={{ fontSize: '1.8rem' }} aria-hidden="true">{c.emoji}</span>
                <strong>{c.name}</strong>
              </motion.button>
            ))}
          </div>
        </>
      )}

      {mode === 'find' && (
        <AnimatePresence mode="wait">
          <motion.div
            key={`cg-${findScore}-${findIdx}`}
            className="habit-visual-stage"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <h2 className="edu-prompt-title">
              Ketuk benda warna <span style={{ color: targetFind.hex }}>{targetFind.name}</span>!
            </h2>
            {findFeedback && <p className="game-mini-status">{findFeedback}</p>}
            <div className="edu-cards-grid is-three-col">
              {findChoices.map((c) => (
                <motion.button
                  key={c.id}
                  type="button"
                  className="edu-word-card"
                  style={{ backgroundColor: c.lightHex, borderColor: c.hex }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => handleFindPick(c)}
                >
                  <span className="word-card-emoji" aria-hidden="true">{c.emoji}</span>
                  <strong>{c.itemTitle}</strong>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      {mode === 'mix' && (
        <div className="habit-visual-stage">
          <h2 className="edu-prompt-title">
            {mixRevealed ? recipe.label : 'Ketuk kedua warna untuk mencampur!'}
          </h2>
          <div className="mix-equation-row">
            <motion.button
              type="button"
              className="mix-blob"
              style={{ backgroundColor: colorById(recipe.a).hex, border: mixStep.a ? '3px solid #182421' : 'none', cursor: 'pointer' }}
              animate={mixRevealed ? { x: 14, scale: 0.92 } : mixStep.a ? { scale: 1.08 } : { x: 0, scale: 1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => tapMixIngredient('a')}
            >
              {colorById(recipe.a).name}
            </motion.button>
            <strong>+</strong>
            <motion.button
              type="button"
              className="mix-blob"
              style={{ backgroundColor: colorById(recipe.b).hex, border: mixStep.b ? '3px solid #182421' : 'none', cursor: 'pointer' }}
              animate={mixRevealed ? { x: -14, scale: 0.92 } : mixStep.b ? { scale: 1.08 } : { x: 0, scale: 1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => tapMixIngredient('b')}
            >
              {colorById(recipe.b).name}
            </motion.button>
            <strong>=</strong>
            <motion.button
              type="button"
              className="mix-result-btn"
              animate={mixRevealed ? { scale: [0.85, 1.15, 1] } : { scale: 1 }}
              transition={{ type: 'spring', stiffness: 360, damping: 18 }}
              style={{
                backgroundColor: mixRevealed ? colorById(recipe.result).hex : 'var(--ground)',
                color: mixRevealed ? '#ffffff' : 'var(--ink)'
              }}
              onClick={triggerMixReveal}
            >
              {mixRevealed ? colorById(recipe.result).name : 'Campur!'}
            </motion.button>
          </div>
          {mixRevealed && (
            <button
              type="button"
              className="btn-primary-calm"
              onClick={() => {
                setMixRevealed(false);
                setMixStep({ a: false, b: false });
                setMixIdx((i) => (i + 1) % MIX_RECIPES.length);
              }}
            >
              Campuran Berikutnya →
            </button>
          )}
        </div>
      )}
    </section>
  );
}
