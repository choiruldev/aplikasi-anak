import { useId, useRef, useState, type JSX } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { VisualStarMeter } from '../components/Art.tsx';
import {
  playBoingSound,
  playBubblePop,
  playGentlePop,
  playGiggleFlutter,
  playNote,
  playSuccessChime
} from '../lib/audio.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';
import type { ChildGender } from '../lib/storage.ts';

type FoodId = 'carrot' | 'broccoli' | 'apple' | 'banana' | 'egg' | 'fish';
type KitchenStep = 'pick' | 'cook' | 'feed';

const INGREDIENTS: Array<{ id: FoodId; label: string; tint: string }> = [
  { id: 'carrot', label: 'Wortel', tint: '#FFF2E6' },
  { id: 'broccoli', label: 'Brokoli', tint: '#E8F9EF' },
  { id: 'apple', label: 'Apel', tint: '#FFECEE' },
  { id: 'banana', label: 'Pisang', tint: '#FFF9DF' },
  { id: 'egg', label: 'Telur', tint: '#FFF6E8' },
  { id: 'fish', label: 'Ikan', tint: '#E8F6FF' }
];

const SPRING_SOFT = { type: 'spring' as const, stiffness: 280, damping: 20 };

function ClayIngredientSvg({ id, size = 56 }: { id: FoodId; size?: number }): JSX.Element {
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `ing3d-${id}-${rawUid}`;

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
      <ellipse cx="32" cy="56" rx="16" ry="4" fill="#0F1E36" opacity="0.14" />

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
  const [stirCount, setStirCount] = useState(0);
  const [bites, setBites] = useState(0);
  const [chewing, setChewing] = useState(false);
  const [dishesMade, setDishesMade] = useState(0);
  const rewardedRef = useRef(false);

  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `kit3d-${rawUid}`;
  const isGirl = gender === 'girl';

  const skyTop = nightMode ? (isGirl ? '#181534' : '#0E1C38') : isGirl ? '#DFD8FF' : '#B9E6FE';
  const skyBot = nightMode ? (isGirl ? '#2F2760' : '#1E3868') : isGirl ? '#F4F1FF' : '#EFF9FF';
  const outfitTop = isGirl ? '#949BFF' : '#58C4F6';
  const outfitBot = isGirl ? '#434EC7' : '#0369A1';

  function addIngredient(id: FoodId): void {
    if (step !== 'pick' || potItems.length >= 3) return;
    triggerHaptic('tap');
    playBubblePop(360 + potItems.length * 80);
    const next = [...potItems, id];
    setPotItems(next);
    if (next.length >= 3) {
      window.setTimeout(() => {
        playGentlePop();
        setStep('cook');
      }, 420);
    }
  }

  function handleStirPot(): void {
    if (step !== 'cook') return;
    triggerHaptic('tap');
    const next = stirCount + 1;
    setStirCount(next);
    playNote([329.63, 392.0, 523.25][Math.min(2, next - 1)], 0.18);
    if (next >= 3) {
      window.setTimeout(() => {
        playSuccessChime();
        setStep('feed');
      }, 460);
    }
  }

  function handleFeedChibi(): void {
    if (step !== 'feed' || bites >= 3) return;
    triggerHaptic('tap');
    setChewing(true);
    playGiggleFlutter();
    const next = bites + 1;
    setBites(next);
    window.setTimeout(() => setChewing(false), 550);
    if (next >= 3) {
      window.setTimeout(() => {
        triggerHaptic('success');
        playBoingSound();
        playSuccessChime();
        fireConfetti({ count: 34 });
        setDishesMade((d) => d + 1);
        if (!rewardedRef.current) {
          rewardedRef.current = true;
          onComplete('sticker-motor');
        }
      }, 360);
    }
  }

  function resetKitchen(): void {
    playGentlePop();
    setPotItems([]);
    setStirCount(0);
    setBites(0);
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
    <section className="game-clean-stage" aria-label="Dapur Si Kecil 3D">
      <div className="game-top-bar">
        <VisualStarMeter count={Math.min(3, dishesMade)} total={3} />
        <span className="game-mini-pill">
          {step === 'pick'
            ? `1. Pilih Bahan (${potItems.length}/3)`
            : step === 'cook'
              ? `2. Aduk Panci (${stirCount}/3)`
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
              ? 'Ketuk panci untuk mengaduk masakan!'
              : bites >= 3
                ? `Nyam nyam! ${dishTitle} habis semua!`
                : `Ketuk si kecil untuk menyuapi ${dishTitle}!`}
        </p>

        {/* Living Petit Planet Kitchen Stage */}
        <AnimatePresence mode="wait">
          {step !== 'feed' ? (
            <motion.div
              key="pot-stage"
              className="pp-kitchen-stage"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.24 }}
            >
              <motion.button
                type="button"
                className="pp-pot-btn"
                onClick={step === 'cook' ? handleStirPot : undefined}
                whileTap={step === 'cook' ? { scale: 0.95 } : undefined}
                aria-label={step === 'cook' ? 'Aduk panci masakan' : 'Panci masak'}
              >
                <svg viewBox="0 0 320 210" className="pp-kitchen-svg" aria-hidden="true">
                  <defs>
                    <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={skyTop} />
                      <stop offset="100%" stopColor={skyBot} />
                    </linearGradient>
                    <radialGradient id={`${uid}-pot`} cx="35%" cy="24%" r="76%">
                      <stop offset="0%" stopColor={isGirl ? '#A5B4FC' : '#7DD3FC'} />
                      <stop offset="56%" stopColor={isGirl ? '#5B6BF0' : '#0284C7'} />
                      <stop offset="100%" stopColor={isGirl ? '#3730A3' : '#075985'} />
                    </radialGradient>
                    <radialGradient id={`${uid}-broth`} cx="45%" cy="35%" r="70%">
                      <stop offset="0%" stopColor="#FFF0A6" />
                      <stop offset="100%" stopColor="#F59E0B" />
                    </radialGradient>
                  </defs>
                  <rect width="320" height="210" rx="24" fill={`url(#${uid}-sky)`} />
                  <ellipse cx="160" cy="226" rx="210" ry="64" fill={nightMode ? '#223154' : '#FFF7EA'} />
                  <ellipse cx="160" cy="184" rx="84" ry="12" fill="#0F1E36" opacity="0.16" />

                  {/* Rising Steam Puffs while Cooking */}
                  {step === 'cook' && (
                    <g className="pp-anim-float-med" opacity="0.85">
                      <circle cx="128" cy="54" r="14" fill="#FFFFFF" />
                      <circle cx="162" cy="40" r="17" fill="#FFFFFF" />
                      <circle cx="196" cy="56" r="13" fill="#FFFFFF" />
                    </g>
                  )}

                  {/* Wooden Stirring Spoon */}
                  <motion.g
                    animate={{ rotate: step === 'cook' ? [0, -14, 14, 0] : 0 }}
                    key={stirCount}
                    transition={{ duration: 0.45 }}
                    style={{ transformOrigin: '160px 105px' }}
                  >
                    <rect x="154" y="34" width="12" height="72" rx="6" fill="#D99B58" transform="rotate(14 160 72)" />
                  </motion.g>

                  {/* 3D Clay Pot Handles */}
                  <ellipse cx="78" cy="116" rx="16" ry="10" fill="#F59E0B" />
                  <ellipse cx="242" cy="116" rx="16" ry="10" fill="#F59E0B" />
                  {/* 3D Clay Pot Body */}
                  <path d="M84 98H236V144C236 172 204 184 160 184C116 184 84 172 84 144Z" fill={`url(#${uid}-pot)`} />
                  {/* Glossy Highlight on Pot */}
                  <ellipse cx="114" cy="134" rx="10" ry="24" fill="#FFFFFF" opacity="0.28" transform="rotate(-10 114 134)" />
                  {/* Pot Rim & Glowing Broth */}
                  <ellipse cx="160" cy="98" rx="76" ry="18" fill="#FFFFFF" opacity="0.92" />
                  <ellipse cx="160" cy="99" rx="66" ry="13" fill={`url(#${uid}-broth)`} />
                  {/* Ingredients Floating in Broth */}
                  {potItems.map((fid, i) => (
                    <circle
                      key={`${fid}-${i}`}
                      cx={128 + i * 32}
                      cy={99}
                      r="9"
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
                  ))}
                </svg>
              </motion.button>

              {step === 'cook' && (
                <button type="button" className="btn-primary-calm" onClick={handleStirPot}>
                  🥄 Aduk Panci ({stirCount}/3)
                </button>
              )}

              {step === 'pick' && (
                <div className="pp-ingredients-grid" role="group" aria-label="Pilih bahan sehat">
                  {INGREDIENTS.map((item) => {
                    const picked = potItems.includes(item.id);
                    return (
                      <motion.button
                        key={item.id}
                        type="button"
                        className={`pp-ing-btn ${picked ? 'is-picked' : ''}`}
                        style={{ backgroundColor: nightMode ? 'var(--surface-tint)' : item.tint }}
                        whileTap={{ scale: 0.92 }}
                        transition={SPRING_SOFT}
                        onClick={() => addIngredient(item.id)}
                      >
                        <ClayIngredientSvg id={item.id} size={50} />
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
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.28 }}
            >
              <motion.button
                type="button"
                className="pp-pot-btn"
                onClick={handleFeedChibi}
                whileTap={{ scale: 0.96 }}
                aria-label="Suapi karakter si kecil"
              >
                <svg viewBox="0 0 320 235" className="pp-kitchen-svg" aria-hidden="true">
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
                  </defs>
                  <rect width="320" height="235" rx="24" fill={`url(#${uid}-fsky)`} />
                  {/* Table Surface */}
                  <ellipse cx="160" cy="246" rx="210" ry="62" fill={nightMode ? '#223154' : '#FFF4E0'} />

                  {/* Cute Floating Hearts when Fed */}
                  {(chewing || bites >= 3) && (
                    <g className="pp-anim-float-med">
                      <text x="82" y="66" fontSize="22">💛</text>
                      <text x="220" y="60" fontSize="22">✨</text>
                    </g>
                  )}

                  {/* 3D Chibi Torso & Head */}
                  <g className="pp-chibi-breathe">
                    <rect x="118" y="144" width="84" height="58" rx="28" fill={`url(#${uid}-out)`} />
                    {isGirl && (
                      <>
                        <circle cx="96" cy="78" r="20" fill={`url(#${uid}-hair)`} />
                        <circle cx="224" cy="78" r="20" fill={`url(#${uid}-hair)`} />
                      </>
                    )}
                    <ellipse cx="160" cy="94" rx="58" ry="52" fill={`url(#${uid}-skin)`} />
                    <path
                      d="M102 88C104 42 134 32 160 32C186 32 216 42 218 88C206 66 186 58 168 64C158 53 134 55 118 69Z"
                      fill={`url(#${uid}-hair)`}
                    />
                    <circle cx="136" cy="94" r="9.5" fill="#172033" />
                    <circle cx="133" cy="90" r="3.6" fill="#FFFFFF" />
                    <circle cx="184" cy="94" r="9.5" fill="#172033" />
                    <circle cx="181" cy="90" r="3.6" fill="#FFFFFF" />
                    <ellipse cx="122" cy="110" rx="10" ry="6" fill="#FF88A0" opacity="0.52" />
                    <ellipse cx="198" cy="110" rx="10" ry="6" fill="#FF88A0" opacity="0.52" />
                    {chewing || bites < 3 ? (
                      <>
                        <path d="M146 116Q160 134 174 116Z" fill="#7D2D3B" />
                        <path d="M153 124Q160 130 167 124Q160 121 153 124Z" fill="#FF8FA3" />
                      </>
                    ) : (
                      <path d="M146 118Q160 130 174 118" stroke="#7D3B3F" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                    )}
                  </g>

                  {/* 3D Meal Bowl on Table */}
                  <path d="M118 188H202C202 212 184 222 160 222C136 222 118 212 118 188Z" fill="#F59E0B" />
                  <ellipse cx="160" cy="188" rx="42" ry="10" fill="#FFF4C2" />
                  {bites < 3 && (
                    <circle cx="160" cy="186" r={16 - bites * 4} fill="#F97316" opacity="0.9" />
                  )}
                </svg>
              </motion.button>

              {bites < 3 ? (
                <button type="button" className="btn-primary-calm" onClick={handleFeedChibi}>
                  🥄 Suapi Si Kecil ({bites}/3)
                </button>
              ) : (
                <button type="button" className="btn-primary-calm" onClick={resetKitchen}>
                  🍲 Masak Lagi!
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
