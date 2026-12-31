import { useId, useState, type JSX } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { playGiggleFlutter, playRealAnimalSfx } from '../lib/audio.ts';
import { triggerHaptic } from '../lib/confetti.ts';
import type { ChildGender } from '../lib/storage.ts';

export type KittenMood = 'idle' | 'wave' | 'happy' | 'cheer' | 'curious' | 'sleep';

interface Props {
  mood?: KittenMood;
  size?: number;
  gender?: ChildGender;
  speech?: string;
  interactive?: boolean;
  className?: string;
}

const SPRING_BOUNCY = { type: 'spring' as const, stiffness: 320, damping: 16 };

/**
 * 2.5D/3D Clay Baby Kitten Mascot ("Miko") — Cilukba's adorable living companion.
 * Soft baby-schema proportions (plump cream-apricot kitten, big sparkling eyes,
 * swishing tail, wiggling ears, golden-star Petit Planet collar).
 * 100% GPU-composited CSS + Motion transforms for butter-smooth 60fps zero-lag play.
 */
export function KittenBuddy3D({
  mood = 'idle',
  size = 86,
  gender = 'boy',
  speech,
  interactive = true,
  className = ''
}: Props): JSX.Element {
  const [petTick, setPetTick] = useState(0);
  const [petActive, setPetActive] = useState(false);

  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `kitbud-${rawId}`;
  const isGirl = gender === 'girl';

  const effectiveMood: KittenMood = petActive ? 'cheer' : mood;
  const collarTop = isGirl ? '#A5B4FC' : '#58C4F6';
  const collarBot = isGirl ? '#5B6BF0' : '#0284C7';

  function handlePet(): void {
    if (!interactive) return;
    triggerHaptic('tap');
    setPetTick((t) => t + 1);
    setPetActive(true);
    if (petTick % 2 === 0) {
      playRealAnimalSfx('cat');
    } else {
      playGiggleFlutter();
    }
    window.setTimeout(() => setPetActive(false), 900);
  }

  const isJumping = effectiveMood === 'cheer';
  const isHappyEyes = effectiveMood === 'happy' || effectiveMood === 'cheer';
  const isSleeping = effectiveMood === 'sleep';
  const isCurious = effectiveMood === 'curious';
  const isWaving = effectiveMood === 'wave' || effectiveMood === 'cheer';

  return (
    <div className={`pp-kitten-wrap ${className}`.trim()}>
      <motion.button
        type="button"
        className="pp-kitten-btn"
        style={{ width: size, height: size }}
        onClick={handlePet}
        whileTap={interactive ? { scale: 0.9 } : undefined}
        animate={
          isJumping
            ? { y: [0, -10, 0, -5, 0], scaleY: [1, 1.07, 0.94, 1.03, 1] }
            : isCurious
              ? { rotate: [0, -6, -6, 0] }
              : { y: 0, rotate: 0, scaleY: 1 }
        }
        transition={isJumping ? { duration: 0.65, ease: 'easeOut' } : SPRING_BOUNCY}
        aria-label="Anak kucing Cilukba, ketuk untuk menyapa"
        disabled={!interactive}
      >
        <AnimatePresence>
          {(isJumping || petTick > 0) && petActive && (
            <motion.span
              key={petTick}
              className="pp-kitten-hearts"
              initial={{ opacity: 0, y: 6, scale: 0.5 }}
              animate={{ opacity: [0, 1, 1, 0], y: -20, scale: 1.15 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              aria-hidden="true"
            >
              ✨💛
            </motion.span>
          )}
        </AnimatePresence>

        <svg
          viewBox="0 0 140 140"
          width={size}
          height={size}
          className="pp-kitten-svg"
          aria-hidden="true"
        >
          <defs>
            {/* Warm Milky-Apricot 3D Clay Fur */}
            <radialGradient id={`${uid}-fur`} cx="35%" cy="24%" r="76%">
              <stop offset="0%" stopColor="#FFFDF9" />
              <stop offset="56%" stopColor="#FFE6C7" />
              <stop offset="100%" stopColor="#E6AE7E" />
            </radialGradient>
            <radialGradient id={`${uid}-patch`} cx="38%" cy="28%" r="74%">
              <stop offset="0%" stopColor="#FFBC7D" />
              <stop offset="65%" stopColor="#F08A4B" />
              <stop offset="100%" stopColor="#C96428" />
            </radialGradient>
            <radialGradient id={`${uid}-belly`} cx="40%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#FFF2E0" />
            </radialGradient>
            <radialGradient id={`${uid}-blush`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FF88A3" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#FF88A3" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`${uid}-eye`} cx="50%" cy="72%" r="58%">
              <stop offset="0%" stopColor={isGirl ? '#695AA6' : '#3B6496'} />
              <stop offset="58%" stopColor="#172033" />
              <stop offset="100%" stopColor="#0E1424" />
            </radialGradient>
            <linearGradient id={`${uid}-collar`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={collarTop} />
              <stop offset="100%" stopColor={collarBot} />
            </linearGradient>
            <radialGradient id={`${uid}-bell`} cx="34%" cy="26%" r="72%">
              <stop offset="0%" stopColor="#FFF8C4" />
              <stop offset="58%" stopColor="#FFD166" />
              <stop offset="100%" stopColor="#D9820B" />
            </radialGradient>
          </defs>

          {/* Soft 2.5D Contact Ground Shadow */}
          <ellipse
            cx="70"
            cy="128"
            rx={isJumping ? 22 : 32}
            ry={isJumping ? 5 : 7}
            fill="#0F1E36"
            opacity={isJumping ? '0.1' : '0.16'}
          />

          {/* Swishing Curled Kitten Tail */}
          <g className="pp-kitten-tail" style={{ transformOrigin: '96px 104px' }}>
            <path
              d="M96 106C116 104 126 88 120 74C116 65 106 68 109 77C112 85 105 94 94 96Z"
              fill={`url(#${uid}-patch)`}
            />
            <circle cx="115" cy="72" r="5" fill="#FFFDF9" opacity="0.92" />
          </g>

          {/* Plump Sitting Kitten Body + Gentle Breathing */}
          <g className="pp-chibi-breathe">
            {/* Back little paws */}
            <ellipse cx="52" cy="119" rx="12" ry="9" fill={`url(#${uid}-fur)`} />
            <ellipse cx="88" cy="119" rx="12" ry="9" fill={`url(#${uid}-fur)`} />
            <ellipse cx="52" cy="121" rx="5.5" ry="3.5" fill="#FFB8C8" opacity="0.7" />
            <ellipse cx="88" cy="121" rx="5.5" ry="3.5" fill="#FFB8C8" opacity="0.7" />

            {/* Chubby Round Torso */}
            <ellipse cx="70" cy="100" rx="31" ry="26" fill={`url(#${uid}-fur)`} />
            <ellipse cx="70" cy="105" rx="19" ry="16" fill={`url(#${uid}-belly)`} />

            {/* Front Left Paw */}
            <motion.ellipse
              cx="45"
              cy={isJumping ? 84 : 102}
              rx="10"
              ry="13"
              transform={isJumping ? 'rotate(-36 45 84)' : 'rotate(16 45 102)'}
              fill={`url(#${uid}-fur)`}
            />

            {/* Front Right Paw (Waves Hello!) */}
            <motion.g
              className={isWaving ? 'pp-kitten-wave' : ''}
              style={{ transformOrigin: '94px 98px' }}
            >
              <ellipse
                cx="97"
                cy={isWaving ? 84 : 102}
                rx="10"
                ry="13"
                transform={isWaving ? 'rotate(36 97 84)' : 'rotate(-16 97 102)'}
                fill={`url(#${uid}-fur)`}
              />
              {isWaving && <circle cx="99" cy="80" r="4" fill="#FFB8C8" opacity="0.85" />}
            </motion.g>

            {/* Petit Planet Collar + Golden Bell */}
            <path
              d="M46 84Q70 96 94 84"
              stroke={`url(#${uid}-collar)`}
              strokeWidth="8.5"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="70" cy="94" r="7.5" fill={`url(#${uid}-bell)`} />
            <ellipse cx="67.5" cy="91.5" rx="2.6" ry="1.4" fill="#FFFFFF" opacity="0.72" />

            {/* Wiggling Rounded Kitten Ears */}
            <g className="pp-kitten-ear-l" style={{ transformOrigin: '42px 44px' }}>
              <path d="M28 52C22 28 28 15 39 17C48 19 56 30 56 42Z" fill={`url(#${uid}-patch)`} />
              <path d="M33 44C30 31 33 24 39 25C44 26 49 33 49 41Z" fill="#FFB8C8" />
            </g>
            <g className="pp-kitten-ear-r" style={{ transformOrigin: '98px 44px' }}>
              <path d="M112 52C118 28 112 15 101 17C92 19 84 30 84 42Z" fill={`url(#${uid}-patch)`} />
              <path d="M107 44C110 31 107 24 101 25C96 26 91 33 91 41Z" fill="#FFB8C8" />
            </g>

            {/* Big Chubby Baby-Schema Kitten Head */}
            <ellipse cx="70" cy="56" rx="44" ry="37" fill={`url(#${uid}-fur)`} />

            {/* Cute Calico / Tabby Apricot Forehead Patch & Stripes */}
            <path d="M50 22C62 17 78 17 90 22C84 33 76 35 70 35C64 35 56 33 50 22Z" fill={`url(#${uid}-patch)`} opacity="0.88" />
            <path d="M70 21V31M62 23L64 30M78 23L76 30" stroke="#B9541C" strokeWidth="2.8" strokeLinecap="round" opacity="0.5" />

            {/* Girl Tiny Cute Bow near ear (subtle gender sync!) */}
            {isGirl && (
              <g transform="translate(96, 30) rotate(20)">
                <ellipse cx="-6" cy="0" rx="6" ry="4.2" fill="#F472B6" />
                <ellipse cx="6" cy="0" rx="6" ry="4.2" fill="#F472B6" />
                <circle cx="0" cy="0" r="3.4" fill="#FFD166" />
              </g>
            )}

            {/* Glossy 3D Forehead Specular Highlight */}
            <ellipse cx="52" cy="36" rx="12" ry="5" fill="#FFFFFF" opacity="0.55" transform="rotate(-18 52 36)" />

            {/* Soft Rosy Blush Cheeks */}
            <ellipse cx="40" cy="66" rx="10" ry="6.2" fill={`url(#${uid}-blush)`} />
            <ellipse cx="100" cy="66" rx="10" ry="6.2" fill={`url(#${uid}-blush)`} />

            {/* Expressive Kitten Eyes (Blink / Happy ^ ^ / Sleep) */}
            {isSleeping ? (
              <>
                <path d="M44 57Q52 63 60 57" stroke="#3E2723" strokeWidth="3.4" strokeLinecap="round" fill="none" />
                <path d="M80 57Q88 63 96 57" stroke="#3E2723" strokeWidth="3.4" strokeLinecap="round" fill="none" />
                <text x="108" y="34" fontSize="14" fontWeight="800" fill="#6366F1" className="pp-anim-float-slow">z</text>
                <text x="118" y="22" fontSize="11" fontWeight="800" fill="#818CF8" className="pp-anim-float-med">z</text>
              </>
            ) : isHappyEyes ? (
              <>
                <path d="M44 59Q52 48 60 59" stroke="#172033" strokeWidth="4" strokeLinecap="round" fill="none" />
                <path d="M80 59Q88 48 96 59" stroke="#172033" strokeWidth="4" strokeLinecap="round" fill="none" />
              </>
            ) : (
              <g className="pp-kitten-blink" style={{ transformOrigin: '70px 56px' }}>
                <ellipse cx="52" cy="56" rx="9" ry="10.2" fill={`url(#${uid}-eye)`} />
                <circle cx="48.8" cy="51.8" r="3.8" fill="#FFFFFF" />
                <circle cx="55.2" cy="59.6" r="1.6" fill="#FFFFFF" opacity="0.88" />

                <ellipse cx="88" cy="56" rx="9" ry="10.2" fill={`url(#${uid}-eye)`} />
                <circle cx="84.8" cy="51.8" r="3.8" fill="#FFFFFF" />
                <circle cx="91.2" cy="59.6" r="1.6" fill="#FFFFFF" opacity="0.88" />
              </g>
            )}

            {/* Tiny Pink Triangle Button Nose + Cute :3 Mouth */}
            <ellipse cx="70" cy="65" rx="4.4" ry="3.2" fill="#FF7A93" />
            {isJumping ? (
              <>
                <path d="M61 69Q70 81 79 69Z" fill="#7D2D3B" />
                <path d="M65 74Q70 78 75 74Q70 72 65 74Z" fill="#FF8FA3" />
              </>
            ) : (
              <path
                d="M70 68V71.5M70 71.5C66 75 61.5 74 60 71.5M70 71.5C74 75 78.5 74 80 71.5"
                stroke="#6B3728"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
            )}

            {/* Cute Soft Whiskers */}
            <g stroke="#B87A52" strokeWidth="2.4" strokeLinecap="round" opacity="0.65">
              <line x1="18" y1="60" x2="31" y2="62" />
              <line x1="19" y1="68" x2="31" y2="67" />
              <line x1="122" y1="60" x2="109" y2="62" />
              <line x1="121" y1="68" x2="109" y2="67" />
            </g>
          </g>
        </svg>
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
