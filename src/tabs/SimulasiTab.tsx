import { useState, type JSX } from 'react';
import { IconLock, IconStar } from '../components/Art.tsx';
import {
  EmptyStateIllustration,
  HeartIcon,
  PillarIcon,
  SimulationIcon
} from '../components/ModuleIcons.tsx';
import {
  AGE_PHASES,
  SIMULATION_MODULES,
  type SimulationKey
} from '../data/stimulationData.ts';
import {
  isModuleLockedByLimit,
  type AgeBand,
  type StimulationPillar
} from '../lib/development.ts';

interface Props {
  activeBand: AgeBand;
  isGameTimeUp: boolean;
  stickersCount: number;
  favoriteModules: string[];
  playCounts: Record<string, number>;
  onToggleFavorite: (key: SimulationKey) => void;
  onOpenStickerAlbum: () => void;
  onLaunchSimulation: (key: SimulationKey) => void;
  onOpenTimeLimitReset: () => void;
}

const PILLAR_FILTERS: Array<{ id: 'all' | StimulationPillar; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'kognitif', label: 'Kognitif' },
  { id: 'motor-halus', label: 'Halus' },
  { id: 'motor-kasar', label: 'Kasar' },
  { id: 'bahasa', label: 'Bahasa' }
];

function getMasteryBadge(plays: number): string {
  if (plays >= 3) return 'Mahir';
  if (plays >= 1) return 'Latih';
  return 'Kenal';
}

const FILTER_SESSION_KEY = 'cilukba_sim_filter_v1';

function readSavedFilters(): { onlyAgeMatch: boolean; onlyFavorites: boolean; pillarFilter: 'all' | StimulationPillar } {
  try {
    const raw = window.sessionStorage.getItem(FILTER_SESSION_KEY);
    if (!raw) return { onlyAgeMatch: true, onlyFavorites: false, pillarFilter: 'all' };
    const parsed = JSON.parse(raw) as Partial<{ onlyAgeMatch: boolean; onlyFavorites: boolean; pillarFilter: 'all' | StimulationPillar }>;
    return {
      onlyAgeMatch: typeof parsed.onlyAgeMatch === 'boolean' ? parsed.onlyAgeMatch : true,
      onlyFavorites: typeof parsed.onlyFavorites === 'boolean' ? parsed.onlyFavorites : false,
      pillarFilter: parsed.pillarFilter ?? 'all'
    };
  } catch {
    return { onlyAgeMatch: true, onlyFavorites: false, pillarFilter: 'all' };
  }
}

