import { useCallback, useEffect, useId, useRef, useState, type JSX } from 'react';
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion
} from 'motion/react';
import { AnimalIllustration, IconSpeaker, TapHintFinger, VisualStarMeter, type AnimalId } from '../components/Art.tsx';
import {
  playBoingSound,
  playBubblePop,
  playGiggleFlutter,
  playPeekAnticipation,
  playRealAnimalSfx,
  playRustleSound,
  playSuccessChime,
  playVoice,
  preloadAnimalSfx,
  preloadVoices,
  speakPhrase,
  stopVoice,
  type VoiceClipId
} from '../lib/audio.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';
import type { ChildGender } from '../lib/storage.ts';

type ExtraAnimalId = 'bunny' | 'lion' | 'sheep' | 'chick';
type SpotId = 'bush' | 'barn' | 'gift';
type PeekStage = 'hidden' | 'peeking' | 'popped';

interface PeekabooAnimal {
  id: string;
  artId?: AnimalId;
  extraId?: ExtraAnimalId;
  name: string;
  soundWord: string;
  voiceId?: VoiceClipId;
  accent: string;
  cardTint: string;
}

const PEEKABOO_ANIMALS: PeekabooAnimal[] = [
  { id: 'cat', artId: 'cat', name: 'Kucing', soundWord: 'Meong!', voiceId: 'animal-cat', accent: '#E06B34', cardTint: '#FFF3E8' },
  { id: 'duck', artId: 'duck', name: 'Bebek', soundWord: 'Kwek kwek!', voiceId: 'animal-duck', accent: '#C68500', cardTint: '#FFFBE6' },
  { id: 'cow', artId: 'cow', name: 'Sapi', soundWord: 'Mooo!', voiceId: 'animal-cow', accent: '#2B9361', cardTint: '#EFF8F3' },
  { id: 'frog', artId: 'frog', name: 'Katak', soundWord: 'Krok krok!', voiceId: 'animal-frog', accent: '#1F7A5C', cardTint: '#ECF8F0' },
  { id: 'elephant', artId: 'elephant', name: 'Gajah', soundWord: 'Tuut!', voiceId: 'animal-elephant', accent: '#2978B5', cardTint: '#EEF6FB' },
  { id: 'bird', artId: 'bird', name: 'Burung', soundWord: 'Cuit cuit!', voiceId: 'animal-bird', accent: '#6C4CE6', cardTint: '#F3EEFB' },
  { id: 'bunny', extraId: 'bunny', name: 'Kelinci', soundWord: 'Cit cit!', accent: '#D85A7F', cardTint: '#FFF0F5' },
  { id: 'lion', extraId: 'lion', name: 'Singa', soundWord: 'Roaaar!', accent: '#C8760A', cardTint: '#FFF4DF' },
  { id: 'sheep', extraId: 'sheep', name: 'Domba', soundWord: 'Mbeeek!', accent: '#4C7A99', cardTint: '#EEF5FA' },
  { id: 'chick', extraId: 'chick', name: 'Anak Ayam', soundWord: 'Piyik piyik!', accent: '#D9820B', cardTint: '#FFF9E0' }
];

const SPOTS: Array<{ id: SpotId; label: string; decoyEmoji: string; decoyName: string }> = [
  { id: 'bush', label: 'Semak Berbunga', decoyEmoji: '🦋', decoyName: 'Kupu-kupu!' },
  { id: 'barn', label: 'Rumah Kayu', decoyEmoji: '🐝', decoyName: 'Lebah kecil!' },
  { id: 'gift', label: 'Kotak Kado', decoyEmoji: '🌸', decoyName: 'Bunga mekar!' }
];

const SPRING_SOFT = { type: 'spring' as const, stiffness: 200, damping: 17, mass: 0.9 };
const SPRING_BOUNCY = { type: 'spring' as const, stiffness: 240, damping: 15, mass: 0.85 };

