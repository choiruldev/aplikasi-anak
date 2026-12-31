import { useEffect, useId, useRef, useState, type JSX } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { VisualStarMeter } from '../components/Art.tsx';
import {
  playBoingSound,
  playBubblePop,
  playGentlePop,
  playGiggleFlutter,
  playNote,
  playSuccessChime,
  speakPhrase,
  stopVoice
} from '../lib/audio.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';
import type { ChildGender } from '../lib/storage.ts';

type FoodId = 'carrot' | 'broccoli' | 'apple' | 'banana' | 'egg' | 'fish';
type KitchenStep = 'pick' | 'cook' | 'feed';

const INGREDIENTS: Array<{ id: FoodId; label: string; tint: string; lip: string }> = [
  { id: 'carrot', label: 'Wortel', tint: '#FFF2E6', lip: '#FDBA74' },
  { id: 'broccoli', label: 'Brokoli', tint: '#E8F9EF', lip: '#86EFAC' },
  { id: 'apple', label: 'Apel', tint: '#FFECEE', lip: '#FDA4AF' },
  { id: 'banana', label: 'Pisang', tint: '#FFF9DF', lip: '#FDE047' },
  { id: 'egg', label: 'Telur', tint: '#FFF6E8', lip: '#FCD34D' },
  { id: 'fish', label: 'Ikan', tint: '#E8F6FF', lip: '#7DD3FC' }
];

const SPRING_BOUNCY = { type: 'spring' as const, stiffness: 320, damping: 18 };

function ClayIngredientSvg({ id, size = 56 }: { id: FoodId; size?: number }): JSX.Element {
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `ing25-${id}-${rawUid}`;

  return (
    <svg className="pp-clay-fig" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-o`} cx="34%" cy="24%" r="74%">
          <stop offset="0%" stopColor="#FFC08A" />
          <stop offset="56%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#C2410C" />
        </radialGradient>
        <radialGradient id={`${uid}-g`} cx="34%" cy="24%" r="74%">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="56%" stopColor="#16A34A" />
          <stop offset="100%" stopColor="#14532D" />
        </radialGradient>
        <radialGradient id={`${uid}-r`} cx="34%" cy="24%" r="74%">
          <stop offset="0%" stopColor="#FFA8B2" />
          <stop offset="56%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#B91C1C" />
        </radialGradient>
        <radialGradient id={`${uid}-y`} cx="34%" cy="24%" r="74%">
          <stop offset="0%" stopColor="#FFF8B8" />
          <stop offset="58%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#CA8A04" />
        </radialGradient>
        <radialGradient id={`${uid}-b`} cx="34%" cy="24%" r="74%">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="56%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0369A1" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="57" rx="16" ry="4" fill="#0F1E36" opacity="0.14" />

      {id === 'carrot' && (
        <>
          <path d="M40 16C44 8 52 10 48 18C55 15 57 22 48 24Z" fill={`url(#${uid}-g)`} />
          <path d="M44 20C48 24 28 52 18 52C12 52 12 46 16 38C22 26 38 15 44 20Z" fill={`url(#${uid}-o)`} />
          <ellipse cx="30" cy="31" rx="7" ry="2.6" fill="#FFFFFF" opacity="0.48" transform="rotate(-38 30 31)" />
        </>
      )}

      {id === 'broccoli' && (
        <>
          <rect x="26" y="34" width="12" height="19" rx="6" fill="#86EFAC" />
          <circle cx="22" cy="29" r="11" fill={`url(#${uid}-g)`} />
          <circle cx="42" cy="29" r="11" fill={`url(#${uid}-g)`} />
          <circle cx="32" cy="22" r="13" fill={`url(#${uid}-g)`} />
          <ellipse cx="27" cy="17" rx="5" ry="2.4" fill="#FFFFFF" opacity="0.4" transform="rotate(-22 27 17)" />
        </>
      )}

      {id === 'apple' && (
        <>
          <path d="M32 18V11" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="39" cy="13" rx="7" ry="3.8" transform="rotate(-20 39 13)" fill={`url(#${uid}-g)`} />
          <circle cx="26" cy="35" r="15" fill={`url(#${uid}-r)`} />
          <circle cx="38" cy="35" r="15" fill={`url(#${uid}-r)`} />
          <ellipse cx="22" cy="27" rx="5.5" ry="3" fill="#FFFFFF" opacity="0.58" transform="rotate(-28 22 27)" />
        </>
      )}

      {id === 'banana' && (
        <>
          <path
            d="M16 44C26 52 46 46 50 22C51 17 47 14 44 17C40 31 28 38 18 38C14 38 13 42 16 44Z"
            fill={`url(#${uid}-y)`}
          />
          <circle cx="47" cy="16" r="3" fill="#78350F" />
          <path d="M24 42Q38 40 44 26" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.55" />
        </>
      )}

      {id === 'egg' && (
        <>
          <ellipse cx="32" cy="34" rx="22" ry="18" fill="#FFFFFF" />
          <circle cx="32" cy="34" r="10.5" fill={`url(#${uid}-y)`} />
          <ellipse cx="28.5" cy="30" rx="3.8" ry="2" fill="#FFFFFF" opacity="0.72" transform="rotate(-24 28.5 30)" />
        </>
      )}

      {id === 'fish' && (
        <>
          <path d="M46 33L58 22V44Z" fill={`url(#${uid}-b)`} />
          <ellipse cx="29" cy="33" rx="20" ry="13" fill={`url(#${uid}-b)`} />
          <ellipse cx="24" cy="26" rx="7" ry="3" fill="#FFFFFF" opacity="0.48" transform="rotate(-14 24 26)" />
          <circle cx="19" cy="31" r="3.4" fill="#172033" />
          <circle cx="18" cy="30" r="1.3" fill="#FFFFFF" />
        </>
      )}
    </svg>
  );
}