export function SimulasiTab({
  activeBand,
  isGameTimeUp,
  stickersCount,
  favoriteModules,
  playCounts,
  onToggleFavorite,
  onOpenStickerAlbum,
  onLaunchSimulation,
  onOpenTimeLimitReset
}: Props): JSX.Element {
  const initialFilters = readSavedFilters();
  const [onlyAgeMatch, setOnlyAgeMatch] = useState(initialFilters.onlyAgeMatch);
  const [onlyFavorites, setOnlyFavorites] = useState(initialFilters.onlyFavorites);
  const [pillarFilter, setPillarFilter] = useState<'all' | StimulationPillar>(initialFilters.pillarFilter);

  const persistFilters = (next: { onlyAgeMatch: boolean; onlyFavorites: boolean; pillarFilter: 'all' | StimulationPillar }) => {
    try {
      window.sessionStorage.setItem(FILTER_SESSION_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota / private mode
    }
  };

  const phaseMeta = AGE_PHASES.find((p) => p.id === activeBand);
  const ageRecommended = SIMULATION_MODULES.filter((m) => m.ageBands.includes(activeBand)).slice(0, 3);

  const matchesFilters = (key: SimulationKey, ageBands: AgeBand[], pillar: StimulationPillar): boolean => {
    if (onlyAgeMatch && !ageBands.includes(activeBand)) return false;
    if (onlyFavorites && !favoriteModules.includes(key)) return false;
    if (pillarFilter !== 'all' && pillar !== pillarFilter) return false;
    return true;
  };

  const babyTools = SIMULATION_MODULES.filter(
    (m) => m.isBabyTool && matchesFilters(m.key, m.ageBands, m.pillar)
  );
  const toddlerGames = SIMULATION_MODULES.filter(
    (m) => !m.isBabyTool && matchesFilters(m.key, m.ageBands, m.pillar)
  );

  const PILLAR_ACCENT: Record<StimulationPillar, string> = {
    kognitif: '#2563EB',
    'motor-halus': '#E05A3F',
    'motor-kasar': '#D97706',
    bahasa: '#1B7A57'
  };

  return (
    <div className="tab-stack">
      <header className="sim-wsc-header">
        <div className="sim-wsc-title-row">
          <div>
            <h1>Ruang Main</h1>
            <span className="muted-mini">21 modul offline · Jalur {phaseMeta?.shortLabel ?? '0–5 Thn'}</span>
          </div>
          <button
            type="button"
            className="sticker-album-pill"
            onClick={onOpenStickerAlbum}
            aria-label={`Album Stiker ${stickersCount} dari 14`}
          >
            <IconStar size={16} />
            <span className="tabular">{stickersCount}/14</span>
          </button>
        </div>

        <div className="sim-wsc-toolbar">
          <div className="sim-wsc-controls-row">
            <div className="sim-wsc-segment" role="group" aria-label="Filter usia">
              <button
                type="button"
                className={`sim-wsc-seg-btn ${onlyAgeMatch ? 'is-active' : ''}`}
                onClick={() => {
                  setOnlyAgeMatch(true);
                  persistFilters({ onlyAgeMatch: true, onlyFavorites, pillarFilter });
                }}
              >
                Usia {phaseMeta?.shortLabel}
              </button>
              <button
                type="button"
                className={`sim-wsc-seg-btn ${!onlyAgeMatch ? 'is-active' : ''}`}
                onClick={() => {
                  setOnlyAgeMatch(false);
                  persistFilters({ onlyAgeMatch: false, onlyFavorites, pillarFilter });
                }}
              >
                Semua (21)
              </button>
            </div>

            <button
              type="button"
              className={`pill-btn small ${onlyFavorites ? 'is-active' : ''}`}
              onClick={() => {
                const nextVal = !onlyFavorites;
                setOnlyFavorites(nextVal);
                persistFilters({ onlyAgeMatch, onlyFavorites: nextVal, pillarFilter });
              }}
            >
              <HeartIcon size={13} filled={onlyFavorites} /> Favorit ({favoriteModules.length})
            </button>
          </div>

          <div className="sim-wsc-pillar-strip" role="tablist" aria-label="Filter aspek">
            {PILLAR_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={pillarFilter === f.id}
                className={`pill-btn small ${pillarFilter === f.id ? 'is-active' : ''}`}
                onClick={() => {
                  setPillarFilter(f.id);
                  persistFilters({ onlyAgeMatch, onlyFavorites, pillarFilter: f.id });
                }}
              >
                {f.id !== 'all' && <PillarIcon pillar={f.id} size={13} />}
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {isGameTimeUp && (
          <div className="limit-warning-bar" role="status">
            <span>Timer 1–5 thn selesai</span>
            <button type="button" className="btn-outline small" onClick={onOpenTimeLimitReset}>
              Reset
            </button>
          </div>
        )}
      </header>

      {/* Recommended Curriculum Path */}
      {!onlyFavorites && pillarFilter === 'all' && (
        <section className="home-wsc-quest-box">
          <div className="section-head-compact">
            <h2>Jalur Belajar Hari Ini</h2>
            <span className="pill-badge">{phaseMeta?.shortLabel}</span>
          </div>
          <div className="spotlight-row">
            {ageRecommended.map((mod) => {
              const locked = isModuleLockedByLimit(mod.isBabyTool, isGameTimeUp);
              const count = playCounts[mod.key] ?? 0;
              return (
                <button
                  key={mod.key}
                  type="button"
                  className={`spotlight-tile ${locked ? 'is-locked' : ''}`}
                  style={{ ['--tile-tint' as string]: mod.surfaceTint }}
                  onClick={() => onLaunchSimulation(mod.key)}
                >
                  <SimulationIcon moduleKey={mod.key} size={38} />
                  <strong>{mod.title}</strong>
                  <span>{getMasteryBadge(count)} · {mod.goalLabel}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {babyTools.length > 0 && (
        <section className="sim-group">
          <div className="sim-group-head">
            <h2>Alat Bayi · 0–12 Bln</h2>
            <span className="pill-badge">Bebas Timer</span>
          </div>

          <div className="sim-icon-grid">
            {babyTools.map((mod) => {
              const isFav = favoriteModules.includes(mod.key);
              const count = playCounts[mod.key] ?? 0;
              return (
                <div
                  key={mod.key}
                  className="sim-tile-card"
                  style={{
                    ['--tile-tint' as string]: mod.surfaceTint,
                    ['--tile-accent' as string]: PILLAR_ACCENT[mod.pillar]
                  }}
                >
                  <div className="sim-tile-head">
                    <div className="sim-tile-icon-box">
                      <SimulationIcon moduleKey={mod.key} size={34} />
                    </div>
                    <div className="sim-tile-head-copy">
                      <h3>{mod.title}</h3>
                      <span className="sim-age-tag">
                        {mod.ageTag}{count > 0 ? ` · ×${count}` : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={`fav-icon-btn ${isFav ? 'is-fav' : ''}`}
                      onClick={() => onToggleFavorite(mod.key)}
                      aria-label={isFav ? `Hapus ${mod.title} dari favorit` : `Favoritkan ${mod.title}`}
                    >
                      <HeartIcon size={15} filled={isFav} />
                    </button>
                  </div>
                  <p className="sim-tile-sub">{mod.subtitle}</p>
                  <div className="sim-tile-bottom">
                    <span className="sim-goal-tag">{mod.goalLabel}</span>
                    <button type="button" className="btn-primary-calm small" onClick={() => onLaunchSimulation(mod.key)}>
                      Buka
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {toddlerGames.length > 0 && (
        <section className="sim-group">
          <div className="sim-group-head">
            <h2>Modul Belajar &amp; Game · 1–5 Thn</h2>
            <span className="muted-mini">{toddlerGames.length} modul</span>
          </div>

          <div className="sim-icon-grid">
            {toddlerGames.map((mod) => {
              const locked = isModuleLockedByLimit(mod.isBabyTool, isGameTimeUp);
              const isFav = favoriteModules.includes(mod.key);
              const count = playCounts[mod.key] ?? 0;
              return (
                <div
                  key={mod.key}
                  className={`sim-tile-card ${locked ? 'is-locked' : ''}`}
                  style={{
                    ['--tile-tint' as string]: mod.surfaceTint,
                    ['--tile-accent' as string]: PILLAR_ACCENT[mod.pillar]
                  }}
                >
                  <div className="sim-tile-head">
                    <div className="sim-tile-icon-box">
                      <SimulationIcon moduleKey={mod.key} size={34} />
                    </div>
                    <div className="sim-tile-head-copy">
                      <h3>{mod.title}</h3>
                      <span className="sim-age-tag">
                        {getMasteryBadge(count)} · {mod.ageTag}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={`fav-icon-btn ${isFav ? 'is-fav' : ''}`}
                      onClick={() => onToggleFavorite(mod.key)}
                      aria-label={isFav ? `Hapus ${mod.title} dari favorit` : `Favoritkan ${mod.title}`}
                    >
                      <HeartIcon size={15} filled={isFav} />
                    </button>
                  </div>

                  <p className="sim-tile-sub">{mod.subtitle}</p>

                  <div className="sim-tile-bottom">
                    <span className="sim-goal-tag">{mod.goalLabel}</span>
                    <button
                      type="button"
                      className={locked ? 'btn-outline small' : 'btn-primary-calm small'}
                      onClick={() => onLaunchSimulation(mod.key)}
                      disabled={locked}
                    >
                      {locked ? (
                        <>
                          <IconLock size={13} /> Batas
                        </>
                      ) : (
                        'Main'
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {babyTools.length === 0 && toddlerGames.length === 0 && (
        <section className="ed-card empty-state-card">
          <EmptyStateIllustration size={56} />
          <p className="muted-copy">Tidak ada modul di filter ini.</p>
          <button
            type="button"
            className="btn-outline small"
            onClick={() => {
              setOnlyAgeMatch(false);
              setOnlyFavorites(false);
              setPillarFilter('all');
            }}
          >
            Tampilkan Semua 21 Modul
          </button>
        </section>
      )}
    </div>
  );
}
