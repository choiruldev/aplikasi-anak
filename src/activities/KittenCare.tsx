import { useEffect, useRef, useState, type JSX } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { VisualStarMeter } from '../components/Art.tsx';
import {
  KittenBuddy3D,
  type KittenMood,
  type KittenTouchZone
} from '../components/KittenBuddy3D.tsx';
import {
  playBubblePop,
  playGiggleFlutter,
  playNote,
  playRealAnimalSfx,
  playSuccessChime,
  stopVoice
} from '../lib/audio.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';
import type { ChildGender } from '../lib/storage.ts';

interface Props {
  gender?: ChildGender;
  nightMode?: boolean;
  childName?: string;
  onComplete: (stickerId: string) => void;
}

interface TreatItem {
  id: string;
  emoji: string;
  label: string;
  phrase: string;
}

const TREATS: TreatItem[] = [
  { id: 'milk', emoji: '🥛', label: 'Susu', phrase: 'Slurp! Susu hangatnya enak!' },
  { id: 'fish', emoji: '🐟', label: 'Ikan', phrase: 'Nyam nyam! Ikan favoritku!' },
  { id: 'berry', emoji: '🍓', label: 'Stroberi', phrase: 'Mmm manis segar sekali!' }
];

const ZONE_SPEECH: Record<KittenTouchZone, string> = {
  head: 'Meong~ Enak sekali dielus!',
  belly: 'Hihihi! Geli perutku!',
  paw: 'Tos dulu! Hai teman baik!',
  feet: 'Hup! Aku bisa lompat tinggi!'
};

