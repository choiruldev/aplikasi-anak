import { useEffect, useRef, useState, type JSX } from 'react';
import {
  Check,
  ChevronRight,
  Flame,
  Play,
  Share2,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Moon
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GameDiorama } from '../components/GameDiorama.tsx';
import {
  KittenBuddy3D,
  type KittenMood,
  type KittenTouchZone
} from '../components/KittenBuddy3D.tsx';
import { LottieSparkleBadge } from '../components/LottieSparkleBadge.tsx';
import {
  AvatarIcon,
  PillarIcon,
  SimulationIcon
} from '../components/ModuleIcons.tsx';
import { ShareCardModal } from '../components/ShareCardModal.tsx';
import { DAILY_ROUTINES, ROUTINE_SLOT_LABELS } from '../data/routineData.ts';
import {
  AGE_PHASES,
  MILESTONES,
  PILLAR_LABELS,
  SIMULATION_MODULES,
  STIMULATION_MISSIONS,
  type SimulationKey
} from '../data/stimulationData.ts';
import { generateChildInsights } from '../lib/analytics.ts';
import { playGiggleFlutter, playNote, playSuccessChime } from '../lib/audio.ts';
import type { BabyCareData } from '../lib/babyCareStorage.ts';
import { fireCelebrationBurst, triggerHaptic } from '../lib/confetti.ts';
import type { AgeBand, AgeInfo } from '../lib/development.ts';
import { getDefaultMonthsForBand } from '../lib/growthReference.ts';
import type { JournalData } from '../lib/journalStorage.ts';
import type { ProfileAvatarId } from '../lib/profilesStorage.ts';
import { computePillarBalance } from '../lib/stats.ts';
import { todayKey, type ChildGender, type DailyProgress } from '../lib/storage.ts';

interface Props {
  childName: string;
  gender: ChildGender;
  avatarId: ProfileAvatarId;
  ageInfo: AgeInfo | null;
  activeBand: AgeBand;
  streakDays: number;
  nightMode?: boolean;
  onSelectBand: (band: AgeBand) => void;
  progress: DailyProgress;
  babyCare: BabyCareData;
  onToggleMission: (missionId: string) => void;
  onToggleRoutine: (routineId: string) => void;
  journal: JournalData;
  onOpenSimulation: (key: SimulationKey) => void;
  onOpenProfile: () => void;
  onOpenTabCatatan: () => void;
  onOpenTabSimulasi: () => void;
  onOpenStickerAlbum: () => void;
}

function getGreetingInfo(): { label: string; period: 'morning' | 'day' | 'evening' | 'night' } {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) return { label: 'Selamat Pagi', period: 'morning' };
  if (hour >= 11 && hour < 15) return { label: 'Selamat Siang', period: 'day' };
  if (hour >= 15 && hour < 19) return { label: 'Selamat Sore', period: 'evening' };
  return { label: 'Selamat Malam', period: 'night' };
}

const SPRING_SNAPPY = { type: 'spring' as const, stiffness: 360, damping: 28 };