function ExtraAnimalSvg({ id, size = 120 }: { id: ExtraAnimalId; size?: number }): JSX.Element {
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `xan3d-${id}-${rawUid}`;

  switch (id) {
    case 'bunny':
      return (
        <svg className="pp-clay-fig" width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-fur`} cx="36%" cy="24%" r="76%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#FFF5ED" />
              <stop offset="100%" stopColor="#DECFC4" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="84" rx="22" ry="5" fill="#0F1E36" opacity="0.14" />
          <ellipse cx="36" cy="24" rx="8.5" ry="20" transform="rotate(-8 36 24)" fill={`url(#${uid}-fur)`} />
          <ellipse cx="36" cy="25" rx="4.2" ry="12" transform="rotate(-8 36 25)" fill="#FFB8CE" />
          <ellipse cx="60" cy="24" rx="8.5" ry="20" transform="rotate(8 60 24)" fill={`url(#${uid}-fur)`} />
          <ellipse cx="60" cy="25" rx="4.2" ry="12" transform="rotate(8 60 25)" fill="#FFB8CE" />
          <circle cx="48" cy="56" r="28" fill={`url(#${uid}-fur)`} />
          <ellipse cx="38" cy="40" rx="9" ry="4" fill="#FFFFFF" opacity="0.82" transform="rotate(-18 38 40)" />
          <circle cx="38" cy="52" r="5" fill="#172033" />
          <circle cx="36.3" cy="50.2" r="1.9" fill="#FFFFFF" />
          <circle cx="58" cy="52" r="5" fill="#172033" />
          <circle cx="56.3" cy="50.2" r="1.9" fill="#FFFFFF" />
          <ellipse cx="30" cy="60" rx="6" ry="3.5" fill="#FF9AB5" opacity="0.7" />
          <ellipse cx="66" cy="60" rx="6" ry="3.5" fill="#FF9AB5" opacity="0.7" />
          <ellipse cx="48" cy="59" rx="4.6" ry="3.2" fill="#FF7A93" />
          <path d="M43 65Q48 70 53 65" stroke="#5A2834" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'lion':
      return (
        <svg className="pp-clay-fig" width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-mane`} cx="35%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="65%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#9A4109" />
            </radialGradient>
            <radialGradient id={`${uid}-face`} cx="35%" cy="25%" r="74%">
              <stop offset="0%" stopColor="#FFF3B0" />
              <stop offset="60%" stopColor="#FCD34D" />
              <stop offset="100%" stopColor="#D98B14" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="84" rx="24" ry="5" fill="#0F1E36" opacity="0.14" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <circle
              key={deg}
              cx={48 + Math.cos((deg * Math.PI) / 180) * 28}
              cy={49 + Math.sin((deg * Math.PI) / 180) * 28}
              r="11.5"
              fill={`url(#${uid}-mane)`}
            />
          ))}
          <circle cx="30" cy="29" r="8.5" fill={`url(#${uid}-face)`} />
          <circle cx="66" cy="29" r="8.5" fill={`url(#${uid}-face)`} />
          <circle cx="48" cy="50" r="25" fill={`url(#${uid}-face)`} />
          <ellipse cx="39" cy="36" rx="8" ry="3.5" fill="#FFFFFF" opacity="0.52" transform="rotate(-18 39 36)" />
          <circle cx="38" cy="46" r="5" fill="#172033" />
          <circle cx="36.3" cy="44.2" r="1.9" fill="#FFFFFF" />
          <circle cx="58" cy="46" r="5" fill="#172033" />
          <circle cx="56.3" cy="44.2" r="1.9" fill="#FFFFFF" />
          <ellipse cx="31" cy="54" rx="5.5" ry="3.2" fill="#FF8C69" opacity="0.6" />
          <ellipse cx="65" cy="54" rx="5.5" ry="3.2" fill="#FF8C69" opacity="0.6" />
          <ellipse cx="48" cy="55" rx="5.2" ry="3.8" fill="#A64415" />
          <path d="M48 59V63M42 64Q48 69 54 64" stroke="#5A2812" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'sheep':
      return (
        <svg className="pp-clay-fig" width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-wool`} cx="35%" cy="25%" r="76%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="72%" stopColor="#F1F6FA" />
              <stop offset="100%" stopColor="#CBD8E4" />
            </radialGradient>
            <radialGradient id={`${uid}-skin`} cx="35%" cy="26%" r="74%">
              <stop offset="0%" stopColor="#FFF2E5" />
              <stop offset="65%" stopColor="#FCD3B6" />
              <stop offset="100%" stopColor="#DC9F7E" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="84" rx="24" ry="5" fill="#0F1E36" opacity="0.14" />
          <circle cx="48" cy="27" r="15" fill={`url(#${uid}-wool)`} />
          <circle cx="30" cy="37" r="14" fill={`url(#${uid}-wool)`} />
          <circle cx="66" cy="37" r="14" fill={`url(#${uid}-wool)`} />
          <circle cx="28" cy="56" r="14" fill={`url(#${uid}-wool)`} />
          <circle cx="68" cy="56" r="14" fill={`url(#${uid}-wool)`} />
          <circle cx="48" cy="67" r="16" fill={`url(#${uid}-wool)`} />
          <ellipse cx="22" cy="46" rx="9" ry="5.5" transform="rotate(-14 22 46)" fill={`url(#${uid}-skin)`} />
          <ellipse cx="74" cy="46" rx="9" ry="5.5" transform="rotate(14 74 46)" fill={`url(#${uid}-skin)`} />
          <ellipse cx="48" cy="53" rx="20" ry="21" fill={`url(#${uid}-skin)`} />
          <circle cx="48" cy="33" r="12" fill={`url(#${uid}-wool)`} />
          <circle cx="40" cy="50" r="4.4" fill="#172033" />
          <circle cx="38.6" cy="48.5" r="1.6" fill="#FFFFFF" />
          <circle cx="56" cy="50" r="4.4" fill="#172033" />
          <circle cx="54.6" cy="48.5" r="1.6" fill="#FFFFFF" />
          <ellipse cx="34" cy="57" rx="5" ry="2.8" fill="#FF8FA3" opacity="0.65" />
          <ellipse cx="62" cy="57" rx="5" ry="2.8" fill="#FF8FA3" opacity="0.65" />
          <path d="M43 60Q48 65 53 60" stroke="#6B3A2C" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'chick':
      return (
        <svg className="pp-clay-fig" width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-yellow`} cx="35%" cy="24%" r="74%">
              <stop offset="0%" stopColor="#FFF9C4" />
              <stop offset="58%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#E09412" />
            </radialGradient>
            <radialGradient id={`${uid}-beak`} cx="35%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#FFB074" />
              <stop offset="100%" stopColor="#D95314" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="84" rx="22" ry="5" fill="#0F1E36" opacity="0.14" />
          <path d="M46 21C44 11 52 10 51 19C55 13 61 16 55 23Z" fill={`url(#${uid}-yellow)`} />
          <ellipse cx="21" cy="58" rx="10" ry="14" transform="rotate(-18 21 58)" fill="#F7B731" />
          <ellipse cx="75" cy="58" rx="10" ry="14" transform="rotate(18 75 58)" fill="#F7B731" />
          <circle cx="48" cy="52" r="28" fill={`url(#${uid}-yellow)`} />
          <ellipse cx="38" cy="36" rx="9" ry="4" fill="#FFFFFF" opacity="0.62" transform="rotate(-18 38 36)" />
          <circle cx="38" cy="47" r="5" fill="#172033" />
          <circle cx="36.3" cy="45.2" r="1.9" fill="#FFFFFF" />
          <circle cx="58" cy="47" r="5" fill="#172033" />
          <circle cx="56.3" cy="45.2" r="1.9" fill="#FFFFFF" />
          <ellipse cx="30" cy="55" rx="5.5" ry="3.2" fill="#FF8C69" opacity="0.6" />
          <ellipse cx="66" cy="55" rx="5.5" ry="3.2" fill="#FF8C69" opacity="0.6" />
          <path d="M42 54Q48 51 54 54L48 63Z" fill={`url(#${uid}-beak)`} />
        </svg>
      );
  }
}

function renderAnimalArt(animal: PeekabooAnimal, size = 128): JSX.Element {
  if (animal.artId) return <AnimalIllustration id={animal.artId} size={size} />;
  return <ExtraAnimalSvg id={animal.extraId ?? 'bunny'} size={size} />;
}

/**
 * Silky 60-120fps continuous sine-wave harmonic sway (zero keyframe stops/kinks!).
 * Anchored firmly at center-bottom so the bush/barn/gift stays planted naturally on the grass.
 */
function SmoothHidingCover({
  spotId,
  isWiggling,
  isOpen
}: {
  spotId: SpotId;
  isWiggling: boolean;
  isOpen: boolean;
}): JSX.Element {
  const reducedMotion = useReducedMotion();
  const rotate = useMotionValue(0);
  const scaleX = useMotionValue(1);
  const scaleY = useMotionValue(1);
  const ampRef = useRef(0);

  useAnimationFrame((time, delta) => {
    const dt = Math.min(0.05, delta / 1000);
    const targetAmp = isWiggling && !reducedMotion ? 1 : 0;
    // Smooth exponential blend so starting/stopping the sway never snaps!
    ampRef.current += (targetAmp - ampRef.current) * Math.min(1, dt * 6);
    const a = ampRef.current;

    if (a < 0.002) {
      if (rotate.get() !== 0) {
        rotate.set(0);
        scaleX.set(1);
        scaleY.set(1);
      }
      return;
    }

    const t = time / 1000;
    // Pure C-infinity continuous sine wave pendulum + volume-preserving squishy breath
    const sway = Math.sin(t * 2.4) * 4.2 * a;
    const breath = Math.cos(t * 4.8) * 0.026 * a;
    rotate.set(sway);
    scaleX.set(1 + breath);
    scaleY.set(1 - breath);
  });

  if (spotId === 'bush') {
    return (
      <motion.div
        className="spot-cover spot-bush"
        style={{ rotate, scaleX, scaleY, transformOrigin: 'center bottom' }}
        aria-hidden="true"
      >
        <motion.svg
          viewBox="0 0 120 84"
          className="spot-svg-half left-half"
          animate={isOpen ? { x: -30, rotate: -18, opacity: 0.42 } : { x: 0, rotate: 0, opacity: 1 }}
          transition={SPRING_SOFT}
        >
          <circle cx="42" cy="54" r="30" fill="#3DA57A" />
          <circle cx="76" cy="44" r="34" fill="#2B7A57" />
          <circle cx="34" cy="48" r="6" fill="#FF8FAB" />
          <circle cx="34" cy="48" r="2.5" fill="#FFE066" />
        </motion.svg>
        <motion.svg
          viewBox="0 0 120 84"
          className="spot-svg-half right-half"
          animate={isOpen ? { x: 30, rotate: 18, opacity: 0.42 } : { x: 0, rotate: 0, opacity: 1 }}
          transition={SPRING_SOFT}
        >
          <circle cx="44" cy="44" r="34" fill="#2B7A57" />
          <circle cx="78" cy="54" r="30" fill="#3DA57A" />
          <circle cx="84" cy="48" r="6" fill="#FFD166" />
          <circle cx="84" cy="48" r="2.5" fill="#FF6B6B" />
        </motion.svg>
      </motion.div>
    );
  }

  if (spotId === 'barn') {
    return (
      <motion.div
        className="spot-cover spot-barn"
        style={{ rotate, scaleX, scaleY, transformOrigin: 'center bottom' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 140 108" className="barn-frame-svg">
          <polygon points="70,6 132,42 8,42" fill="#D94848" stroke="#8C2626" strokeWidth="4" strokeLinejoin="round" />
          <rect x="18" y="42" width="104" height="62" rx="8" fill="#4A2511" />
        </svg>
        <motion.div
          className="barn-door left-door"
          animate={isOpen ? { rotateY: -115 } : { rotateY: 0 }}
          transition={SPRING_SOFT}
          style={{ transformPerspective: 200 }}
        />
        <motion.div
          className="barn-door right-door"
          animate={isOpen ? { rotateY: 115 } : { rotateY: 0 }}
          transition={SPRING_SOFT}
          style={{ transformPerspective: 200 }}
        />
      </motion.div>
    );
  }

  return (
    <motion.div
      className="spot-cover spot-gift"
      style={{ rotate, scaleX, scaleY, transformOrigin: 'center bottom' }}
      aria-hidden="true"
    >
      <motion.div
        className="gift-lid"
        animate={isOpen ? { y: -38, rotate: 20, opacity: 0.35 } : { y: 0, rotate: 0, opacity: 1 }}
        transition={SPRING_SOFT}
      >
        <span className="gift-bow">🎀</span>
      </motion.div>
      <div className="gift-box">
        <div className="gift-ribbon-v" />
      </div>
    </motion.div>
  );
}

function buildGuessOptions(target: PeekabooAnimal): PeekabooAnimal[] {
  const others = PEEKABOO_ANIMALS.filter((a) => a.id !== target.id);
  for (let i = others.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [others[i], others[j]] = [others[j], others[i]];
  }
  const choices = [target, others[0], others[1]];
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return choices;
}

export function PeekabooAnimals({
  gender = 'boy',
  nightMode = false,
  onComplete
}: {
  gender?: ChildGender;
  nightMode?: boolean;
  onComplete: (stickerId: string) => void;
}): JSX.Element {
  const isGirl = gender === 'girl';
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const sunUid = `pksun-${rawUid}`;
  const [mode, setMode] = useState<'peekaboo' | 'guess'>('peekaboo');
  const [animalIndex, setAnimalIndex] = useState(0);
  const [activeSpot, setActiveSpot] = useState<SpotId>('bush');
  const [stage, setStage] = useState<PeekStage>('hidden');
  const [pokeTick, setPokeTick] = useState(0);
  const [sunAngle, setSunAngle] = useState(0);
  const [cloudPop, setCloudPop] = useState(false);
  const [decoyBurst, setDecoyBurst] = useState<{ id: number; spot: SpotId; emoji: string; label: string } | null>(null);
  const [discoveredCount, setDiscoveredCount] = useState(0);
  const [guessTargetIdx, setGuessTargetIdx] = useState(0);
  const [guessOptions, setGuessOptions] = useState<PeekabooAnimal[]>(() =>
    buildGuessOptions(PEEKABOO_ANIMALS[0])
  );
  const [guessScore, setGuessScore] = useState(0);
  const [guessSolved, setGuessSolved] = useState(false);
  const [guessMsg, setGuessMsg] = useState('Ketuk kotak suara, lalu pilih hewannya!');
  const [rewarded, setRewarded] = useState(false);

  const timersRef = useRef<number[]>([]);
  const decoyTimerRef = useRef<number | null>(null);
  const guessTargetIdxRef = useRef(0);
  guessTargetIdxRef.current = guessTargetIdx;

  const currentAnimal = PEEKABOO_ANIMALS[animalIndex];
  const guessTarget = PEEKABOO_ANIMALS[guessTargetIdx];

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
    if (decoyTimerRef.current !== null) {
      window.clearTimeout(decoyTimerRef.current);
      decoyTimerRef.current = null;
    }
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    preloadVoices(
      PEEKABOO_ANIMALS.map((a) => a.voiceId).filter((v): v is VoiceClipId => Boolean(v))
    );
    preloadAnimalSfx(PEEKABOO_ANIMALS.map((a) => a.id));
    return () => {
      clearAllTimers();
      stopVoice();
    };
  }, [clearAllTimers]);

  function playGuessClue(animal: PeekabooAnimal): void {
    stopVoice();
    playRealAnimalSfx(animal.id);
  }

  function playAnimalSound(animal: PeekabooAnimal, sayCilukba = false): void {
    stopVoice();
    // 1. Authentic recorded animal sound shines immediately
    playRealAnimalSfx(animal.id);

    // 2. Follow smoothly with warm human voice right after 1.0s animal SFX finishes (0 overlap!)
    if (animal.voiceId) {
      playVoice(animal.voiceId, 1020);
    } else {
      const prefix = sayCilukba ? 'Cilukbaa! ' : '';
      const delayMs = animal.id === 'bunny' || animal.id === 'chick' ? 520 : 1020;
      scheduleTimer(() => {
        speakPhrase(`${prefix}${animal.soundWord} Ini ${animal.name}!`);
      }, delayMs);
    }
  }

  function startNewHideRound(): void {
    clearAllTimers();
    stopVoice();
    playRustleSound();
    triggerHaptic('tap');
    setStage('hidden');
    setDecoyBurst(null);
    setPokeTick(0);
    const nextAnimal = (animalIndex + 1 + Math.floor(Math.random() * 3)) % PEEKABOO_ANIMALS.length;
    const otherSpots = SPOTS.filter((s) => s.id !== activeSpot);
    const nextSpot = otherSpots[Math.floor(Math.random() * otherSpots.length)].id;
    setAnimalIndex(nextAnimal);
    setActiveSpot(nextSpot);
  }

  function handleSpotTap(spotId: SpotId): void {
    if (stage === 'popped') {
      if (spotId === activeSpot) {
        handlePokeAnimal();
      } else {
        startNewHideRound();
      }
      return;
    }

    if (spotId !== activeSpot) {
      const spotMeta = SPOTS.find((s) => s.id === spotId)!;
      triggerHaptic('tap');
      playGiggleFlutter();
      speakPhrase('Loh, kosong! Cari lagi yuk!');
      setDecoyBurst({ id: Date.now(), spot: spotId, emoji: spotMeta.decoyEmoji, label: spotMeta.decoyName });
      if (decoyTimerRef.current !== null) window.clearTimeout(decoyTimerRef.current);
      decoyTimerRef.current = window.setTimeout(() => {
        decoyTimerRef.current = null;
        setDecoyBurst(null);
      }, 1600);
      return;
    }

    if (stage === 'hidden') {
      clearAllTimers();
      triggerHaptic('tap');
      playRustleSound();
      playPeekAnticipation();
      speakPhrase('Ciluuuk...');
      setStage('peeking');
    } else if (stage === 'peeking') {
      clearAllTimers();
      triggerHaptic('success');
      playBoingSound();
      fireConfetti({ count: 36 });
      setStage('popped');
      setDecoyBurst(null);
      playAnimalSound(currentAnimal, true);

      setDiscoveredCount((prev) => {
        const next = prev + 1;
        if (next >= 5 && !rewarded) {
          setRewarded(true);
          scheduleTimer(() => {
            playSuccessChime();
            onComplete('sticker-peekaboo');
          }, 800);
        }
        return next;
      });
    }
  }

  function handlePokeAnimal(): void {
    clearAllTimers();
    triggerHaptic('tap');
    playBoingSound();
    const nextTick = pokeTick + 1;
    setPokeTick(nextTick);
    if (nextTick % 2 === 1) {
      stopVoice();
      playRealAnimalSfx(currentAnimal.id);
      scheduleTimer(() => speakPhrase('Hihi, geli ya!'), 480);
    } else {
      playAnimalSound(currentAnimal, false);
    }
  }

  function handleSunTap(): void {
    triggerHaptic('tap');
    playGiggleFlutter();
    setSunAngle((deg) => deg + 180);
  }

  function handleCloudTap(): void {
    triggerHaptic('tap');
    playBubblePop(560);
    setCloudPop(true);
    scheduleTimer(() => setCloudPop(false), 650);
  }

  const setupNextGuess = useCallback(
    (avoidIdx?: number): void => {
      clearAllTimers();
      stopVoice();
      const baseIdx = avoidIdx ?? guessTargetIdxRef.current;
      const nextIdx = (baseIdx + 1 + Math.floor(Math.random() * 4)) % PEEKABOO_ANIMALS.length;
      const target = PEEKABOO_ANIMALS[nextIdx];
      guessTargetIdxRef.current = nextIdx;
      setGuessTargetIdx(nextIdx);
      setGuessOptions(buildGuessOptions(target));
      setGuessSolved(false);
      setGuessMsg(`Siapa yang bunyi "${target.soundWord}"?`);
      scheduleTimer(() => playRealAnimalSfx(target.id), 440);
    },
    [clearAllTimers, scheduleTimer]
  );

  function answerGuess(choice: PeekabooAnimal): void {
    if (guessSolved) return;
    if (choice.id === guessTarget.id) {
      clearAllTimers();
      stopVoice();
      setGuessSolved(true);
      triggerHaptic('success');
      playBoingSound();
      playSuccessChime();
      fireConfetti({ count: 32 });
      playRealAnimalSfx(choice.id);
      setGuessMsg(`BAAA! Betul, itu ${choice.name} (${choice.soundWord})!`);
      const next = guessScore + 1;
      setGuessScore(next);
      if (next >= 3 && !rewarded) {
        setRewarded(true);
        onComplete('sticker-peekaboo');
      }
      const solvedIdx = guessTargetIdx;
      let queuedNext = false;
      const queueNextWithPause = (pauseMs: number) => {
        if (queuedNext) return;
        queuedNext = true;
        scheduleTimer(() => setupNextGuess(solvedIdx), pauseMs);
      };

      // Let real animal SFX finish cleanly (~1.07s), play full praise clip to completion,
      // then keep a calm 950ms silent pause before switching to the next animal puzzle.
      scheduleTimer(() => {
        const started = speakPhrase('Horeee! Betul sekali, kamu pintar!', 'id-ID', () => {
          queueNextWithPause(950);
        });
        if (!started) {
          queueNextWithPause(1400);
        } else {
          // Safety fallback in case browser audio context never fires onended
          scheduleTimer(() => queueNextWithPause(950), 5200);
        }
      }, 1150);
    } else {
      playBubblePop(250);
      setGuessMsg(`Itu ${choice.name}. Yuk dengar lagi!`);
      playGuessClue(guessTarget);
    }
  }

  return (
    <section className="game-clean-stage" aria-label="Cilukba Hewan">
      <div className="game-top-bar">
        <div className="chip-row" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'peekaboo'}
            className={`pill-btn touch-safe ${mode === 'peekaboo' ? 'is-active' : ''}`}
            onClick={() => {
              clearAllTimers();
              stopVoice();
              setMode('peekaboo');
            }}
          >
            🙈 Cilukba
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'guess'}
            className={`pill-btn touch-safe ${mode === 'guess' ? 'is-active' : ''}`}
            onClick={() => {
              setMode('guess');
              setupNextGuess();
            }}
          >
            🔊 Tebak ({guessScore})
          </button>
        </div>

        <div className="game-top-tools">
          <VisualStarMeter count={Math.min(5, mode === 'peekaboo' ? discoveredCount : guessScore)} total={5} />
          {mode === 'guess' && (
            <button
              type="button"
              className="icon-tool-btn touch-safe"
              onClick={() => playGuessClue(guessTarget)}
              aria-label="Putar suara hewan"
            >
              <IconSpeaker size={18} />
            </button>
          )}
        </div>
      </div>

      {mode === 'peekaboo' ? (
        <div className={`peekaboo-world pp-peekaboo-world is-${stage} ${isGirl ? 'is-lavender' : ''} ${nightMode ? 'is-night' : ''}`}>
          {/* Living Sky: 3D Clay Sun/Moon & Fluffy 3D Cloud */}
          <motion.button
            type="button"
            className="peek-sun-btn"
            onClick={handleSunTap}
            animate={{ rotate: sunAngle }}
            whileTap={{ scale: 1.15 }}
            transition={{ type: 'spring', stiffness: 120, damping: 14 }}
            aria-label={nightMode ? 'Bulan tersenyum' : 'Matahari tersenyum'}
          >
            <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true">
              <defs>
                <radialGradient id={sunUid} cx="34%" cy="28%" r="72%">
                  <stop offset="0%" stopColor="#FFF9D6" />
                  <stop offset="56%" stopColor="#FFD166" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </radialGradient>
              </defs>
              <circle cx="32" cy="32" r="22" fill={`url(#${sunUid})`} />
              {nightMode ? (
                <circle cx="40" cy="26" r="17" fill={isGirl ? '#181534' : '#0E1C38'} />
              ) : (
                <>
                  <ellipse cx="25" cy="23" rx="6.5" ry="3.2" fill="#FFFFFF" opacity="0.65" transform="rotate(-24 25 23)" />
                  <circle cx="25" cy="31" r="2.6" fill="#5A2812" />
                  <circle cx="39" cy="31" r="2.6" fill="#5A2812" />
                  <path d="M26 38Q32 43 38 38" stroke="#5A2812" strokeWidth="2.6" strokeLinecap="round" fill="none" />
                </>
              )}
            </svg>
          </motion.button>

          <motion.button
            type="button"
            className="peek-cloud-btn"
            onClick={handleCloudTap}
            animate={{ x: [0, 24, 0], scale: cloudPop ? 1.2 : 1 }}
            transition={{
              x: { duration: 8, repeat: Infinity, ease: 'easeInOut' },
              scale: SPRING_BOUNCY
            }}
            aria-label="Awan ceria"
          >
            <svg viewBox="0 0 84 44" width="66" height="36" aria-hidden="true">
              <defs>
                <radialGradient id={`${sunUid}-cld`} cx="40%" cy="24%" r="78%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor={nightMode ? '#8DA3D4' : '#DCEEFF'} />
                </radialGradient>
              </defs>
              <ellipse cx="42" cy="30" rx="28" ry="12" fill={`url(#${sunUid}-cld)`} />
              <circle cx="28" cy="22" r="14" fill={`url(#${sunUid}-cld)`} />
              <circle cx="50" cy="20" r="16" fill={`url(#${sunUid}-cld)`} />
              {cloudPop && <path d="M72 8L74 13L79 15L74 17L72 22L70 17L65 15L70 13Z" fill="#FFD166" />}
            </svg>
          </motion.button>

          {/* Dynamic Playful Prompt Banner */}
          <motion.div
            key={`${stage}-${decoyBurst?.id ?? 'none'}`}
            className="peek-banner-bubble"
            style={{ borderColor: stage === 'popped' ? currentAnimal.accent : undefined }}
            initial={{ scale: 0.94, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={SPRING_SOFT}
          >
            {stage === 'popped' ? (
              <strong style={{ color: currentAnimal.accent }}>
                BAAA! {currentAnimal.soundWord} Ini {currentAnimal.name}!
              </strong>
            ) : stage === 'peeking' ? (
              <strong>Ciluuuk... Ketuk lagi! 👀</strong>
            ) : decoyBurst ? (
              <strong>{decoyBurst.emoji} {decoyBurst.label} Cari yang goyang!</strong>
            ) : (
              <strong>Ada siapa yang goyang-goyang? 👆</strong>
            )}
          </motion.div>

          {/* Center Popped-Out Hero with Real Spring Physics */}
          <AnimatePresence>
            {stage === 'popped' && (
              <motion.button
                key={`hero-${currentAnimal.id}-${pokeTick}`}
                type="button"
                className="peek-hero-pop"
                onClick={handlePokeAnimal}
                initial={
                  pokeTick === 0
                    ? { y: 80, scale: 0.45, opacity: 0 }
                    : { y: -18, scaleX: 0.92, scaleY: 1.1, opacity: 1 }
                }
                animate={{ y: 0, scale: 1, scaleX: 1, scaleY: 1, opacity: 1 }}
                exit={{ y: 50, scale: 0.5, opacity: 0 }}
                whileTap={{ scaleX: 1.08, scaleY: 0.9 }}
                transition={SPRING_BOUNCY}
                aria-label={`Ketuk ${currentAnimal.name} untuk bersuara lagi`}
              >
                <span className="peek-speech-tag" style={{ backgroundColor: currentAnimal.accent }}>
                  {currentAnimal.soundWord}
                </span>
                {renderAnimalArt(currentAnimal, 152)}
                <span className="peek-poke-hint">Ketuk {currentAnimal.name} lagi! 👆</span>
              </motion.button>
            )}
          </AnimatePresence>

          {/* Meadow Hill + 3 Interactive Hiding Spots */}
          <div className="peek-meadow-hill" aria-hidden="true" />

          <div className="peek-spots-row">
            {SPOTS.map((spot) => {
              const isTarget = spot.id === activeSpot;
              const isWiggling = isTarget && stage === 'hidden';
              const isPeeking = isTarget && stage === 'peeking';
              const isOpen = isTarget && stage === 'popped';
              const hasDecoy = decoyBurst?.spot === spot.id;

              return (
                <motion.button
                  key={spot.id}
                  type="button"
                  className={`peek-spot-btn ${isWiggling ? 'is-wiggling' : ''} ${isPeeking ? 'is-peeking' : ''} ${isOpen ? 'is-popped' : ''}`}
                  onClick={() => handleSpotTap(spot.id)}
                  whileTap={{ scaleX: 1.06, scaleY: 0.93 }}
                  transition={SPRING_SOFT}
                  style={{ transformOrigin: 'center bottom' }}
                  aria-label={spot.label}
                >
                  {/* Smooth floating '?' clue */}
                  <AnimatePresence>
                    {isWiggling && (
                      <motion.span
                        className="peek-clue-badge"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: [0, -5, 0] }}
                        exit={{ opacity: 0, scale: 0.6 }}
                        transition={{
                          y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
                          opacity: { duration: 0.25 }
                        }}
                        aria-hidden="true"
                      >
                        ✨ ?
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {/* First-time tap finger guide */}
                  {discoveredCount === 0 && isWiggling && (
                    <span className="peek-finger-hint" aria-hidden="true">
                      <TapHintFinger size={36} />
                    </span>
                  )}

                  {/* Smooth curved decoy butterfly / bee / flower */}
                  <AnimatePresence>
                    {hasDecoy && decoyBurst && (
                      <motion.span
                        key={decoyBurst.id}
                        className="peek-decoy-float"
                        initial={{ y: 20, x: 0, scale: 0.4, opacity: 0 }}
                        animate={{ y: -64, x: [0, 12, -8, 10], scale: [0.5, 1.2, 1.05, 0.9], opacity: [0, 1, 1, 0] }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.45, ease: 'easeOut' }}
                        aria-hidden="true"
                      >
                        {decoyBurst.emoji}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {/* Animal peeking smoothly out on a real spring! */}
                  <AnimatePresence>
                    {isTarget && isPeeking && (
                      <motion.div
                        key={`peek-${currentAnimal.id}`}
                        className="peek-spot-actor"
                        initial={{ y: 34, scale: 0.65, opacity: 0 }}
                        animate={{ y: -40, scale: 1, opacity: 1 }}
                        exit={{ y: -64, scale: 1.1, opacity: 0 }}
                        transition={SPRING_BOUNCY}
                      >
                        {renderAnimalArt(currentAnimal, 94)}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* 60-120fps Continuous Harmonic Sway Cover */}
                  <SmoothHidingCover spotId={spot.id} isWiggling={isWiggling} isOpen={isOpen} />
                </motion.button>
              );
            })}
          </div>

          {/* Big Cheerful "Hide Again!" Button */}
          <AnimatePresence>
            {stage === 'popped' && (
              <motion.button
                type="button"
                className="peek-next-btn touch-safe"
                onClick={startNewHideRound}
                initial={{ y: 24, opacity: 0, scale: 0.88 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: 16, opacity: 0 }}
                whileTap={{ scale: 0.95 }}
                transition={SPRING_SOFT}
              >
                🙈 Sembunyi Lagi!
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={`guess-${guessScore}-${guessTarget.id}`}
            className="habit-visual-stage"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <motion.button
              type="button"
              className={`guess-mystery-box ${guessSolved ? 'is-solved' : ''}`}
              onClick={() => playGuessClue(guessTarget)}
              animate={guessSolved ? { scale: [0.9, 1.06, 1], y: 0 } : { y: [0, -6, 0] }}
              whileTap={{ scale: 0.94 }}
              transition={
                guessSolved
                  ? SPRING_BOUNCY
                  : { y: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' } }
              }
              aria-label="Dengarkan suara hewan misteri"
            >
              {guessSolved ? (
                renderAnimalArt(guessTarget, 108)
              ) : (
                <>
                  <span className="guess-q-mark">🎁</span>
                  <strong>Ketuk Dengar Suara 🔊</strong>
                </>
              )}
            </motion.button>

            <h2 className="edu-prompt-title">{guessMsg}</h2>

            <div className="guess-options-row">
              {guessOptions.map((choice) => (
                <motion.button
                  key={choice.id}
                  type="button"
                  className="edu-word-card touch-safe"
                  style={{ backgroundColor: choice.cardTint }}
                  whileTap={{ scale: 0.94 }}
                  transition={SPRING_SOFT}
                  onClick={() => answerGuess(choice)}
                >
                  {renderAnimalArt(choice, 68)}
                  <strong>{choice.name}</strong>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </section>
  );
}
