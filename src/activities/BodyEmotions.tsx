import { useEffect, useId, useRef, useState, type JSX } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Sparkles } from 'lucide-react';
import { IconSpeaker, VisualStarMeter } from '../components/Art.tsx';
import { playBubblePop, playGentlePop, playSuccessChime, speakPhrase, stopVoice } from '../lib/audio.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';
import type { ChildGender } from '../lib/storage.ts';

type BodyPartId = 'mata' | 'telinga' | 'hidung' | 'mulut' | 'tangan' | 'kaki';
type EmotionId = 'happy' | 'sad' | 'calm' | 'angry';

const BODY_ORDER: BodyPartId[] = ['mata', 'telinga', 'hidung', 'mulut', 'tangan', 'kaki'];

const BODY_LABELS: Record<BodyPartId, { name: string; say: string; cx: number; cy: number }> = {
  mata: { name: 'Mata', say: 'Mata! Untuk melihat dunia.', cx: 180, cy: 108 },
  telinga: { name: 'Telinga', say: 'Telinga! Untuk mendengar musik.', cx: 180, cy: 114 },
  hidung: { name: 'Hidung', say: 'Hidung! Untuk mencium bunga.', cx: 180, cy: 124 },
  mulut: { name: 'Mulut', say: 'Mulut! Untuk tersenyum dan bicara.', cx: 180, cy: 141 },
  tangan: { name: 'Tangan', say: 'Tangan! Untuk melambai dan memeluk.', cx: 180, cy: 196 },
  kaki: { name: 'Kaki', say: 'Kaki! Untuk berjalan dan melompat.', cx: 180, cy: 268 }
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

const EMOTIONS: Array<{ id: EmotionId; label: string; tint: string; nightTint: string }> = [
  { id: 'happy', label: 'Senang', tint: '#FFF6DE', nightTint: 'rgba(252, 211, 77, 0.14)' },
  { id: 'sad', label: 'Sedih', tint: '#E9F4FF', nightTint: 'rgba(56, 189, 248, 0.14)' },
  { id: 'calm', label: 'Tenang', tint: '#E6F9F0', nightTint: 'rgba(52, 211, 153, 0.14)' },
  { id: 'angry', label: 'Kesal', tint: '#FFECEA', nightTint: 'rgba(251, 113, 133, 0.14)' }
];

const SVG_PIVOT = { transformBox: 'fill-box' as const, transformOrigin: 'center' };

function EmotionFaceClay3D({ id, size = 66 }: { id: EmotionId; size?: number }): JSX.Element {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `em3d-${id}-${rawId}`;

  const orbColors: Record<EmotionId, [string, string, string]> = {
    happy: ['#FFF4B8', '#FFD166', '#E59A17'],
    sad: ['#D8EEFF', '#8CC8FF', '#3A82D4'],
    calm: ['#D3F9E7', '#7AE0B2', '#209E6D'],
    angry: ['#FFD1CC', '#FF857A', '#D9433B']
  };
  const [c0, c1, c2] = orbColors[id];

  return (
    <svg viewBox="0 0 80 80" width={size} height={size} className="pp-emotion-orb-svg" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-orb`} cx="34%" cy="26%" r="72%">
          <stop offset="0%" stopColor={c0} />
          <stop offset="58%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </radialGradient>
        <radialGradient id={`${uid}-blush`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF7A93" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#FF7A93" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft drop shadow */}
      <ellipse cx="40" cy="72" rx="22" ry="5" fill="#0F1E36" opacity="0.14" />

      {/* 3D Clay Orb */}
      <circle cx="40" cy="39" r="30" fill={`url(#${uid}-orb)`} />

      {/* Glossy top-left specular crescent */}
      <ellipse
        cx="29"
        cy="23"
        rx="11"
        ry="5.5"
        fill="#FFFFFF"
        opacity="0.72"
        transform="rotate(-24 29 23)"
      />
      <circle cx="21" cy="31" r="2.6" fill="#FFFFFF" opacity="0.55" />

      {/* Soft rosy blush */}
      <circle cx="23" cy="46" r="7" fill={`url(#${uid}-blush)`} />
      <circle cx="57" cy="46" r="7" fill={`url(#${uid}-blush)`} />

      {id === 'happy' && (
        <>
          <path d="M24 36Q29 29 34 36" stroke="#221F30" strokeWidth="3.6" strokeLinecap="round" fill="none" />
          <path d="M46 36Q51 29 56 36" stroke="#221F30" strokeWidth="3.6" strokeLinecap="round" fill="none" />
          <path d="M27 45Q40 59 53 45Z" fill="#7C2D38" />
          <path d="M33 51Q40 56 47 51Q40 48 33 51Z" fill="#FF8FA3" />
          <path d="M64 16L66 21L71 23L66 25L64 30L62 25L57 23L62 21Z" fill="#FFF3B0" />
        </>
      )}

      {id === 'sad' && (
        <>
          <path d="M23 30L32 27" stroke="#1E3A5F" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M57 30L48 27" stroke="#1E3A5F" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="29" cy="38" r="4.6" fill="#1E293B" />
          <circle cx="51" cy="38" r="4.6" fill="#1E293B" />
          <circle cx="27.4" cy="36.2" r="1.8" fill="#FFFFFF" />
          <circle cx="49.4" cy="36.2" r="1.8" fill="#FFFFFF" />
          <path d="M31 53Q40 45 49 53" stroke="#1E3A5F" strokeWidth="3.4" strokeLinecap="round" fill="none" />
          {/* Glossy teardrop */}
          <path d="M57 44C57 44 62 50 62 53C62 55.8 59.8 58 57 58C54.2 58 52 55.8 52 53C52 50 57 44 57 44Z" fill="#E0F4FF" />
        </>
      )}

      {id === 'calm' && (
        <>
          <path d="M24 38Q29 43 34 38" stroke="#144938" strokeWidth="3.4" strokeLinecap="round" fill="none" />
          <path d="M46 38Q51 43 56 38" stroke="#144938" strokeWidth="3.4" strokeLinecap="round" fill="none" />
          <path d="M33 49Q40 54 47 49" stroke="#144938" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </>
      )}

      {id === 'angry' && (
        <>
          <path d="M22 29L34 34" stroke="#5C1818" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M58 29L46 34" stroke="#5C1818" strokeWidth="3.6" strokeLinecap="round" />
          <circle cx="29" cy="39" r="4.4" fill="#2A1215" />
          <circle cx="51" cy="39" r="4.4" fill="#2A1215" />
          <circle cx="27.5" cy="37.4" r="1.5" fill="#FFFFFF" />
          <circle cx="49.5" cy="37.4" r="1.5" fill="#FFFFFF" />
          <path d="M30 53Q40 46 50 53" stroke="#5C1818" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </>
      )}
    </svg>
  );
}

export function BodyEmotions({
  gender = 'boy',
  nightMode = false,
  onComplete
}: {
  gender?: ChildGender;
  nightMode?: boolean;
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

  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `pp-body-${rawId}`;
  const isGirl = gender === 'girl';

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

  // Petit Planet sky & costume palette synchronized with Boy (Langit Cerah) & Girl (Awan Lavender)
  const skyTop = nightMode ? (isGirl ? '#161430' : '#0D1B36') : isGirl ? '#DFD8FF' : '#B9E6FE';
  const skyBot = nightMode ? (isGirl ? '#2F2760' : '#1E3868') : isGirl ? '#F4F1FF' : '#EFF9FF';
  const hillTop = nightMode ? '#24755C' : isGirl ? '#82DEB8' : '#73DB9F';
  const hillBot = nightMode ? '#134239' : '#249B6B';
  const outfitTop = isGirl ? '#949BFF' : '#58C4F6';
  const outfitMid = isGirl ? '#5B6BF0' : '#0284C7';
  const outfitDark = isGirl ? '#3F4BC4' : '#035E91';
  const shoeTop = isGirl ? '#FFA8CC' : '#FFE08A';
  const shoeMid = isGirl ? '#F472B6' : '#F59E0B';
  const shoeDark = isGirl ? '#BE3A7B' : '#B86A08';

  const activeInfo = activePart ? BODY_LABELS[activePart] : null;

  return (
    <section className="game-clean-stage" aria-label="Tubuh dan Emosi">
      <div className="game-top-bar">
        <VisualStarMeter
          count={tab === 'body' ? Math.min(5, seenParts.length) : Math.min(4, storyScore)}
          total={tab === 'body' ? 5 : 4}
        />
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
        <div className="pp-body-stage-card">
          <p className="game-mini-status">{feedback}</p>

          <div className={`pp-body-diorama-wrap ${nightMode ? 'is-night' : ''}`}>
            {activeInfo && (
              <motion.span
                key={`${activePart}-${partPulseKey}`}
                className="pp-body-active-pill"
                initial={{ opacity: 0, y: -6, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              >
                <Sparkles size={13} />
                {activeInfo.name}
              </motion.span>
            )}

            <svg
              viewBox="0 0 360 330"
              className="pp-body-character-svg"
              role="img"
              aria-label="Karakter 3D Petit Planet interaktif"
            >
              <defs>
                {/* Petit Planet Sky & Ground */}
                <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={skyTop} />
                  <stop offset="100%" stopColor={skyBot} />
                </linearGradient>
                <radialGradient id={`${uid}-hill`} cx="50%" cy="18%" r="76%">
                  <stop offset="0%" stopColor={hillTop} />
                  <stop offset="100%" stopColor={hillBot} />
                </radialGradient>
                <radialGradient id={`${uid}-sun`} cx="34%" cy="28%" r="70%">
                  <stop offset="0%" stopColor="#FFF9D6" />
                  <stop offset="55%" stopColor="#FFD166" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </radialGradient>
                <radialGradient id={`${uid}-cloud`} cx="40%" cy="24%" r="78%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor={nightMode ? '#7C93C4' : '#DCEEFF'} />
                </radialGradient>

                {/* 3D Clay Character Materials */}
                <radialGradient id={`${uid}-skin`} cx="36%" cy="26%" r="74%">
                  <stop offset="0%" stopColor="#FFF4EA" />
                  <stop offset="62%" stopColor="#FDD6BA" />
                  <stop offset="100%" stopColor="#E1A380" />
                </radialGradient>
                <radialGradient id={`${uid}-skin-glow`} cx="36%" cy="26%" r="74%">
                  <stop offset="0%" stopColor="#FFF9D9" />
                  <stop offset="58%" stopColor="#FFE08C" />
                  <stop offset="100%" stopColor="#F0A832" />
                </radialGradient>
                <radialGradient id={`${uid}-hair`} cx="36%" cy="22%" r="76%">
                  <stop offset="0%" stopColor={isGirl ? '#7A5447' : '#654436'} />
                  <stop offset="55%" stopColor={isGirl ? '#4B3128' : '#3E271E'} />
                  <stop offset="100%" stopColor="#23140F" />
                </radialGradient>
                <radialGradient id={`${uid}-outfit`} cx="36%" cy="24%" r="76%">
                  <stop offset="0%" stopColor={outfitTop} />
                  <stop offset="58%" stopColor={outfitMid} />
                  <stop offset="100%" stopColor={outfitDark} />
                </radialGradient>
                <radialGradient id={`${uid}-shoe`} cx="34%" cy="24%" r="74%">
                  <stop offset="0%" stopColor={shoeTop} />
                  <stop offset="58%" stopColor={shoeMid} />
                  <stop offset="100%" stopColor={shoeDark} />
                </radialGradient>
                <radialGradient id={`${uid}-nose`} cx="34%" cy="28%" r="72%">
                  <stop offset="0%" stopColor="#FFC7B2" />
                  <stop offset="60%" stopColor="#F29479" />
                  <stop offset="100%" stopColor="#C9644C" />
                </radialGradient>
                <radialGradient id={`${uid}-blush`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FF88A0" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#FF88A0" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={`${uid}-eye`} cx="50%" cy="72%" r="58%">
                  <stop offset="0%" stopColor={isGirl ? '#625699' : '#3B5C8C'} />
                  <stop offset="58%" stopColor="#172033" />
                  <stop offset="100%" stopColor="#0E1424" />
                </radialGradient>
              </defs>

              {/* 1. Living Petit Planet Sky */}
              <rect width="360" height="330" fill={`url(#${uid}-sky)`} />

              {/* Twinkling Luca Golden Stars */}
              <g className="pp-anim-star" style={{ transformOrigin: '62px 54px' }}>
                <path
                  d="M62 43L64.8 51.2L73 54L64.8 56.8L62 65L59.2 56.8L51 54L59.2 51.2Z"
                  fill="#FFD166"
                  opacity={nightMode ? '0.96' : '0.88'}
                />
              </g>
              {nightMode && (
                <>
                  <circle cx="110" cy="36" r="2.2" fill="#FFF3B0" opacity="0.88" />
                  <circle cx="248" cy="40" r="2.5" fill="#BAE6FD" opacity="0.88" />
                  <circle cx="318" cy="110" r="2" fill="#FFFFFF" opacity="0.7" />
                  <circle cx="42" cy="126" r="1.8" fill="#FDE68A" opacity="0.72" />
                </>
              )}

              {/* 3D Clay Sun or Glowing Crescent Moon */}
              <g className="pp-anim-float-slow">
                <circle cx="302" cy="54" r="23" fill={`url(#${uid}-sun)`} />
                {nightMode ? (
                  <circle cx="311" cy="48" r="19" fill={skyTop} />
                ) : (
                  <ellipse
                    cx="295"
                    cy="46"
                    rx="7"
                    ry="3.6"
                    fill="#FFFFFF"
                    opacity="0.62"
                    transform="rotate(-24 295 46)"
                  />
                )}
              </g>

              {/* Soft Floating 3D Clouds */}
              <g className="pp-anim-cloud" opacity={nightMode ? '0.22' : '0.92'}>
                <ellipse cx="76" cy="96" rx="26" ry="12" fill={`url(#${uid}-cloud)`} />
                <circle cx="64" cy="89" r="13" fill={`url(#${uid}-cloud)`} />
                <circle cx="84" cy="88" r="15" fill={`url(#${uid}-cloud)`} />
              </g>
              <g
                className="pp-anim-cloud"
                style={{ animationDelay: '-3.6s' }}
                opacity={nightMode ? '0.18' : '0.82'}
              >
                <ellipse cx="294" cy="134" rx="22" ry="10" fill={`url(#${uid}-cloud)`} />
                <circle cx="285" cy="128" r="11" fill={`url(#${uid}-cloud)`} />
                <circle cx="301" cy="127" r="12.5" fill={`url(#${uid}-cloud)`} />
              </g>

              {/* 2. Curved Miniature Petit Planet Horizon */}
              <ellipse cx="180" cy="390" rx="250" ry="145" fill={`url(#${uid}-hill)`} />

              {/* Decorative 3D Corner Bushes & Blossoms (Framing the Character) */}
              <circle cx="32" cy="284" r="28" fill={nightMode ? '#1A624E' : '#24A16D'} />
              <circle cx="64" cy="298" r="22" fill={nightMode ? '#217A61' : '#32BA80'} />
              <circle cx="34" cy="276" r="5" fill="#FFD166" />
              <circle cx="328" cy="284" r="28" fill={nightMode ? '#1A624E' : '#24A16D'} />
              <circle cx="296" cy="298" r="22" fill={nightMode ? '#217A61' : '#32BA80'} />
              <circle cx="326" cy="274" r="5" fill="#FF9E8A" />

              {/* Ground Contact Shadow Beneath Chibi Shoes */}
              <ellipse cx="180" cy="296" rx="58" ry="11" fill="#0F1E36" opacity={nightMode ? '0.35' : '0.16'} />

              {/* 3. Living 3D Clay Chibi Character */}
              {/* Feet & 3D Sneakers (kaki) */}
              <motion.g
                key={activePart === 'kaki' ? `foot-${partPulseKey}` : 'foot'}
                animate={activePart === 'kaki' ? { y: [0, -14, 0, -7, 0] } : { y: 0 }}
                transition={{ duration: 0.52, ease: 'easeOut' }}
                style={{ ...SVG_PIVOT, cursor: 'pointer' }}
                role="button"
                tabIndex={0}
                aria-label="Kaki"
                onClick={() => tapBodyPart('kaki')}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && tapBodyPart('kaki')}
              >
                {/* Generous toddler hitbox */}
                <rect x="122" y="238" width="116" height="62" rx="22" fill="transparent" />
                {/* Short cute legs */}
                <rect x="142" y="236" width="24" height="30" rx="12" fill={`url(#${uid}-skin)`} />
                <rect x="194" y="236" width="24" height="30" rx="12" fill={`url(#${uid}-skin)`} />
                {/* Left 3D Sneaker */}
                <ellipse
                  cx="150"
                  cy="279"
                  rx="24"
                  ry="16"
                  fill={activePart === 'kaki' ? `url(#${uid}-skin-glow)` : `url(#${uid}-shoe)`}
                />
                <path d="M128 286Q150 294 172 286" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" fill="none" opacity="0.92" />
                <ellipse cx="143" cy="271" rx="7" ry="3.2" fill="#FFFFFF" opacity="0.58" transform="rotate(-18 143 271)" />
                {/* Right 3D Sneaker */}
                <ellipse
                  cx="210"
                  cy="279"
                  rx="24"
                  ry="16"
                  fill={activePart === 'kaki' ? `url(#${uid}-skin-glow)` : `url(#${uid}-shoe)`}
                />
                <path d="M188 286Q210 294 232 286" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" fill="none" opacity="0.92" />
                <ellipse cx="203" cy="271" rx="7" ry="3.2" fill="#FFFFFF" opacity="0.58" transform="rotate(-18 203 271)" />
              </motion.g>

              {/* Upper Body Group (Gentle Idle Breathing) */}
              <g className="pp-chibi-breathe">
                {/* Arms & Plump 3D Clay Hands (tangan) */}
                <motion.g
                  key={activePart === 'tangan' ? `hand-${partPulseKey}` : 'hand'}
                  animate={activePart === 'tangan' ? { rotate: [0, -14, 14, -8, 0] } : { rotate: 0 }}
                  transition={{ duration: 0.56 }}
                  style={{ ...SVG_PIVOT, cursor: 'pointer' }}
                  role="button"
                  tabIndex={0}
                  aria-label="Tangan"
                  onClick={() => tapBodyPart('tangan')}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && tapBodyPart('tangan')}
                >
                  {/* Generous hitboxes */}
                  <rect x="66" y="166" width="66" height="58" rx="24" fill="transparent" />
                  <rect x="228" y="166" width="66" height="58" rx="24" fill="transparent" />
                  {/* Left Sleeve + 3D Hand */}
                  <g transform="rotate(-18 124 188)">
                    <rect x="92" y="175" width="44" height="28" rx="14" fill={`url(#${uid}-outfit)`} />
                    <circle
                      cx="88"
                      cy="189"
                      r="16"
                      fill={activePart === 'tangan' ? `url(#${uid}-skin-glow)` : `url(#${uid}-skin)`}
                    />
                    <ellipse cx="83" cy="183" rx="5.5" ry="2.8" fill="#FFFFFF" opacity="0.62" transform="rotate(-24 83 183)" />
                  </g>
                  {/* Right Sleeve + 3D Hand */}
                  <g transform="rotate(18 236 188)">
                    <rect x="224" y="175" width="44" height="28" rx="14" fill={`url(#${uid}-outfit)`} />
                    <circle
                      cx="272"
                      cy="189"
                      r="16"
                      fill={activePart === 'tangan' ? `url(#${uid}-skin-glow)` : `url(#${uid}-skin)`}
                    />
                    <ellipse cx="267" cy="183" rx="5.5" ry="2.8" fill="#FFFFFF" opacity="0.62" transform="rotate(-24 267 183)" />
                  </g>
                </motion.g>

                {/* Cozy 3D Sweater / Tunic Torso */}
                {isGirl ? (
                  <path
                    d="M138 172C138 164 222 164 222 172L234 236C236 248 224 256 180 256C136 256 124 248 126 236Z"
                    fill={`url(#${uid}-outfit)`}
                  />
                ) : (
                  <rect x="132" y="166" width="96" height="86" rx="34" fill={`url(#${uid}-outfit)`} />
                )}
                {/* Soft Peter-Pan / Crew Collar */}
                <path
                  d="M156 168Q168 184 180 175Q192 184 204 168"
                  fill="#FFFFFF"
                  opacity="0.92"
                />
                {/* Cute Golden Star Emblem on Chest */}
                <path
                  d="M180 196L183.6 204.2L192.5 205.2L185.8 211.1L187.7 219.8L180 215.2L172.3 219.8L174.2 211.1L167.5 205.2L176.4 204.2Z"
                  fill="#FFD166"
                />
                {/* Soft Neck Ambient Shadow */}
                <ellipse cx="180" cy="171" rx="28" ry="8" fill="#0F1E36" opacity="0.16" />

                {/* Girl Twin Side Hair Puffs (Behind Ears/Head) */}
                {isGirl && (
                  <>
                    <circle cx="104" cy="90" r="24" fill={`url(#${uid}-hair)`} />
                    <circle cx="256" cy="90" r="24" fill={`url(#${uid}-hair)`} />
                    <ellipse cx="97" cy="81" rx="7" ry="3.5" fill="#FFFFFF" opacity="0.22" transform="rotate(-24 97 81)" />
                    <ellipse cx="249" cy="81" rx="7" ry="3.5" fill="#FFFFFF" opacity="0.22" transform="rotate(-24 249 81)" />
                  </>
                )}

                {/* Soft 3D Clay Ears (telinga) */}
                <motion.g
                  key={activePart === 'telinga' ? `ear-${partPulseKey}` : 'ear'}
                  animate={activePart === 'telinga' ? { rotate: [0, -10, 10, -5, 0] } : { rotate: 0 }}
                  transition={{ duration: 0.48 }}
                  style={{ ...SVG_PIVOT, cursor: 'pointer' }}
                  role="button"
                  tabIndex={0}
                  aria-label="Telinga"
                  onClick={() => tapBodyPart('telinga')}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && tapBodyPart('telinga')}
                >
                  <circle cx="109" cy="116" r="24" fill="transparent" />
                  <circle cx="251" cy="116" r="24" fill="transparent" />
                  <circle
                    cx="111"
                    cy="116"
                    r="17"
                    fill={activePart === 'telinga' ? `url(#${uid}-skin-glow)` : `url(#${uid}-skin)`}
                  />
                  <circle cx="113" cy="117" r="8" fill="#E89D82" opacity="0.55" />
                  <circle
                    cx="249"
                    cy="116"
                    r="17"
                    fill={activePart === 'telinga' ? `url(#${uid}-skin-glow)` : `url(#${uid}-skin)`}
                  />
                  <circle cx="247" cy="117" r="8" fill="#E89D82" opacity="0.55" />
                </motion.g>

                {/* Plump 3D Clay Head */}
                <ellipse cx="180" cy="110" rx="68" ry="62" fill={`url(#${uid}-skin)`} />
                {/* Soft 3D Cheek Specular Sheen */}
                <ellipse cx="152" cy="76" rx="18" ry="7" fill="#FFFFFF" opacity="0.34" transform="rotate(-14 152 76)" />

                {/* Sculpted 3D Clay Hair Cap */}
                <path
                  d="M111 104C112 52 146 38 180 38C214 38 248 52 249 104C236 78 214 68 192 75C180 62 152 64 134 80C124 88 117 95 111 104Z"
                  fill={`url(#${uid}-hair)`}
                />
                {/* Boy Cute Top Tuft OR Girl Golden Honey Hair Clips */}
                {!isGirl ? (
                  <path
                    d="M174 42C176 24 196 22 198 36C190 34 185 38 184 44Z"
                    fill={`url(#${uid}-hair)`}
                  />
                ) : (
                  <>
                    <rect x="115" y="75" width="16" height="7" rx="3.5" fill="#FFD166" transform="rotate(-28 123 78)" />
                    <rect x="229" y="75" width="16" height="7" rx="3.5" fill="#FFD166" transform="rotate(28 237 78)" />
                  </>
                )}
                {/* Soft Hair Specular Highlight */}
                <path
                  d="M142 57Q164 46 188 52"
                  stroke="#FFFFFF"
                  strokeWidth="5"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.22"
                />

                {/* Soft Rosy Blush Cheeks */}
                <ellipse cx="136" cy="128" rx="14" ry="9" fill={`url(#${uid}-blush)`} />
                <ellipse cx="224" cy="128" rx="14" ry="9" fill={`url(#${uid}-blush)`} />

                {/* Glossy Petit Planet 3D Eyes (mata) */}
                <motion.g
                  key={activePart === 'mata' ? `eye-${partPulseKey}` : 'eye'}
                  animate={activePart === 'mata' ? { scaleY: [1, 0.12, 1, 0.16, 1] } : { scaleY: 1 }}
                  transition={{ duration: 0.52 }}
                  style={{ ...SVG_PIVOT, cursor: 'pointer' }}
                  role="button"
                  tabIndex={0}
                  aria-label="Mata"
                  onClick={() => tapBodyPart('mata')}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && tapBodyPart('mata')}
                >
                  <circle cx="152" cy="110" r="24" fill="transparent" />
                  <circle cx="208" cy="110" r="24" fill="transparent" />
                  {/* Soft eyebrows */}
                  <path d="M142 90Q152 85 161 90" stroke="#5A3E32" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.72" />
                  <path d="M199 90Q208 85 218 90" stroke="#5A3E32" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.72" />
                  {/* Eye glow ring when active */}
                  {activePart === 'mata' && (
                    <>
                      <circle cx="152" cy="110" r="17" fill="#FFE89E" opacity="0.55" />
                      <circle cx="208" cy="110" r="17" fill="#FFE89E" opacity="0.55" />
                    </>
                  )}
                  {/* Left Glossy 3D Eye */}
                  <ellipse cx="152" cy="110" rx="12" ry="13.5" fill={`url(#${uid}-eye)`} />
                  <circle cx="147.5" cy="104.5" r="4.8" fill="#FFFFFF" />
                  <circle cx="156.5" cy="115" r="2" fill="#FFFFFF" opacity="0.88" />
                  {/* Right Glossy 3D Eye */}
                  <ellipse cx="208" cy="110" rx="12" ry="13.5" fill={`url(#${uid}-eye)`} />
                  <circle cx="203.5" cy="104.5" r="4.8" fill="#FFFFFF" />
                  <circle cx="212.5" cy="115" r="2" fill="#FFFFFF" opacity="0.88" />
                </motion.g>

                {/* Cute 3D Clay Button Nose (hidung) */}
                <motion.g
                  key={activePart === 'hidung' ? `nose-${partPulseKey}` : 'nose'}
                  animate={activePart === 'hidung' ? { scale: [1, 1.44, 0.9, 1] } : { scale: 1 }}
                  transition={{ duration: 0.42 }}
                  style={{ ...SVG_PIVOT, cursor: 'pointer' }}
                  role="button"
                  tabIndex={0}
                  aria-label="Hidung"
                  onClick={() => tapBodyPart('hidung')}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && tapBodyPart('hidung')}
                >
                  <circle cx="180" cy="124" r="18" fill="transparent" />
                  <ellipse
                    cx="180"
                    cy="124"
                    rx="8.5"
                    ry="6.4"
                    fill={activePart === 'hidung' ? `url(#${uid}-skin-glow)` : `url(#${uid}-nose)`}
                  />
                  <ellipse cx="177.5" cy="121.8" rx="3" ry="1.7" fill="#FFFFFF" opacity="0.65" />
                </motion.g>

                {/* Expressive 3D Smile (mulut) */}
                <motion.g
                  key={activePart === 'mulut' ? `mouth-${partPulseKey}` : 'mouth'}
                  animate={activePart === 'mulut' ? { scale: [1, 1.26, 1] } : { scale: 1 }}
                  transition={{ duration: 0.44 }}
                  style={{ ...SVG_PIVOT, cursor: 'pointer' }}
                  role="button"
                  tabIndex={0}
                  aria-label="Mulut"
                  onClick={() => tapBodyPart('mulut')}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && tapBodyPart('mulut')}
                >
                  <rect x="148" y="130" width="64" height="30" rx="15" fill="transparent" />
                  {activePart === 'mulut' ? (
                    <>
                      <path d="M164 137Q180 156 196 137Z" fill="#7D2D3B" />
                      <path d="M172 145Q180 152 188 145Q180 142 172 145Z" fill="#FF8FA3" />
                    </>
                  ) : (
                    <path
                      d="M166 139Q180 151 194 139"
                      stroke="#7D3B3F"
                      strokeWidth="4.6"
                      strokeLinecap="round"
                      fill="none"
                    />
                  )}
                </motion.g>
              </g>

              {/* Soft Tap Sparkle Ripple Ring */}
              {activeInfo && (
                <motion.circle
                  key={`ring-${activePart}-${partPulseKey}`}
                  cx={activeInfo.cx}
                  cy={activeInfo.cy}
                  r="20"
                  fill="none"
                  stroke="#FFD166"
                  strokeWidth="4"
                  initial={{ scale: 0.5, opacity: 0.95 }}
                  animate={{ scale: 2.3, opacity: 0 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  style={{ ...SVG_PIVOT, pointerEvents: 'none' }}
                />
              )}
            </svg>
          </div>

          {/* Quick-Tap Body Part Pills (Accessible for Parents & Toddlers) */}
          <div className="pp-body-parts-bar" role="group" aria-label="Pilih bagian tubuh">
            {BODY_ORDER.map((part) => {
              const seen = seenParts.includes(part);
              const isCurrent = activePart === part;
              return (
                <button
                  key={part}
                  type="button"
                  className={`pp-body-part-chip ${isCurrent ? 'is-current' : ''} ${seen ? 'is-seen' : ''}`}
                  onClick={() => tapBodyPart(part)}
                >
                  <span>{BODY_LABELS[part].name}</span>
                  {seen && <Check size={13} strokeWidth={3} />}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={story.id}
            className="pp-body-stage-card"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <button
              type="button"
              className="story-prompt-card pp-emotion-story-card"
              onClick={() => speakPhrase(story.scene)}
            >
              <p>{story.scene}</p>
            </button>
            <p className="game-mini-status">{feedback}</p>
            <div className="edu-cards-grid">
              {EMOTIONS.map((em) => (
                <motion.button
                  key={em.id}
                  type="button"
                  className="edu-word-card pp-emotion-card"
                  style={{ backgroundColor: nightMode ? em.nightTint : em.tint }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => answerEmotion(em.id)}
                >
                  <EmotionFaceClay3D id={em.id} size={68} />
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