export function StimulasiTab({
  childName,
  gender,
  avatarId,
  ageInfo,
  activeBand,
  streakDays,
  nightMode = false,
  onSelectBand,
  progress,
  babyCare,
  onToggleMission,
  onToggleRoutine,
  journal,
  onOpenSimulation,
  onOpenProfile,
  onOpenTabCatatan,
  onOpenTabSimulasi,
  onOpenStickerAlbum
}: Props): JSX.Element {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAllMissions, setShowAllMissions] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [heroKittenMood, setHeroKittenMood] = useState<KittenMood>(nightMode ? 'sleep' : 'wave');
  const [heroKittenSpeech, setHeroKittenSpeech] = useState<string>(
    `Halo ${childName}! Ketuk perut atau kepalaku yuk!`
  );
  const heroMoodTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setHeroKittenMood(nightMode ? 'sleep' : 'wave');
    const t = window.setTimeout(() => {
      if (!nightMode) setHeroKittenMood('idle');
    }, 1800);
    return () => {
      window.clearTimeout(t);
      if (heroMoodTimerRef.current !== null) window.clearTimeout(heroMoodTimerRef.current);
    };
  }, [nightMode]);

  function handleHeroKittenZone(zone: KittenTouchZone): void {
    const lines: Record<KittenTouchZone, string> = {
      head: 'Meong~ Enak dielus!',
      belly: 'Hihihi! Geli perutku!',
      paw: 'Tos dulu! Hai!',
      feet: 'Hup! Lompat tinggi!'
    };
    setHeroKittenSpeech(lines[zone]);
  }

  function handleHeroQuickFeed(): void {
    if (heroMoodTimerRef.current !== null) window.clearTimeout(heroMoodTimerRef.current);
    triggerHaptic('success');
    playNote(523.25, 0.14);
    window.setTimeout(() => playSuccessChime(), 220);
    setHeroKittenMood('eat');
    setHeroKittenSpeech('Slurp! Susu hangatnya enak!');
    heroMoodTimerRef.current = window.setTimeout(() => {
      setHeroKittenMood(nightMode ? 'sleep' : 'idle');
    }, 2000);
  }

  function handleHeroQuickDance(): void {
    if (heroMoodTimerRef.current !== null) window.clearTimeout(heroMoodTimerRef.current);
    triggerHaptic('tap');
    playGiggleFlutter();
    setHeroKittenMood('dance');
    setHeroKittenSpeech('Asyik! Ayo joget bareng!');
    heroMoodTimerRef.current = window.setTimeout(() => {
      setHeroKittenMood(nightMode ? 'sleep' : 'idle');
    }, 2800);
  }

  const today = todayKey();
  const greeting = getGreetingInfo();
  const activePhase = AGE_PHASES.find((p) => p.id === activeBand) ?? AGE_PHASES[3];
  const missions = STIMULATION_MISSIONS.filter((m) => m.ageBand === activeBand);
  const doneCount = missions.filter((m) => progress.completedMissions.includes(m.id)).length;

  const phaseMilestones = MILESTONES.filter((m) => m.ageBand === activeBand);
  const milestoneDone = phaseMilestones.filter((m) => journal.milestoneStatus[m.id]?.checked).length;

  const routines = DAILY_ROUTINES.filter((r) => r.ageBands.includes(activeBand));
  const doneRoutines = journal.completedRoutineIds[today] ?? [];
  const pillarBalance = computePillarBalance(progress, journal, activeBand);

  const months = ageInfo?.months ?? getDefaultMonthsForBand(activeBand);
  const insights = generateChildInsights({
    childName,
    gender,
    months,
    ageBand: activeBand,
    journal,
    progress,
    babyCare
  });

  const visibleMissions = showAllMissions ? missions : missions.slice(0, 3);

  const latestGrowth = journal.growthLogs[0];
  const latestKpsp = journal.kpspResults[0];
  const whoCard = insights.cards.find((c) => c.id === 'who-wfa');
  const whoValueLabel = latestGrowth?.weightKg ? `${latestGrowth.weightKg} kg` : 'Catat BB';
  const whoSubLabel = whoCard
    ? whoCard.title.includes('·')
      ? whoCard.title.split('·')[1].trim()
      : whoCard.title
    : latestKpsp
      ? `KPSP ${latestKpsp.yesCount}/${latestKpsp.totalCount}`
      : 'Cek kurva WHO';

  const quickPlayModules = SIMULATION_MODULES.filter(
    (m) => m.key !== insights.recommendedSim.key && m.ageBands.includes(activeBand)
  ).slice(0, 4);

  const handleMissionCheck = (missionId: string) => {
    const alreadyDone = progress.completedMissions.includes(missionId);
    triggerHaptic(alreadyDone ? 'tap' : 'success');
    if (!alreadyDone && doneCount + 1 >= missions.length && missions.length > 0) {
      fireCelebrationBurst();
    }
    onToggleMission(missionId);
  };

  const GreetingIcon =
    greeting.period === 'morning'
      ? Sunrise
      : greeting.period === 'day'
        ? Sun
        : greeting.period === 'evening'
          ? Sunset
          : Moon;

  return (
    <div className="home-wsc-stack">
      {/* 1. Clean Top Greeting + Warm Tonal Phase Switcher (Zero Card Box Wrapper!) */}
      <motion.header
        className="home-wsc-topbar"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
      >
        <div className="home-wsc-greeting-wrap">
          <div className="home-wsc-greeting-text">
            <span className="home-wsc-kicker">
              <GreetingIcon size={13} strokeWidth={2.4} />
              {greeting.label}
            </span>
            <h1 className="home-wsc-title">Halo, {childName}!</h1>
            <button type="button" className="home-wsc-subbtn" onClick={onOpenProfile}>
              <AvatarIcon avatarId={avatarId} size={16} />
              <span>
                {ageInfo ? `${ageInfo.label} · ` : ''}
                {gender === 'girl' ? 'Perempuan' : 'Laki-laki'} · {activePhase.shortLabel}
              </span>
              <ChevronRight size={13} />
            </button>
          </div>
        </div>

        <div className="home-wsc-phase-track" role="tablist" aria-label="Pilih rentang usia">
          {AGE_PHASES.map((phase) => {
            const active = phase.id === activeBand;
            return (
              <button
                key={phase.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`home-wsc-phase-btn ${active ? 'is-active' : ''}`}
                onClick={() => onSelectBand(phase.id)}
              >
                {active && (
                  <motion.span
                    layoutId="home-active-phase-bg"
                    className="home-wsc-phase-bg"
                    transition={SPRING_SNAPPY}
                    aria-hidden="true"
                  />
                )}
                <span className="home-wsc-phase-label">{phase.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </motion.header>

      {/* 2. Primary 12-Col Bento: Full-Body Talking-Tom Kitten Hero (Left) + Ribbon Metrics & Daily Quest (Right) */}
      <div className="home-wsc-bento">
        <motion.section
          className="home-wsc-story-hero home-kitten-hero-card"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.04, ease: 'easeOut' }}
          aria-label="Teman Kucing Interaktif Miko"
        >
          <div
            className={`home-kitten-hero-stage ${gender === 'girl' ? 'is-girl' : 'is-boy'} ${nightMode ? 'is-dark' : ''}`}
          >
            {/* Living 2.5D Mini Room Floor & Rug */}
            <div className="home-kitten-room-floor" aria-hidden="true">
              <span className="home-kitten-room-rug" />
            </div>

            <span className="home-wsc-story-badge">
              <Sparkles size={12} strokeWidth={2.4} />
              Teman Kucing 3D · Sentuh Miko!
            </span>

            <KittenBuddy3D
              variant="full"
              size={198}
              gender={gender}
              mood={heroKittenMood}
              speech={heroKittenSpeech}
              onZoneTap={handleHeroKittenZone}
            />
          </div>

          <div className="home-wsc-story-footer home-kitten-hero-footer">
            <div className="home-kitten-quick-row">
              <motion.button
                type="button"
                className="home-kitten-mini-btn"
                whileTap={{ scale: 0.94 }}
                onClick={handleHeroQuickFeed}
              >
                <span aria-hidden="true">🥛</span> Kasih Susu
              </motion.button>
              <motion.button
                type="button"
                className="home-kitten-mini-btn"
                whileTap={{ scale: 0.94 }}
                onClick={handleHeroQuickDance}
              >
                <span aria-hidden="true">🎵</span> Joget
              </motion.button>
              <motion.button
                type="button"
                className="home-kitten-mini-btn"
                whileTap={{ scale: 0.94 }}
                onClick={() => onOpenSimulation(insights.recommendedSim.key)}
              >
                <span aria-hidden="true">🎮</span> {insights.recommendedSim.title}
              </motion.button>
            </div>

            <motion.button
              type="button"
              className="btn-primary-calm home-wsc-play-cta"
              whileTap={{ scale: 0.97 }}
              transition={SPRING_SNAPPY}
              onClick={() => onOpenSimulation('kitten-care')}
            >
              <Play size={15} fill="currentColor" strokeWidth={2} />
              <span>Main &amp; Rawat Miko Penuh</span>
            </motion.button>
          </div>
        </motion.section>

        {/* Right Column: 2 Ribbon Metric Widgets + Tonal Daily Quest */}
        <motion.div
          className="home-wsc-right"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.08, ease: 'easeOut' }}
        >
          <div className="home-wsc-metrics-row">
            <button type="button" className="home-wsc-ribbon-card" onClick={onOpenTabCatatan}>
              <div className="home-wsc-ribbon-bar is-health" />
              <div className="home-wsc-ribbon-body">
                <span className="home-wsc-ribbon-label">Tumbuh WHO</span>
                <strong className="home-wsc-ribbon-value tabular">{whoValueLabel}</strong>
                <span className="home-wsc-ribbon-sub">{whoSubLabel}</span>
              </div>
            </button>

            <button type="button" className="home-wsc-ribbon-card" onClick={onOpenStickerAlbum}>
              <div className="home-wsc-ribbon-bar is-amber" />
              <div className="home-wsc-ribbon-body">
                <span className="home-wsc-ribbon-label">Stiker &amp; Streak</span>
                <strong className="home-wsc-ribbon-value tabular">{progress.stickers.length}/14</strong>
                <span className="home-wsc-ribbon-sub is-amber">
                  <Flame size={11} style={{ display: 'inline', verticalAlign: '-1px' }} /> {streakDays} hari aktif
                </span>
              </div>
            </button>
          </div>

          <section className="home-wsc-quest-box" aria-label="Jalur Misi Hari Ini">
            <div className="home-wsc-quest-head">
              <div className="home-section-title-group">
                <h2>Jalur Hari Ini</h2>
                {doneCount > 0 && doneCount === missions.length && (
                  <LottieSparkleBadge size={24} />
                )}
              </div>
              <div className="hero-badges-row">
                <span className="home-wsc-quest-progress tabular">
                  {doneCount}/{missions.length} selesai
                </span>
                {missions.length > 3 && (
                  <button
                    type="button"
                    className="text-action-btn"
                    onClick={() => setShowAllMissions((v) => !v)}
                  >
                    {showAllMissions ? 'Ringkas' : 'Semua'}
                  </button>
                )}
              </div>
            </div>

            <div className="mission-list">
              {visibleMissions.map((mission) => {
                const done = progress.completedMissions.includes(mission.id);
                const isOpen = expandedId === mission.id;
                const linkedMod = mission.linkedSimulation
                  ? SIMULATION_MODULES.find((s) => s.key === mission.linkedSimulation)
                  : undefined;

                return (
                  <motion.article
                    key={mission.id}
                    layout="position"
                    className={`mission-row-card ${done ? 'is-done' : ''}`}
                  >
                    <div className="mission-row-main">
                      <motion.button
                        type="button"
                        className={`mission-check-circle ${done ? 'is-done' : ''}`}
                        onClick={() => handleMissionCheck(mission.id)}
                        whileTap={{ scale: 0.84 }}
                        transition={SPRING_SNAPPY}
                        aria-pressed={done}
                        aria-label={`Tandai ${mission.title} selesai`}
                      >
                        <Check size={15} strokeWidth={3} />
                      </motion.button>

                      <button
                        type="button"
                        className="mission-info-btn"
                        onClick={() => setExpandedId(isOpen ? null : mission.id)}
                        aria-expanded={isOpen}
                      >
                        <strong>{mission.title}</strong>
                        <span className="mission-mini-meta">
                          {PILLAR_LABELS[mission.pillar]} · {mission.durationLabel}
                        </span>
                      </button>

                      {linkedMod && (
                        <motion.button
                          type="button"
                          className="mission-sim-icon-btn"
                          whileTap={{ scale: 0.92 }}
                          onClick={() => onOpenSimulation(linkedMod.key)}
                          aria-label={`Buka ${linkedMod.title}`}
                          title={linkedMod.title}
                        >
                          <SimulationIcon moduleKey={linkedMod.key} size={30} />
                        </motion.button>
                      )}
                    </div>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          className="mission-expanded-body"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22, ease: 'easeOut' }}
                          style={{ overflow: 'hidden' }}
                        >
                          <p className="muted-copy">{mission.summary}</p>
                          <ol className="mission-steps-list">
                            {mission.steps.map((step, i) => (
                              <li key={i}>{step}</li>
                            ))}
                          </ol>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.article>
                );
              })}
            </div>
          </section>
        </motion.div>
      </div>

      {/* 3. Quick-Play Horizontal Shelf (Mobile) / 4-Col Visual Grid (Desktop) */}
      {quickPlayModules.length > 0 && (
        <section className="home-wsc-shelf-section" aria-label="Lanjut main cepat">
          <div className="home-wsc-shelf-head">
            <h2>Lanjut Main Cepat</h2>
            <button type="button" className="text-action-btn" onClick={onOpenTabSimulasi}>
              Semua {SIMULATION_MODULES.length} Modul ›
            </button>
          </div>
          <div className="home-wsc-shelf-grid">
            {quickPlayModules.map((mod) => (
              <motion.button
                key={mod.key}
                type="button"
                className="home-wsc-shelf-card is-pp-card"
                whileTap={{ scale: 0.96 }}
                onClick={() => onOpenSimulation(mod.key)}
              >
                <div className="home-pp-shelf-stage">
                  <GameDiorama
                    moduleKey={mod.key}
                    variant="card"
                    isNight={nightMode}
                    palette={gender === 'girl' ? 'lavender' : 'sky'}
                  />
                </div>
                <div className="home-pp-shelf-body">
                  <strong>{mod.title}</strong>
                  <span>{mod.goalLabel}</span>
                </div>
              </motion.button>
            ))}
          </div>
        </section>
      )}

      {/* 4. Secondary 2-Col Bento: Smart Insights + Routine & 4-Pillar Balance */}
      <div className="home-wsc-secondary-grid">
        <section className="ed-card home-insight-card">
          <div className="insight-headline-row">
            <strong>{insights.headline}</strong>
            <button type="button" className="text-action-btn" onClick={onOpenTabCatatan}>
              Analisa &amp; KPSP →
            </button>
          </div>
          <div className="insight-pills-row">
            {insights.cards.slice(0, 2).map((card) => (
              <motion.button
                key={card.id}
                type="button"
                whileTap={{ scale: 0.97 }}
                className={`insight-chip tone-${card.tone}`}
                onClick={onOpenTabCatatan}
              >
                <span>{card.title}</span>
              </motion.button>
            ))}
          </div>
        </section>

        <section className="ed-card">
          <div className="section-head-compact">
            <h2>Rutinitas &amp; 4 Pilar</h2>
            <div className="hero-badges-row">
              <motion.button
                type="button"
                className="btn-outline small"
                whileTap={{ scale: 0.95 }}
                onClick={() => setShareOpen(true)}
              >
                <Share2 size={13} /> Kartu WA
              </motion.button>
              <button type="button" className="text-action-btn" onClick={onOpenTabCatatan}>
                Milestone {milestoneDone}/{phaseMilestones.length} →
              </button>
            </div>
          </div>

          <div className="routine-grid">
            {routines.map((item) => {
              const done = doneRoutines.includes(item.id);
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  className={`routine-chip-card ${done ? 'is-done' : ''}`}
                  onClick={() => {
                    triggerHaptic('tap');
                    onToggleRoutine(item.id);
                  }}
                  aria-pressed={done}
                >
                  <span className="routine-slot">{ROUTINE_SLOT_LABELS[item.slot]}</span>
                  <strong>{item.title}</strong>
                  <span className="routine-check">{done ? '✓' : '○'}</span>
                </motion.button>
              );
            })}
          </div>

          <div className="pillar-balance-grid" style={{ marginTop: '12px' }}>
            {pillarBalance.map((item) => {
              const shortLabel =
                item.pillar === 'motor-halus'
                  ? 'M. Halus'
                  : item.pillar === 'motor-kasar'
                    ? 'M. Kasar'
                    : PILLAR_LABELS[item.pillar].split(' ')[0];
              return (
                <div key={item.pillar} className="pillar-mini-tile">
                  <div className="pillar-mini-top">
                    <PillarIcon pillar={item.pillar} size={15} />
                    <span>{shortLabel}</span>
                    <strong className="tabular">{item.percent}%</strong>
                  </div>
                  <div className="linear-track thin" aria-hidden="true">
                    <motion.div
                      className="linear-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${item.percent}%` }}
                      transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <ShareCardModal
        open={shareOpen}
        cardParams={{
          childName,
          ageLabel: ageInfo?.label ?? activePhase.rangeLabel,
          phaseLabel: activePhase.shortLabel,
          achievedCount: milestoneDone,
          totalMilestones: phaseMilestones.length,
          stickersCount: progress.stickers.length,
          streakDays,
          whoSummary: insights.cards.find((c) => c.id === 'who-wfa')?.title.split('·')[1]?.trim(),
          pillarPercents: pillarBalance.map((p) => ({
            label: PILLAR_LABELS[p.pillar],
            percent: p.percent
          })),
          dateLabel: today
        }}
        shareText={`Pencapaian ${childName} (${ageInfo?.label ?? activePhase.shortLabel}) di Cilukba: Milestone ${milestoneDone}/${phaseMilestones.length}, Stiker ${progress.stickers.length}/14, Streak ${streakDays} hari!`}
        onClose={() => setShareOpen(false)}
      />
    </div>
  );
}