export function KittenCare({
  gender = 'boy',
  nightMode = false,
  childName = 'Adik',
  onComplete
}: Props): JSX.Element {
  const [mood, setMood] = useState<KittenMood>(nightMode ? 'sleep' : 'wave');
  const [speech, setSpeech] = useState<string>(`Halo ${childName}! Sentuh aku atau ajak main ya!`);
  const [lampOff, setLampOff] = useState<boolean>(nightMode);
  const [showFoodTray, setShowFoodTray] = useState<boolean>(false);
  const [flyingTreat, setFlyingTreat] = useState<{ key: number; emoji: string } | null>(null);
  const [careScore, setCareScore] = useState<number>(0);
  const [rewarded, setRewarded] = useState<boolean>(false);

  const moodTimerRef = useRef<number | null>(null);
  const treatTickRef = useRef<number>(0);

  const isGirl = gender === 'girl';
  const isDarkRoom = lampOff || nightMode;

  useEffect(() => {
    const t = window.setTimeout(() => {
      if (!nightMode) setMood('idle');
    }, 1800);
    return () => {
      window.clearTimeout(t);
      if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
      stopVoice();
    };
  }, [nightMode]);

  function scheduleIdle(ms: number): void {
    if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
    moodTimerRef.current = window.setTimeout(() => {
      moodTimerRef.current = null;
      setMood((prev) => (prev === 'sleep' ? 'sleep' : 'idle'));
    }, ms);
  }

  function addCarePoint(): void {
    setCareScore((prev) => {
      const next = prev + 1;
      if (next >= 5 && !rewarded) {
        setRewarded(true);
        fireConfetti();
        onComplete('sticker-peekaboo');
      }
      return next;
    });
  }

  function handleZoneTap(zone: KittenTouchZone): void {
    if (lampOff) {
      setLampOff(false);
    }
    setShowFoodTray(false);
    setSpeech(ZONE_SPEECH[zone]);
    addCarePoint();
  }

  function handleFeedTreat(treat: TreatItem): void {
    triggerHaptic('success');
    if (lampOff) setLampOff(false);
    setShowFoodTray(false);
    treatTickRef.current += 1;
    setFlyingTreat({ key: treatTickRef.current, emoji: treat.emoji });
    setMood('eat');
    setSpeech(treat.phrase);
    playNote(523.25, 0.14);
    window.setTimeout(() => playSuccessChime(), 280);
    window.setTimeout(() => setFlyingTreat(null), 780);
    addCarePoint();
    scheduleIdle(2200);
  }

  function handleBath(): void {
    triggerHaptic('tap');
    if (lampOff) setLampOff(false);
    setShowFoodTray(false);
    setMood('bath');
    setSpeech('Wah segar! Buluku jadi wangi & bersih!');
    playBubblePop(440);
    window.setTimeout(() => playBubblePop(580), 170);
    window.setTimeout(() => playBubblePop(720), 340);
    addCarePoint();
    scheduleIdle(2800);
  }

  function handleDance(): void {
    triggerHaptic('success');
    if (lampOff) setLampOff(false);
    setShowFoodTray(false);
    setMood('dance');
    setSpeech('Asyik! Ayo joget & goyang bareng!');
    playGiggleFlutter();
    window.setTimeout(() => playNote(587.33, 0.16), 220);
    window.setTimeout(() => playNote(659.25, 0.16), 420);
    window.setTimeout(() => playNote(783.99, 0.22), 620);
    addCarePoint();
    scheduleIdle(3600);
  }

  function handleToggleSleep(): void {
    triggerHaptic('tap');
    setShowFoodTray(false);
    const nextOff = !lampOff;
    setLampOff(nextOff);
    if (nextOff) {
      if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
      setMood('sleep');
      setSpeech('Sst... lampu mati, bobo nyenyak ya~');
      playNote(329.63, 0.35);
    } else {
      setMood('wave');
      setSpeech(`Pagi ${childName}! Aku sudah segar lagi!`);
      playRealAnimalSfx('cat');
      scheduleIdle(2000);
    }
    addCarePoint();
  }

  return (
    <section className="game-clean-stage pp-kcare-root" aria-label="Teman Kucing 3D">
      {/* Top Progress Bar */}
      <div className="game-top-bar">
        <VisualStarMeter count={Math.min(careScore, 5)} total={5} />
        <span className="pp-kcare-hint-pill">
          {isDarkRoom ? '🌙 Mode Tidur' : '🐾 Sentuh kepala, perut, tangan, kaki!'}
        </span>
      </div>

      {/* 2.5D Cozy Living Room Stage (Talking Tom Style!) */}
      <div
        className={`pp-kroom-stage ${isGirl ? 'is-girl' : 'is-boy'} ${isDarkRoom ? 'is-dark' : ''}`}
      >
        {/* Background Room Decor: Window, Clouds/Stars, Hanging Lamp, Wooden Floor & Plush Rug */}
        <svg
          className="pp-kroom-bg"
          viewBox="0 0 380 390"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="kroom-wall" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={isDarkRoom ? '#182442' : isGirl ? '#F1ECFF' : '#DFF1FF'}
              />
              <stop
                offset="100%"
                stopColor={isDarkRoom ? '#25335E' : isGirl ? '#FFF6EC' : '#F4FAFF'}
              />
            </linearGradient>
            <linearGradient id="kroom-floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isDarkRoom ? '#2C273F' : '#F5DFC2'} />
              <stop offset="100%" stopColor={isDarkRoom ? '#1E1A2E' : '#E3BC8E'} />
            </linearGradient>
            <linearGradient id="kroom-win-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isDarkRoom ? '#0D1833' : '#8AD4FF'} />
              <stop offset="100%" stopColor={isDarkRoom ? '#263B70' : '#E8F7FF'} />
            </linearGradient>
          </defs>

          {/* Soft Pastel Room Wallpaper */}
          <rect x="0" y="0" width="380" height="295" fill="url(#kroom-wall)" />

          {/* Arched Window on Left-Center Wall */}
          <g transform="translate(26, 40)">
            <path
              d="M0 44C0 18 19 0 44 0C69 0 88 18 88 44V112H0V44Z"
              fill="url(#kroom-win-sky)"
              stroke={isDarkRoom ? '#3F4E7A' : '#FFFFFF'}
              strokeWidth="6"
            />
            {isDarkRoom ? (
              <>
                <circle cx="58" cy="36" r="13" fill="#FDE68A" />
                <circle cx="64" cy="32" r="11" fill="#17264D" />
                <circle cx="24" cy="30" r="2.2" fill="#FFF8C4" />
                <circle cx="34" cy="54" r="1.8" fill="#FFF8C4" />
                <circle cx="68" cy="68" r="2" fill="#FFF8C4" />
              </>
            ) : (
              <>
                <circle cx="62" cy="34" r="13" fill="#FFD166" />
                <g className="pp-anim-cloud">
                  <circle cx="28" cy="60" r="11" fill="#FFFFFF" opacity="0.92" />
                  <circle cx="42" cy="58" r="13" fill="#FFFFFF" opacity="0.92" />
                  <circle cx="54" cy="62" r="9" fill="#FFFFFF" opacity="0.92" />
                </g>
              </>
            )}
            {/* Window sill */}
            <rect x="-6" y="109" width="100" height="10" rx="5" fill={isDarkRoom ? '#485685' : '#FFFFFF'} />
          </g>

          {/* Subtle Cute Wall Shelf / Picture Frame on Right */}
          <g transform="translate(292, 68)" opacity={isDarkRoom ? '0.45' : '0.88'}>
            <rect x="0" y="0" width="54" height="44" rx="10" fill="#FFFFFF" />
            <rect x="6" y="6" width="42" height="32" rx="6" fill={isGirl ? '#FCE7F3' : '#E0F2FE'} />
            <circle cx="27" cy="22" r="9" fill="#FFD166" />
          </g>

          {/* Wooden Room Floor */}
          <rect x="0" y="292" width="380" height="98" fill="url(#kroom-floor)" />
          <line x1="0" y1="292" x2="380" y2="292" stroke={isDarkRoom ? '#3B3454' : '#D5A775'} strokeWidth="3" />

          {/* Plush Oval Rug where Miko Stands */}
          <ellipse
            cx="190"
            cy="346"
            rx="124"
            ry="30"
            fill={isDarkRoom ? '#313F6B' : isGirl ? '#E6DEFF' : '#CFE9FF'}
            stroke={isDarkRoom ? '#4A5B91' : '#FFFFFF'}
            strokeWidth="4"
          />
        </svg>

        {/* Interactive Ceiling Lamp Switch (Top-Right of Room) */}
        <motion.button
          type="button"
          className="pp-kroom-lamp-btn"
          whileTap={{ scale: 0.9, y: 4 }}
          onClick={handleToggleSleep}
          aria-label={isDarkRoom ? 'Nyalakan lampu kamar' : 'Matikan lampu kamar'}
          title={isDarkRoom ? 'Nyalakan Lampu' : 'Matikan Lampu'}
        >
          <span className="pp-kroom-lamp-cord" aria-hidden="true" />
          <span className={`pp-kroom-lamp-bulb ${isDarkRoom ? 'is-off' : 'is-on'}`} aria-hidden="true">
            {isDarkRoom ? '🌙' : '💡'}
          </span>
        </motion.button>

        {/* Flying Food Treat into Miko's Mouth */}
        <AnimatePresence>
          {flyingTreat && (
            <motion.span
              key={flyingTreat.key}
              className="pp-kroom-flying-treat"
              initial={{ opacity: 0, x: -70, y: 120, scale: 1.25 }}
              animate={{ opacity: [0, 1, 1, 0], x: 0, y: -26, scale: [1.25, 1.35, 0.7] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.72, ease: 'easeOut' }}
              aria-hidden="true"
            >
              {flyingTreat.emoji}
            </motion.span>
          )}
        </AnimatePresence>

        {/* Bouncing 3D Play Ball when Dancing */}
        <AnimatePresence>
          {mood === 'dance' && (
            <motion.span
              className="pp-kroom-play-ball"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1, y: [0, -34, 0, -24, 0], rotate: [0, 180, 360] }}
              exit={{ opacity: 0, scale: 0.4 }}
              transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
              aria-hidden="true"
            >
              ⚽
            </motion.span>
          )}
        </AnimatePresence>

        {/* FULL-BODY STANDING BABY KITTEN CENTER-STAGE */}
        <div className="pp-kroom-actor-slot">
          <KittenBuddy3D
            variant="full"
            size={232}
            gender={gender}
            mood={mood}
            speech={speech}
            onZoneTap={handleZoneTap}
          />
        </div>
      </div>

      {/* Expandable Mini Food Treat Tray */}
      <AnimatePresence>
        {showFoodTray && (
          <motion.div
            className="pp-kcare-treat-tray"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.18 }}
          >
            {TREATS.map((t) => (
              <motion.button
                key={t.id}
                type="button"
                className="pp-kcare-treat-chip"
                whileTap={{ scale: 0.9 }}
                onClick={() => handleFeedTreat(t)}
              >
                <span aria-hidden="true">{t.emoji}</span>
                <strong>{t.label}</strong>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4 Classic Talking-Tom Care Action Buttons */}
      <div className="pp-kcare-dock" role="group" aria-label="Menu rawat anak kucing">
        <motion.button
          type="button"
          className={`pp-kcare-btn is-feed ${showFoodTray || mood === 'eat' ? 'is-active' : ''}`}
          whileTap={{ scale: 0.92 }}
          onClick={() => {
            triggerHaptic('tap');
            setShowFoodTray((v) => !v);
          }}
        >
          <span className="pp-kcare-ico" aria-hidden="true">🥛</span>
          <span>Makan</span>
        </motion.button>

        <motion.button
          type="button"
          className={`pp-kcare-btn is-bath ${mood === 'bath' ? 'is-active' : ''}`}
          whileTap={{ scale: 0.92 }}
          onClick={handleBath}
        >
          <span className="pp-kcare-ico" aria-hidden="true">🫧</span>
          <span>Mandi</span>
        </motion.button>

        <motion.button
          type="button"
          className={`pp-kcare-btn is-play ${mood === 'dance' ? 'is-active' : ''}`}
          whileTap={{ scale: 0.92 }}
          onClick={handleDance}
        >
          <span className="pp-kcare-ico" aria-hidden="true">🎵</span>
          <span>Joget</span>
        </motion.button>

        <motion.button
          type="button"
          className={`pp-kcare-btn is-sleep ${isDarkRoom ? 'is-active' : ''}`}
          whileTap={{ scale: 0.92 }}
          onClick={handleToggleSleep}
        >
          <span className="pp-kcare-ico" aria-hidden="true">{isDarkRoom ? '☀️' : '🌙'}</span>
          <span>{isDarkRoom ? 'Bangun' : 'Tidur'}</span>
        </motion.button>
      </div>
    </section>
  );
}