/**
 * 2.5D Living Animated Toy Kitchen — Inspired by Sago Mini × BabyBus.
 * Features parabolic flying ingredients splashing into a simmering 3D pot on a flickering stove,
 * swirling wooden spoon with rising steam bubbles, and animated flying-spoon feeding of a lively 3D Chibi!
 */
export function MiniKitchen({
  gender = 'boy',
  nightMode = false,
  onComplete
}: {
  gender?: ChildGender;
  nightMode?: boolean;
  onComplete: (stickerId: string) => void;
}): JSX.Element {
  const [step, setStep] = useState<KitchenStep>('pick');
  const [potItems, setPotItems] = useState<FoodId[]>([]);
  const [flyingItem, setFlyingItem] = useState<{ id: FoodId; tick: number } | null>(null);
  const [potBounceTick, setPotBounceTick] = useState(0);
  const [stirCount, setStirCount] = useState(0);
  const [bites, setBites] = useState(0);
  const [spoonFlying, setSpoonFlying] = useState(false);
  const [chewing, setChewing] = useState(false);
  const [dishesMade, setDishesMade] = useState(0);
  const rewardedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `kit25-${rawUid}`;
  const isGirl = gender === 'girl';

  const skyTop = nightMode ? (isGirl ? '#181534' : '#0E1C38') : isGirl ? '#DFD8FF' : '#B9E6FE';
  const skyBot = nightMode ? (isGirl ? '#2F2760' : '#1E3868') : isGirl ? '#F4F1FF' : '#EFF9FF';
  const outfitTop = isGirl ? '#949BFF' : '#58C4F6';
  const outfitBot = isGirl ? '#434EC7' : '#0369A1';

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  };

  useEffect(() => {
    return () => {
      for (const id of timersRef.current) window.clearTimeout(id);
      stopVoice();
    };
  }, []);

  function addIngredient(id: FoodId): void {
    if (step !== 'pick' || potItems.length >= 3 || flyingItem) return;
    triggerHaptic('tap');
    playGentlePop();
    const tick = Date.now();
    setFlyingItem({ id, tick });

    // Splash into the pot right as parabolic arc lands!
    schedule(() => {
      playBubblePop(360 + potItems.length * 85);
      setPotBounceTick((t) => t + 1);
      setFlyingItem(null);
      const next = [...potItems, id];
      setPotItems(next);
      if (next.length >= 3) {
        schedule(() => {
          playSuccessChime();
          setStep('cook');
        }, 550);
      }
    }, 390);
  }

  function handleStirPot(): void {
    if (step !== 'cook') return;
    triggerHaptic('tap');
    const next = stirCount + 1;
    setStirCount(next);
    setPotBounceTick((t) => t + 1);
    playNote([329.63, 392.0, 523.25][Math.min(2, next - 1)], 0.18);
    if (next >= 3) {
      schedule(() => {
        playBoingSound();
        playSuccessChime();
        setStep('feed');
      }, 650);
    }
  }

  function handleFeedChibi(): void {
    if (step !== 'feed' || bites >= 3 || spoonFlying) return;
    triggerHaptic('tap');
    setSpoonFlying(true);
    playGentlePop();

    // Spoon reaches chibi's mouth -> happy chew, blush & giggle!
    schedule(() => {
      setSpoonFlying(false);
      setChewing(true);
      playGiggleFlutter();
      const next = bites + 1;
      setBites(next);
      schedule(() => setChewing(false), 700);

      if (next >= 3) {
        schedule(() => {
          triggerHaptic('success');
          playBoingSound();
          playSuccessChime();
          fireConfetti({ count: 36 });
          speakPhrase('Horeee! Betul sekali, kamu pintar!');
          setDishesMade((d) => d + 1);
          if (!rewardedRef.current) {
            rewardedRef.current = true;
            onComplete('sticker-motor');
          }
        }, 420);
      }
    }, 460);
  }

  function resetKitchen(): void {
    playGentlePop();
    setPotItems([]);
    setFlyingItem(null);
    setStirCount(0);
    setBites(0);
    setSpoonFlying(false);
    setChewing(false);
    setStep('pick');
  }

  const dishTitle =
    potItems.includes('apple') || potItems.includes('banana')
      ? 'Mangkuk Buah Ceria'
      : potItems.includes('fish')
        ? 'Sup Ikan Bergizi'
        : 'Sup Sayur Sehat';

  return (
    <section className="game-clean-stage" aria-label="Dapur Si Kecil 2.5D">
      <div className="game-top-bar">
        <VisualStarMeter count={Math.min(3, dishesMade)} total={3} />
        <span className="game-mini-pill">
          {step === 'pick'
            ? `1. Pilih Bahan (${potItems.length}/3)`
            : step === 'cook'
              ? `2. Masak & Aduk (${stirCount}/3)`
              : bites >= 3
                ? 'Hore! Habis & Sehat!'
                : `3. Suapi Si Kecil (${bites}/3)`}
        </span>
      </div>

      <div className="pp-kitchen-card">
        <p className="game-mini-status">
          {step === 'pick'
            ? 'Ketuk 3 bahan sehat untuk masuk ke panci!'
            : step === 'cook'
              ? 'Ketuk panci untuk mengaduk sup hangat!'
              : bites >= 3
                ? `Nyam nyam! ${dishTitle} habis semua!`
                : `Ketuk untuk menyuapi ${dishTitle}!`}
        </p>

        <AnimatePresence mode="wait">
          {step !== 'feed' ? (
            <motion.div
              key="pot-stage"
              className="pp-kitchen-stage"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <div className="pp-kit25-scene-wrap">
                {/* Flying Parabolic 3D Ingredient Overlay! */}
                <AnimatePresence>
                  {flyingItem && (
                    <motion.div
                      key={flyingItem.tick}
                      className="pp-kit25-flying-food"
                      initial={{ y: 120, x: 0, scale: 1.15, rotate: -18, opacity: 1 }}
                      animate={{
                        y: [120, -24, 34],
                        scale: [1.15, 1.3, 0.55],
                        rotate: [-18, 12, 32],
                        opacity: [1, 1, 0.2]
                      }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4, ease: 'easeInOut' }}
                      aria-hidden="true"
                    >
                      <ClayIngredientSvg id={flyingItem.id} size={62} />
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  type="button"
                  className="pp-pot-btn"
                  onClick={step === 'cook' ? handleStirPot : undefined}
                  whileTap={step === 'cook' ? { scale: 0.96 } : undefined}
                  aria-label={step === 'cook' ? 'Aduk panci masakan' : 'Panci masak 2.5D'}
                >
                  <svg viewBox="0 0 340 230" className="pp-kitchen-svg" aria-hidden="true">
                    <defs>
                      <linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={skyTop} />
                        <stop offset="100%" stopColor={skyBot} />
                      </linearGradient>
                      <linearGradient id={`${uid}-counter`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={nightMode ? '#2A3A63' : '#FFF7E8'} />
                        <stop offset="100%" stopColor={nightMode ? '#1B284A' : '#F3DEC0'} />
                      </linearGradient>
                      <radialGradient id={`${uid}-pot`} cx="32%" cy="24%" r="76%">
                        <stop offset="0%" stopColor={isGirl ? '#A5B4FC' : '#7DD3FC'} />
                        <stop offset="56%" stopColor={isGirl ? '#5B6BF0' : '#0284C7'} />
                        <stop offset="100%" stopColor={isGirl ? '#312E81' : '#075985'} />
                      </radialGradient>
                      <radialGradient id={`${uid}-broth`} cx="45%" cy="32%" r="72%">
                        <stop offset="0%" stopColor="#FFF5B8" />
                        <stop offset="65%" stopColor="#FBBF24" />
                        <stop offset="100%" stopColor="#D97706" />
                      </radialGradient>
                    </defs>

                    {/* Cozy Kitchen Wall + Cute Sunlit Window */}
                    <rect width="340" height="230" rx="24" fill={`url(#${uid}-wall)`} />
                    {/* Subtle tiled backsplash lines */}
                    <g opacity={nightMode ? '0.08' : '0.18'} stroke="#FFFFFF" strokeWidth="1.5">
                      <line x1="0" y1="45" x2="340" y2="45" />
                      <line x1="0" y1="90" x2="340" y2="90" />
                      <line x1="0" y1="135" x2="340" y2="135" />
                    </g>
                    {/* Hanging mini kitchen window with drifting cloud */}
                    <rect x="24" y="18" width="68" height="58" rx="14" fill="#FFFFFF" opacity="0.88" />
                    <rect x="30" y="24" width="56" height="46" rx="10" fill={nightMode ? '#131A40' : '#99E0FF'} />
                    <circle cx="72" cy="36" r="7" fill="#FFD166" />
                    <g className="pp-anim-cloud">
                      <ellipse cx="48" cy="52" rx="11" ry="5" fill="#FFFFFF" opacity="0.92" />
                    </g>

                    {/* 2.5D Kitchen Countertop with Extruded Front Edge */}
                    <path d="M0 162H340V214H0Z" fill={`url(#${uid}-counter)`} />
                    <rect x="0" y="214" width="340" height="16" fill={nightMode ? '#131D38' : '#E2C39B'} />

                    {/* 2.5D Built-in Stove Plate */}
                    <ellipse cx="170" cy="194" rx="94" ry="18" fill="#1E293B" />
                    <ellipse cx="170" cy="191" rx="84" ry="13" fill="#334155" />

                    {/* Animated Glowing Stove Flames while Cooking! */}
                    {(step === 'cook' || potItems.length > 0) && (
                      <g className="pp-kit25-flame">
                        {[-42, -16, 16, 42].map((dx) => (
                          <path
                            key={dx}
                            d={`M${170 + dx - 8} 192Q${170 + dx} 170 ${170 + dx + 8} 192Z`}
                            fill={step === 'cook' ? '#FB923C' : '#38BDF8'}
                            opacity="0.92"
                          />
                        ))}
                      </g>
                    )}

                    {/* Rising Animated Glossy Steam Clouds */}
                    {step === 'cook' && (
                      <>
                        <g className="pp-kit25-steam-a">
                          <circle cx="136" cy="64" r="15" fill="#FFFFFF" opacity="0.88" />
                          <circle cx="152" cy="56" r="11" fill="#FFFFFF" opacity="0.82" />
                        </g>
                        <g className="pp-kit25-steam-b">
                          <circle cx="198" cy="54" r="17" fill="#FFFFFF" opacity="0.86" />
                          <circle cx="214" cy="64" r="11" fill="#FFFFFF" opacity="0.78" />
                        </g>
                      </>
                    )}

                    {/* Bouncing 2.5D Cooking Pot Group */}
                    <motion.g
                      key={potBounceTick}
                      animate={potBounceTick > 0 ? { scaleY: [1, 0.91, 1.06, 1], scaleX: [1, 1.07, 0.96, 1] } : {}}
                      transition={{ duration: 0.36 }}
                      style={{ transformOrigin: '170px 186px' }}
                    >
                      {/* Animated Swirling Wooden Spoon */}
                      <motion.g
                        key={`sp-${stirCount}`}
                        animate={
                          step === 'cook'
                            ? { x: [0, -24, 24, -12, 0], rotate: [12, -18, 22, -8, 12] }
                            : { rotate: 12 }
                        }
                        transition={{ duration: 0.55, ease: 'easeInOut' }}
                        style={{ transformOrigin: '170px 110px' }}
                      >
                        <rect x="163" y="34" width="14" height="78" rx="7" fill="#D99B58" />
                        <rect x="166" y="40" width="4" height="40" rx="2" fill="#FFF3D6" opacity="0.55" />
                      </motion.g>

                      {/* 3D Pot Handles */}
                      <ellipse cx="82" cy="122" rx="18" ry="11" fill="#D97706" />
                      <ellipse cx="82" cy="119" rx="18" ry="9" fill="#FBBF24" />
                      <ellipse cx="258" cy="122" rx="18" ry="11" fill="#D97706" />
                      <ellipse cx="258" cy="119" rx="18" ry="9" fill="#FBBF24" />

                      {/* 3D Pot Extruded Body */}
                      <path d="M90 102H250V152C250 180 216 192 170 192C124 192 90 180 90 152Z" fill={`url(#${uid}-pot)`} />
                      <ellipse cx="122" cy="142" rx="11" ry="26" fill="#FFFFFF" opacity="0.28" transform="rotate(-10 122 142)" />

                      {/* Pot Rim & Bubbling Soup */}
                      <ellipse cx="170" cy="102" rx="80" ry="19" fill="#FFFFFF" opacity="0.95" />
                      <ellipse cx="170" cy="103" rx="70" ry="14" fill={`url(#${uid}-broth)`} />

                      {/* Simmering Soup Bubbles */}
                      <circle cx="144" cy="101" r="5" fill="#FFFBEB" opacity="0.8" className="pp-anim-bubble-a" />
                      <circle cx="194" cy="104" r="4.5" fill="#FFFBEB" opacity="0.8" className="pp-anim-bubble-b" />

                      {/* Bobbing Ingredients Inside Soup */}
                      {potItems.map((fid, i) => (
                        <g key={`${fid}-${i}`} className={i % 2 === 0 ? 'pp-anim-float-slow' : 'pp-anim-float-med'}>
                          <circle
                            cx={134 + i * 36}
                            cy={102}
                            r="11"
                            fill={
                              fid === 'carrot'
                                ? '#F97316'
                                : fid === 'broccoli'
                                  ? '#16A34A'
                                  : fid === 'apple'
                                    ? '#EF4444'
                                    : fid === 'banana'
                                      ? '#FACC15'
                                      : fid === 'fish'
                                        ? '#38BDF8'
                                        : '#FFFFFF'
                            }
                          />
                          <circle cx={131 + i * 36} cy={99} r="3" fill="#FFFFFF" opacity="0.65" />
                        </g>
                      ))}
                    </motion.g>
                  </svg>
                </motion.button>
              </div>

              {step === 'cook' && (
                <motion.button
                  type="button"
                  className="btn-primary-calm"
                  whileTap={{ scale: 0.94 }}
                  onClick={handleStirPot}
                >
                  🥄 Aduk Sup Hangat ({stirCount}/3)
                </motion.button>
              )}

              {step === 'pick' && (
                <div className="pp-ingredients-grid" role="group" aria-label="Pilih bahan sehat">
                  {INGREDIENTS.map((item) => {
                    const picked = potItems.includes(item.id);
                    return (
                      <motion.button
                        key={item.id}
                        type="button"
                        className={`pp-ing-btn pp-ing-25d ${picked ? 'is-picked' : ''}`}
                        style={{
                          backgroundColor: nightMode ? 'var(--surface-tint)' : item.tint,
                          boxShadow: picked ? 'none' : `0 5px 0 ${nightMode ? 'rgba(0,0,0,0.35)' : item.lip}`
                        }}
                        whileTap={{ y: 3, scale: 0.94 }}
                        transition={SPRING_BOUNCY}
                        onClick={() => addIngredient(item.id)}
                      >
                        <ClayIngredientSvg id={item.id} size={52} />
                        <strong>{item.label}</strong>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="feed-stage"
              className="pp-kitchen-stage"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              <motion.button
                type="button"
                className="pp-pot-btn"
                onClick={handleFeedChibi}
                whileTap={{ scale: 0.97 }}
                aria-label="Suapi karakter si kecil"
              >
                <svg viewBox="0 0 340 250" className="pp-kitchen-svg" aria-hidden="true">
                  <defs>
                    <linearGradient id={`${uid}-fsky`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={skyTop} />
                      <stop offset="100%" stopColor={skyBot} />
                    </linearGradient>
                    <radialGradient id={`${uid}-skin`} cx="36%" cy="26%" r="74%">
                      <stop offset="0%" stopColor="#FFF4EA" />
                      <stop offset="62%" stopColor="#FDD6BA" />
                      <stop offset="100%" stopColor="#E1A380" />
                    </radialGradient>
                    <radialGradient id={`${uid}-hair`} cx="36%" cy="24%" r="76%">
                      <stop offset="0%" stopColor="#6B4739" />
                      <stop offset="100%" stopColor="#261510" />
                    </radialGradient>
                    <radialGradient id={`${uid}-out`} cx="36%" cy="24%" r="76%">
                      <stop offset="0%" stopColor={outfitTop} />
                      <stop offset="100%" stopColor={outfitBot} />
                    </radialGradient>
                    <radialGradient id={`${uid}-bowl`} cx="34%" cy="24%" r="76%">
                      <stop offset="0%" stopColor="#FFE599" />
                      <stop offset="60%" stopColor="#F59E0B" />
                      <stop offset="100%" stopColor="#B45309" />
                    </radialGradient>
                  </defs>
                  <rect width="340" height="250" rx="24" fill={`url(#${uid}-fsky)`} />
                  {/* Cozy 2.5D Dining Table */}
                  <ellipse cx="170" cy="252" rx="220" ry="70" fill={nightMode ? '#223154' : '#FFF4E0'} />
                  <ellipse cx="170" cy="258" rx="220" ry="64" fill={nightMode ? '#1A2644' : '#F3DCBA'} opacity="0.55" />

                  {/* Animated Floating Hearts & Sparkles */}
                  <AnimatePresence>
                    {(chewing || bites >= 3) && (
                      <motion.g
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: -8 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                      >
                        <text x="72" y="70" fontSize="24">💛</text>
                        <text x="242" y="64" fontSize="24">✨</text>
                      </motion.g>
                    )}
                  </AnimatePresence>

                  {/* Animated 3D Clay Chibi (bounces & chews happily!) */}
                  <motion.g
                    className="pp-chibi-breathe"
                    animate={
                      chewing
                        ? { scaleY: [1, 0.93, 1.05, 0.96, 1], scaleX: [1, 1.06, 0.96, 1.03, 1] }
                        : { scaleY: 1, scaleX: 1 }
                    }
                    transition={{ duration: 0.52 }}
                    style={{ transformOrigin: '170px 160px' }}
                  >
                    {/* Excited little hands resting/waving */}
                    <motion.circle
                      cx="104"
                      cy="176"
                      r="16"
                      fill={`url(#${uid}-skin)`}
                      animate={chewing || bites >= 3 ? { y: [0, -14, 0] } : { y: 0 }}
                      transition={{ duration: 0.45 }}
                    />
                    <motion.circle
                      cx="236"
                      cy="176"
                      r="16"
                      fill={`url(#${uid}-skin)`}
                      animate={chewing || bites >= 3 ? { y: [0, -14, 0] } : { y: 0 }}
                      transition={{ duration: 0.45, delay: 0.08 }}
                    />
                    <rect x="124" y="146" width="92" height="58" rx="30" fill={`url(#${uid}-out)`} />
                    {isGirl && (
                      <>
                        <circle cx="102" cy="80" r="22" fill={`url(#${uid}-hair)`} />
                        <circle cx="238" cy="80" r="22" fill={`url(#${uid}-hair)`} />
                      </>
                    )}
                    <ellipse cx="170" cy="96" rx="60" ry="54" fill={`url(#${uid}-skin)`} />
                    <path
                      d="M110 90C112 42 142 32 170 32C198 32 228 42 230 90C218 68 198 60 178 66C168 55 142 57 126 71Z"
                      fill={`url(#${uid}-hair)`}
                    />
                    {isGirl && (
                      <>
                        <rect x="115" y="68" width="14" height="6" rx="3" fill="#FFD166" transform="rotate(-26 122 71)" />
                        <rect x="211" y="68" width="14" height="6" rx="3" fill="#FFD166" transform="rotate(26 218 71)" />
                      </>
                    )}

                    {/* Happy ^ ^ eyes while chewing, glossy big eyes waiting for bite! */}
                    {chewing || bites >= 3 ? (
                      <>
                        <path d="M135 98Q144 88 153 98" stroke="#172033" strokeWidth="4" strokeLinecap="round" fill="none" />
                        <path d="M187 98Q196 88 205 98" stroke="#172033" strokeWidth="4" strokeLinecap="round" fill="none" />
                      </>
                    ) : (
                      <>
                        <circle cx="144" cy="96" r="10" fill="#172033" />
                        <circle cx="140.5" cy="92" r="3.8" fill="#FFFFFF" />
                        <circle cx="196" cy="96" r="10" fill="#172033" />
                        <circle cx="192.5" cy="92" r="3.8" fill="#FFFFFF" />
                      </>
                    )}

                    <ellipse cx="128" cy="112" rx="12" ry="7" fill="#FF88A0" opacity={chewing ? '0.8' : '0.52'} />
                    <ellipse cx="212" cy="112" rx="12" ry="7" fill="#FF88A0" opacity={chewing ? '0.8' : '0.52'} />

                    {/* Wide open "Aaa!" mouth when spoon flies in! */}
                    {spoonFlying ? (
                      <>
                        <ellipse cx="170" cy="124" rx="15" ry="13" fill="#7D2D3B" />
                        <ellipse cx="170" cy="130" rx="9" ry="5" fill="#FF8FA3" />
                      </>
                    ) : (
                      <path d="M155 120Q170 134 185 120" stroke="#7D3B3F" strokeWidth="4.6" strokeLinecap="round" fill="none" />
                    )}
                  </motion.g>

                  {/* 2.5D Steaming Soup Bowl on Table */}
                  <ellipse cx="170" cy="232" rx="44" ry="8" fill="#0F1E36" opacity="0.16" />
                  <path d="M122 192H218C218 220 198 232 170 232C142 232 122 220 122 192Z" fill={`url(#${uid}-bowl)`} />
                  <ellipse cx="170" cy="192" rx="48" ry="11" fill="#FFF7D6" />
                  {bites < 3 && (
                    <ellipse cx="170" cy="191" rx={36 - bites * 9} ry={7.5 - bites * 1.6} fill="#F97316" opacity="0.92" />
                  )}

                  {/* Animated 3D Flying Spoon Scooping Soup to Chibi's Mouth! */}
                  <motion.g
                    animate={
                      spoonFlying
                        ? { x: [68, 12, -2], y: [10, -56, -70], rotate: [-14, -26, -6] }
                        : { x: 68, y: 10, rotate: -14 }
                    }
                    transition={{ duration: 0.44, ease: 'easeInOut' }}
                    style={{ transformOrigin: '170px 190px' }}
                  >
                    <rect x="174" y="186" width="52" height="9" rx="4.5" fill="#CBD5E1" />
                    <ellipse cx="168" cy="190" rx="16" ry="9" fill="#E2E8F0" />
                    {spoonFlying && <circle cx="168" cy="187" r="7" fill="#F97316" />}
                  </motion.g>
                </svg>
              </motion.button>

              {bites < 3 ? (
                <motion.button
                  type="button"
                  className="btn-primary-calm"
                  whileTap={{ scale: 0.94 }}
                  onClick={handleFeedChibi}
                >
                  🥄 Suapi Si Kecil ({bites}/3)
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  className="btn-primary-calm"
                  whileTap={{ scale: 0.94 }}
                  onClick={resetKitchen}
                >
                  🍲 Masak Menu Baru!
                </motion.button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
