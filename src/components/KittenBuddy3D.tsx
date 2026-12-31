import { useEffect, useId, useRef, useState, type JSX } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  playBubblePop,
  playGiggleFlutter,
  playRealAnimalSfx,
  playSuccessChime
} from '../lib/audio.ts';
import { triggerHaptic } from '../lib/confetti.ts';
import type { ChildGender } from '../lib/storage.ts';

export type KittenMood =
  | 'idle'
  | 'wave'
  | 'happy'
  | 'cheer'
  | 'curious'
  | 'sleep'
  | 'tickle'
  | 'eat'
  | 'bath'
  | 'dance';

export type KittenTouchZone = 'head' | 'belly' | 'paw' | 'feet';

interface Props {
  mood?: KittenMood;
  /** Rendered height in pixels (width auto-scales proportionally to 0.76 * height for full-body standing pose). */
  size?: number;
  gender?: ChildGender;
  speech?: string;
  interactive?: boolean;
  /** 'full' enables multi-zone touch (head, belly, paws, feet like Talking Tom) and larger floating reactions. */
  variant?: 'mini' | 'full';
  onZoneTap?: (zone: KittenTouchZone) => void;
  className?: string;
}

const SPRING_BOUNCY = { type: 'spring' as const, stiffness: 320, damping: 16 };

/**
 * Full-Body Standing 2.5D/3D Clay Baby Kitten Mascot ("Miko") — inspired by My Talking Tom
 * blended with Petit Planet's soft 3D clay toy aesthetic.
 * Upright full body: big baby-schema head, expressive ears, round ticklish tummy,
 * two waving arms with pink paw pads, two sturdy standing legs & paws, and swishing tail.
 * 100% GPU-composited transforms & opacity for smooth 60fps mobile performance.
 */
export function KittenBuddy3D({
  mood = 'idle',
  size = 86,
  gender = 'boy',
  speech,
  interactive = true,
  variant = 'mini',
  onZoneTap,
  className = ''
}: Props): JSX.Element {
  const [tapTick, setTapTick] = useState(0);
  const [localMood, setLocalMood] = useState<KittenMood | null>(null);
  const [floatingBadge, setFloatingBadge] = useState('✨💛');
  const resetTimerRef = useRef<number | null>(null);

  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `kitfull-${rawId}`;
  const isGirl = gender === 'girl';
  const isFull = variant === 'full';

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  const effectiveMood: KittenMood = localMood ?? mood;
  const collarTop = isGirl ? '#A5B4FC' : '#58C4F6';
  const collarBot = isGirl ? '#5B6BF0' : '#0284C7';

  function triggerZone(zone: KittenTouchZone): void {
    if (!interactive) return;
    if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);

    triggerHaptic(zone === 'feet' ? 'success' : 'tap');
    setTapTick((t) => t + 1);

    if (zone === 'head') {
      setLocalMood('happy');
      setFloatingBadge('💛✨');
      playRealAnimalSfx('cat');
    } else if (zone === 'belly') {
      setLocalMood('tickle');
      setFloatingBadge('😆✨');
      playGiggleFlutter();
    } else if (zone === 'paw') {
      setLocalMood('wave');
      setFloatingBadge('👋⭐');
      playBubblePop(540);
    } else {
      setLocalMood('cheer');
      setFloatingBadge('🚀✨');
      playSuccessChime();
    }

    onZoneTap?.(zone);

    resetTimerRef.current = window.setTimeout(() => {
      resetTimerRef.current = null;
      setLocalMood(null);
    }, 1050);
  }

  const isJumping = effectiveMood === 'cheer';
  const isTickled = effectiveMood === 'tickle';
  const isDancing = effectiveMood === 'dance';
  const isEating = effectiveMood === 'eat';
  const isBathing = effectiveMood === 'bath';
  const isHappyEyes =
    effectiveMood === 'happy' ||
    effectiveMood === 'cheer' ||
    effectiveMood === 'dance' ||
    effectiveMood === 'eat';
  const isSleeping = effectiveMood === 'sleep';
  const isCurious = effectiveMood === 'curious';
  const isWaving = effectiveMood === 'wave' || effectiveMood === 'cheer' || effectiveMood === 'dance';

  // Full-body upright aspect ratio: viewBox 200 x 264 -> width = size * 0.76
  const svgHeight = size;
  const svgWidth = Math.round(size * 0.76);

  const bodyMotion = isJumping
    ? { y: [0, -18, 0, -8, 0], scaleY: [1, 1.07, 0.93, 1.03, 1], rotate: 0 }
    : isTickled
      ? { rotate: [0, -6, 6, -5, 5, 0], scaleX: [1, 1.04, 0.97, 1.03, 1], y: [0, -4, 0] }
      : isDancing
        ? { rotate: [-5, 5, -5, 5, 0], y: [0, -10, 0, -10, 0], scaleY: [1, 1.04, 0.96, 1.04, 1] }
        : isEating
          ? { y: [0, -3, 0, -3, 0], scaleY: [1, 1.02, 0.99, 1.02, 1], rotate: 0 }
          : isCurious
            ? { rotate: [0, -5, -5, 0], y: 0 }
            : { y: 0, rotate: 0, scaleY: 1, scaleX: 1 };

  const bodyTransition =
    isJumping || isTickled || isDancing || isEating
      ? {
          duration: isDancing ? 1.15 : 0.75,
          ease: 'easeInOut' as const,
          repeat: isDancing ? Infinity : 0
        }
      : SPRING_BOUNCY;

  const svgContent = (
    <svg
      viewBox="0 0 200 264"
      width={svgWidth}
      height={svgHeight}
      className="pp-kitten-svg"
      aria-hidden="true"
    >
      <defs>
        {/* Warm Milky-Apricot 3D Clay Fur */}
        <radialGradient id={`${uid}-fur`} cx="35%" cy="24%" r="76%">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="56%" stopColor="#FFE6C7" />
          <stop offset="100%" stopColor="#E4A774" />
        </radialGradient>
        {/* Soft Apricot-Orange Calico Patch */}
        <radialGradient id={`${uid}-patch`} cx="38%" cy="28%" r="74%">
          <stop offset="0%" stopColor="#FFBE82" />
          <stop offset="65%" stopColor="#F08A4B" />
          <stop offset="100%" stopColor="#C86126" />
        </radialGradient>
        {/* Soft Cream Tummy */}
        <radialGradient id={`${uid}-belly`} cx="40%" cy="24%" r="76%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#FFF6EA" />
          <stop offset="100%" stopColor="#F6DEC2" />
        </radialGradient>
        {/* Rosy Blush */}
        <radialGradient id={`${uid}-blush`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF85A1" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#FF85A1" stopOpacity="0" />
        </radialGradient>
        {/* Glossy Big Baby-Kitten Eyes */}
        <radialGradient id={`${uid}-eye`} cx="50%" cy="74%" r="58%">
          <stop offset="0%" stopColor={isGirl ? '#6D5BB0' : '#3B6DA6'} />
          <stop offset="56%" stopColor="#162033" />
          <stop offset="100%" stopColor="#0D1422" />
        </radialGradient>
        {/* Petit Planet Collar */}
        <linearGradient id={`${uid}-collar`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={collarTop} />
          <stop offset="100%" stopColor={collarBot} />
        </linearGradient>
        {/* Golden Bell */}
        <radialGradient id={`${uid}-bell`} cx="34%" cy="26%" r="72%">
          <stop offset="0%" stopColor="#FFF8C4" />
          <stop offset="58%" stopColor="#FFD166" />
          <stop offset="100%" stopColor="#D9820B" />
        </radialGradient>
        {/* Soap Bubble Gradient for Bath Mood */}
        <radialGradient id={`${uid}-soap`} cx="30%" cy="26%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="48%" stopColor="#93E5FF" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#F472B6" stopOpacity="0.48" />
        </radialGradient>
      </defs>

      {/* Soft Ground Contact Shadow beneath both standing feet */}
      <ellipse
        cx="100"
        cy="251"
        rx={isJumping ? 34 : 52}
        ry={isJumping ? 7 : 11}
        fill="#0F1E36"
        opacity={isJumping ? '0.1' : '0.17'}
      />

      {/* Swishing Upright Fluffy Tail behind body */}
      <g className="pp-kitten-tail" style={{ transformOrigin: '132px 196px' }}>
        <path
          d="M132 198C164 196 184 170 176 144C171 129 154 134 158 148C162 162 150 178 130 182Z"
          fill={`url(#${uid}-patch)`}
        />
        <circle cx="168" cy="142" r="9.5" fill="#FFFDF9" opacity="0.95" />
      </g>

      {/* FULL-BODY STANDING KITTEN */}
      <g className="pp-chibi-breathe">
        {/* === LOWER BODY: TWO STURDY STANDING LEGS & CUTE PAWS === */}
        <g>
          {/* Left Standing Leg */}
          <rect x="65" y="196" width="28" height="44" rx="14" fill={`url(#${uid}-fur)`} />
          {/* Left Foot Paw */}
          <ellipse cx="77" cy="239" rx="19" ry="12" fill={`url(#${uid}-fur)`} />
          <ellipse cx="77" cy="242" rx="9" ry="5" fill="#FFB8C8" opacity="0.72" />
          <circle cx="67" cy="236" r="3.4" fill="#FFB8C8" opacity="0.65" />
          <circle cx="77" cy="234" r="3.6" fill="#FFB8C8" opacity="0.65" />
          <circle cx="87" cy="236" r="3.4" fill="#FFB8C8" opacity="0.65" />

          {/* Right Standing Leg */}
          <rect x="107" y="196" width="28" height="44" rx="14" fill={`url(#${uid}-fur)`} />
          {/* Right Foot Paw */}
          <ellipse cx="123" cy="239" rx="19" ry="12" fill={`url(#${uid}-fur)`} />
          <ellipse cx="123" cy="242" rx="9" ry="5" fill="#FFB8C8" opacity="0.72" />
          <circle cx="113" cy="236" r="3.4" fill="#FFB8C8" opacity="0.65" />
          <circle cx="123" cy="234" r="3.6" fill="#FFB8C8" opacity="0.65" />
          <circle cx="133" cy="236" r="3.4" fill="#FFB8C8" opacity="0.65" />
        </g>

        {/* === LEFT ARM (Raises when jumping / dancing / tickled!) === */}
        <g
          className={isDancing || isTickled ? 'pp-kitten-arm-l' : ''}
          style={{ transformOrigin: '60px 146px' }}
        >
          <ellipse
            cx={isJumping || isDancing ? 39 : isTickled ? 48 : 47}
            cy={isJumping || isDancing ? 128 : isTickled ? 156 : 164}
            rx="15"
            ry="25"
            transform={
              isJumping || isDancing
                ? 'rotate(48 39 128)'
                : isTickled
                  ? 'rotate(-24 48 156)'
                  : 'rotate(20 47 164)'
            }
            fill={`url(#${uid}-fur)`}
          />
          <circle
            cx={isJumping || isDancing ? 28 : 43}
            cy={isJumping || isDancing ? 116 : 178}
            r="6.5"
            fill="#FFB8C8"
            opacity="0.78"
          />
        </g>

        {/* === UPRIGHT PLUMP PEAR-SHAPED TORSO & SOFT TUMMY === */}
        <path
          d="M54 152C54 126 73 114 100 114C127 114 146 126 146 152C149 184 142 214 100 214C58 214 51 184 54 152Z"
          fill={`url(#${uid}-fur)`}
        />
        {/* Soft Apricot Side Patch */}
        <path
          d="M132 150C143 156 147 174 140 190C132 184 128 168 132 150Z"
          fill={`url(#${uid}-patch)`}
          opacity="0.72"
        />
        {/* Big Soft Cream Ticklish Belly */}
        <ellipse cx="100" cy="172" rx="31" ry="33" fill={`url(#${uid}-belly)`} />
        {/* Cute Subtle Belly Highlight */}
        <ellipse cx="90" cy="158" rx="10" ry="6" fill="#FFFFFF" opacity="0.65" transform="rotate(-18 90 158)" />

        {/* === RIGHT ARM (Waves Hello / High-Five!) === */}
        <g
          className={isWaving ? 'pp-kitten-wave' : isTickled ? 'pp-kitten-arm-r' : ''}
          style={{ transformOrigin: '140px 146px' }}
        >
          <ellipse
            cx={isWaving ? 162 : isTickled ? 152 : 153}
            cy={isWaving ? 126 : isTickled ? 156 : 164}
            rx="15"
            ry="25"
            transform={
              isWaving
                ? 'rotate(-48 162 126)'
                : isTickled
                  ? 'rotate(24 152 156)'
                  : 'rotate(-20 153 164)'
            }
            fill={`url(#${uid}-fur)`}
          />
          <circle
            cx={isWaving ? 173 : 157}
            cy={isWaving ? 114 : 178}
            r="6.5"
            fill="#FFB8C8"
            opacity="0.82"
          />
        </g>

        {/* === PETIT PLANET COLLAR + GOLDEN BELL === */}
        <path
          d="M66 118Q100 134 134 118"
          stroke={`url(#${uid}-collar)`}
          strokeWidth="12"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="100" cy="133" r="10.5" fill={`url(#${uid}-bell)`} />
        <path d="M95 135Q100 139 105 135" stroke="#9A5B06" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <ellipse cx="96.5" cy="129.5" rx="3.5" ry="2" fill="#FFFFFF" opacity="0.75" />

        {/* === BIG EXPRESSIVE KITTEN HEAD & WIGGLING EARS === */}
        <g className="pp-kitten-ear-l" style={{ transformOrigin: '58px 54px' }}>
          <path d="M38 68C30 34 38 14 55 18C68 21 80 37 80 54Z" fill={`url(#${uid}-patch)`} />
          <path d="M46 57C41 38 46 27 55 29C63 31 70 40 70 52Z" fill="#FFB8C8" />
        </g>
        <g className="pp-kitten-ear-r" style={{ transformOrigin: '142px 54px' }}>
          <path d="M162 68C170 34 162 14 145 18C132 21 120 37 120 54Z" fill={`url(#${uid}-patch)`} />
          <path d="M154 57C159 38 154 27 145 29C137 31 130 40 130 52Z" fill="#FFB8C8" />
        </g>

        {/* Big Chubby 3D Head */}
        <ellipse cx="100" cy="76" rx="62" ry="52" fill={`url(#${uid}-fur)`} />

        {/* Calico / Tabby Forehead Patch & Stripes */}
        <path
          d="M72 28C89 22 111 22 128 28C120 44 109 47 100 47C91 47 80 44 72 28Z"
          fill={`url(#${uid}-patch)`}
          opacity="0.9"
        />
        <path
          d="M100 27V41M89 30L92 40M111 30L108 40"
          stroke="#B9541C"
          strokeWidth="3.6"
          strokeLinecap="round"
          opacity="0.52"
        />

        {/* Girl Cute Pink Ear Bow */}
        {isGirl && (
          <g transform="translate(138, 38) rotate(22)">
            <ellipse cx="-8.5" cy="0" rx="8.5" ry="6" fill="#F472B6" />
            <ellipse cx="8.5" cy="0" rx="8.5" ry="6" fill="#F472B6" />
            <circle cx="0" cy="0" r="4.8" fill="#FFD166" />
          </g>
        )}

        {/* Glossy 3D Forehead Specular Highlight */}
        <ellipse
          cx="75"
          cy="48"
          rx="17"
          ry="7"
          fill="#FFFFFF"
          opacity="0.55"
          transform="rotate(-18 75 48)"
        />

        {/* Soft Rosy Blush Cheeks */}
        <ellipse cx="56" cy="90" rx="14" ry="8.5" fill={`url(#${uid}-blush)`} />
        <ellipse cx="144" cy="90" rx="14" ry="8.5" fill={`url(#${uid}-blush)`} />

        {/* === EXPRESSIVE EYES === */}
        {isSleeping ? (
          <>
            <path d="M62 78Q74 86 86 78" stroke="#3E2723" strokeWidth="4.4" strokeLinecap="round" fill="none" />
            <path d="M114 78Q126 86 138 78" stroke="#3E2723" strokeWidth="4.4" strokeLinecap="round" fill="none" />
            <text x="150" y="42" fontSize="20" fontWeight="800" fill="#6366F1" className="pp-anim-float-slow">z</text>
            <text x="166" y="24" fontSize="15" fontWeight="800" fill="#818CF8" className="pp-anim-float-med">z</text>
          </>
        ) : isTickled ? (
          <>
            {/* Laughing > < squint eyes */}
            <path d="M64 70L82 78L64 86" stroke="#172033" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M136 70L118 78L136 86" stroke="#172033" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </>
        ) : isHappyEyes ? (
          <>
            <path d="M62 80Q74 64 86 80" stroke="#172033" strokeWidth="5" strokeLinecap="round" fill="none" />
            <path d="M114 80Q126 64 138 80" stroke="#172033" strokeWidth="5" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <g className="pp-kitten-blink" style={{ transformOrigin: '100px 76px' }}>
            <ellipse cx="74" cy="76" rx="13" ry="15" fill={`url(#${uid}-eye)`} />
            <circle cx="69.5" cy="70" r="5.4" fill="#FFFFFF" />
            <circle cx="78.5" cy="81.5" r="2.2" fill="#FFFFFF" opacity="0.88" />

            <ellipse cx="126" cy="76" rx="13" ry="15" fill={`url(#${uid}-eye)`} />
            <circle cx="121.5" cy="70" r="5.4" fill="#FFFFFF" />
            <circle cx="130.5" cy="81.5" r="2.2" fill="#FFFFFF" opacity="0.88" />
          </g>
        )}

        {/* Tiny Pink Nose + Expressive Mouth */}
        <ellipse cx="100" cy="89" rx="6.2" ry="4.4" fill="#FF7A93" />
        {isEating ? (
          <g className="pp-kitten-chew" style={{ transformOrigin: '100px 98px' }}>
            <ellipse cx="100" cy="99" rx="11" ry="8.5" fill="#7D2D3B" />
            <ellipse cx="100" cy="103" rx="6" ry="3.5" fill="#FF8FA3" />
          </g>
        ) : isJumping || isTickled || isDancing ? (
          <>
            <path d="M86 94Q100 112 114 94Z" fill="#7D2D3B" />
            <path d="M92 102Q100 108 108 102Q100 99 92 102Z" fill="#FF8FA3" />
          </>
        ) : (
          <path
            d="M100 93.5V98.5M100 98.5C94.5 103.5 88 102 86 98.5M100 98.5C105.5 103.5 112 102 114 98.5"
            stroke="#6B3728"
            strokeWidth="3.8"
            strokeLinecap="round"
            fill="none"
          />
        )}

        {/* Soft Whiskers */}
        <g stroke="#B87A52" strokeWidth="3" strokeLinecap="round" opacity="0.62">
          <line x1="25" y1="81" x2="44" y2="84" />
          <line x1="27" y1="93" x2="44" y2="91" />
          <line x1="175" y1="81" x2="156" y2="84" />
          <line x1="173" y1="93" x2="156" y2="91" />
        </g>

        {/* Sparkling Iridescent Bubbles Overlay when Bathing */}
        {isBathing && (
          <g className="pp-anim-float-med">
            <circle cx="52" cy="52" r="14" fill={`url(#${uid}-soap)`} stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx="48" cy="47" r="4" fill="#FFFFFF" opacity="0.88" />
            <circle cx="148" cy="146" r="16" fill={`url(#${uid}-soap)`} stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx="143" cy="141" r="4.5" fill="#FFFFFF" opacity="0.88" />
            <circle cx="64" cy="186" r="12" fill={`url(#${uid}-soap)`} stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx="136" cy="56" r="10" fill={`url(#${uid}-soap)`} stroke="#FFFFFF" strokeWidth="1.2" />
            <circle cx="102" cy="24" r="11" fill={`url(#${uid}-soap)`} stroke="#FFFFFF" strokeWidth="1.4" />
          </g>
        )}

        {/* Music Notes Overlay when Dancing */}
        {isDancing && (
          <g className="pp-anim-float-slow" aria-hidden="true">
            <text x="16" y="64" fontSize="22" fontWeight="800" fill="#F59E0B">♪</text>
            <text x="166" y="54" fontSize="24" fontWeight="800" fill="#0EA5E9">♫</text>
          </g>
        )}
      </g>
    </svg>
  );

  if (isFull) {
    return (
      <div className={`pp-kitten-full-stage ${className}`.trim()}>
        {speech && (
          <motion.div
            key={speech}
            className="pp-kitten-speech is-full-bubble"
            initial={{ opacity: 0, y: 6, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.22 }}
          >
            {speech}
          </motion.div>
        )}

        <motion.div
          className="pp-kitten-full-actor"
          style={{ width: svgWidth, height: svgHeight }}
          animate={bodyMotion}
          transition={bodyTransition}
        >
          <AnimatePresence>
            {localMood !== null && (
              <motion.span
                key={tapTick}
                className="pp-kitten-hearts is-full-hearts"
                initial={{ opacity: 0, y: 12, scale: 0.6 }}
                animate={{ opacity: [0, 1, 1, 0], y: -26, scale: 1.25 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
                aria-hidden="true"
              >
                {floatingBadge}
              </motion.span>
            )}
          </AnimatePresence>

          {svgContent}

          {/* Talking-Tom Style Multi-Zone Interactive Hit Areas */}
          {interactive && (
            <>
              <button
                type="button"
                className="pp-kitten-hotspot is-head"
                onClick={() => triggerZone('head')}
                aria-label="Elus kepala anak kucing Miko"
              />
              <button
                type="button"
                className="pp-kitten-hotspot is-belly"
                onClick={() => triggerZone('belly')}
                aria-label="Gelitik perut anak kucing Miko"
              />
              <button
                type="button"
                className="pp-kitten-hotspot is-paw-l"
                onClick={() => triggerZone('paw')}
                aria-label="Tos tangan kiri anak kucing Miko"
              />
              <button
                type="button"
                className="pp-kitten-hotspot is-paw-r"
                onClick={() => triggerZone('paw')}
                aria-label="Tos tangan kanan anak kucing Miko"
              />
              <button
                type="button"
                className="pp-kitten-hotspot is-feet"
                onClick={() => triggerZone('feet')}
                aria-label="Ketuk kaki anak kucing Miko supaya melompat"
              />
            </>
          )}
        </motion.div>
      </div>
    );
  }

  // Mini full-body companion mode (used inside games alongside speech bubble)
  return (
    <div className={`pp-kitten-wrap ${className}`.trim()}>
      <motion.button
        type="button"
        className="pp-kitten-btn"
        style={{ width: svgWidth, height: svgHeight }}
        onClick={() => triggerZone(tapTick % 2 === 0 ? 'head' : 'belly')}
        whileTap={interactive ? { scale: 0.9 } : undefined}
        animate={bodyMotion}
        transition={bodyTransition}
        aria-label="Anak kucing Cilukba, ketuk untuk menyapa"
        disabled={!interactive}
      >
        <AnimatePresence>
          {localMood !== null && (
            <motion.span
              key={tapTick}
              className="pp-kitten-hearts"
              initial={{ opacity: 0, y: 6, scale: 0.5 }}
              animate={{ opacity: [0, 1, 1, 0], y: -20, scale: 1.15 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              aria-hidden="true"
            >
              {floatingBadge}
            </motion.span>
          )}
        </AnimatePresence>

        {svgContent}
      </motion.button>

      {speech && (
        <motion.div
          key={speech}
          className="pp-kitten-speech"
          initial={{ opacity: 0, x: -6, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.22 }}
        >
          {speech}
        </motion.div>
      )}
    </div>
  );
}
