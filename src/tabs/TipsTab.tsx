import { useState, type JSX } from 'react';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  Search,
  Share2
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  EmptyStateIllustration,
  HomePlayIcon,
  PillarIcon,
  TipCategoryIcon
} from '../components/ModuleIcons.tsx';
import { MPASI_FOODS, MPASI_STAGES, type MpasiCategory } from '../data/mpasiData.ts';
import { HOME_PLAY_IDEAS } from '../data/routineData.ts';
import { AGE_PHASES, PILLAR_LABELS } from '../data/stimulationData.ts';
import { TIPS_DATA } from '../data/tipsData.ts';
import type { AgeBand } from '../lib/development.ts';
import type { MpasiFoodStatus } from '../lib/journalStorage.ts';
import { buildWhatsAppShareUrl } from '../lib/shareCard.ts';

interface Props {
  activeBand: AgeBand;
  savedTipIds: string[];
  triedMpasiFoods: Record<string, MpasiFoodStatus>;
  onToggleSaveTip: (tipId: string) => void;
  onToggleMpasiFood: (foodId: string) => void;
}

type TipsSection = 'panduan' | 'mpasi' | 'rumah';

const SECTION_TABS: Array<{ id: TipsSection; label: string }> = [
  { id: 'panduan', label: 'Panduan' },
  { id: 'mpasi', label: 'MPASI' },
  { id: 'rumah', label: 'Main di Rumah' }
];

const RED_FLAG_CHECKS = [
  'Belum tersenyum balik atau menoleh ke sumber suara di usia 3–4 bulan',
  'Tubuh sangat kaku/lemas atau kepala belum tegak di usia 5–6 bulan',
  'Belum menoleh saat dipanggil nama atau mengoceh di usia 9–12 bulan',
  'Belum mengucap 1 kata bermakna atau menunjuk di usia 15–18 bulan',
  'Kehilangan kemampuan bicara atau motorik yang sebelumnya sudah bisa'
];

const MPASI_CATS: Array<'Semua' | MpasiCategory> = [
  'Semua',
  'Karbohidrat',
  'Protein Hewani',
  'Protein Nabati',
  'Sayur',
  'Buah',
  'Lemak & Bumbu'
];

const SPRING_SNAPPY = { type: 'spring' as const, stiffness: 360, damping: 28 };

export function TipsTab({
  activeBand,
  savedTipIds,
  triedMpasiFoods,
  onToggleSaveTip,
  onToggleMpasiFood
}: Props): JSX.Element {
  const [section, setSection] = useState<TipsSection>('panduan');
  const [query, setQuery] = useState('');
  const [onlyAgeMatch, setOnlyAgeMatch] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);
  const [mpasiCat, setMpasiCat] = useState<'Semua' | MpasiCategory>('Semua');
  const [expandedTipId, setExpandedTipId] = useState<string | null>(null);
  const [redFlagOpen, setRedFlagOpen] = useState(false);

  const phaseShort = (id: string) => AGE_PHASES.find((p) => p.id === id)?.shortLabel ?? id;
  const qLower = query.trim().toLowerCase();

  const visibleTips = TIPS_DATA.filter((tip) => {
    if (onlyAgeMatch && !tip.ageBands.includes(activeBand)) return false;
    if (onlySaved && !savedTipIds.includes(tip.id)) return false;
    if (qLower) {
      const hay = `${tip.title} ${tip.hook} ${tip.category} ${tip.actionPoints.join(' ')}`.toLowerCase();
      if (!hay.includes(qLower)) return false;
    }
    return true;
  });

  const visibleHomeIdeas = HOME_PLAY_IDEAS.filter((idea) => {
    if (onlyAgeMatch && !idea.ageBands.includes(activeBand)) return false;
    if (qLower) {
      const hay = `${idea.title} ${idea.materials} ${PILLAR_LABELS[idea.pillar]}`.toLowerCase();
      if (!hay.includes(qLower)) return false;
    }
    return true;
  });

  const visibleMpasi = MPASI_FOODS.filter((f) => {
    if (mpasiCat !== 'Semua' && f.category !== mpasiCat) return false;
    if (qLower && !f.name.toLowerCase().includes(qLower)) return false;
    return true;
  });

  const triedCount = Object.keys(triedMpasiFoods).length;

  return (
    <div className="tab-stack">
      <header className="tips-simple-header">
        <div className="tips-simple-top">
          <div>
            <h1>Tips &amp; MPASI</h1>
            <span className="tips-simple-sub">
              Ringkas untuk {phaseShort(activeBand)} · Rujukan KIA, IDAI &amp; WHO
            </span>
          </div>
          <button
            type="button"
            className="tips-siaga-btn"
            onClick={() => setRedFlagOpen(true)}
          >
            <span className="tips-siaga-dot" aria-hidden="true" />
            <span>Tanda Siaga</span>
          </button>
        </div>

        <div className="tips-simple-controls">
          <div className="tips-3tab-track" role="tablist" aria-label="Kategori Tips">
            {SECTION_TABS.map((tab) => {
              const active = section === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`tips-3tab-btn ${active ? 'is-active' : ''}`}
                  onClick={() => setSection(tab.id)}
                >
                  {active && (
                    <motion.span
                      layoutId="tips-3tab-bg"
                      className="tips-3tab-bg"
                      transition={SPRING_SNAPPY}
                      aria-hidden="true"
                    />
                  )}
                  <span className="tips-3tab-label">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="tips-utility-row">
            <div className="tips-search-wrap">
              <Search size={15} className="tips-search-icon" aria-hidden="true" />
              <input
                type="search"
                className="tips-simple-search"
                placeholder={
                  section === 'mpasi'
                    ? 'Cari bahan MPASI...'
                    : section === 'rumah'
                      ? 'Cari ide main di rumah...'
                      : 'Cari topik: GTM, tidur, bicara...'
                }
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Cari tips parenting atau bahan MPASI"
              />
            </div>

            {section !== 'mpasi' && (
              <button
                type="button"
                className={`tips-util-toggle ${onlyAgeMatch ? 'is-active' : ''}`}
                aria-pressed={onlyAgeMatch}
                onClick={() => setOnlyAgeMatch((v) => !v)}
              >
                Usia {phaseShort(activeBand)}
              </button>
            )}

            {section === 'panduan' && (
              <button
                type="button"
                className={`tips-util-toggle ${onlySaved ? 'is-active' : ''}`}
                aria-pressed={onlySaved}
                onClick={() => setOnlySaved((v) => !v)}
              >
                <Bookmark size={13} fill={onlySaved ? 'currentColor' : 'none'} />
                <span>Simpan ({savedTipIds.length})</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {section !== 'mpasi' && qLower && visibleMpasi.length > 0 && (
        <div className="mpasi-search-hint">
          <span>
            Ada <strong>{visibleMpasi.length}</strong> bahan MPASI cocok dengan &ldquo;{query.trim()}&rdquo;
          </span>
          <button type="button" className="text-action-btn" onClick={() => setSection('mpasi')}>
            Lihat di MPASI →
          </button>
        </div>
      )}

      {section === 'mpasi' ? (
        <div className="tips-mpasi-stack">
          <section className="ed-card">
            <div className="section-head-compact">
              <h2>Panduan Tekstur MPASI</h2>
              <span className="pill-badge tabular">
                {triedCount}/{MPASI_FOODS.length} dicoba
              </span>
            </div>
            <div className="mpasi-stage-grid">
              {MPASI_STAGES.map((st) => (
                <div key={st.id} className="mpasi-stage-card">
                  <strong>{st.ageLabel}</strong>
                  <span>{st.texture}</span>
                  <small>{st.freq}</small>
                </div>
              ))}
            </div>
          </section>

          <section className="ed-card">
            <div className="section-head-compact">
              <h2>Tracker Bahan Pertama</h2>
              <span className="muted-mini">Ketuk 1x Cocok ✓ · 2x Reaksi ⚠</span>
            </div>
            <div className="tips-mpasi-cat-strip" role="tablist" aria-label="Jenis bahan MPASI">
              {MPASI_CATS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={mpasiCat === cat}
                  className={`pill-btn small ${mpasiCat === cat ? 'is-active' : ''}`}
                  onClick={() => setMpasiCat(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="mpasi-foods-grid">
              {visibleMpasi.map((food) => {
                const st = triedMpasiFoods[food.id];
                return (
                  <button
                    key={food.id}
                    type="button"
                    className={`mpasi-food-chip ${st === 'ok' ? 'is-ok' : st === 'reaction' ? 'is-reaction' : ''}`}
                    onClick={() => onToggleMpasiFood(food.id)}
                  >
                    <span>{food.name}</span>
                    <strong>{st === 'ok' ? '✓' : st === 'reaction' ? '⚠' : food.isAllergen ? '•' : ''}</strong>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      ) : section === 'rumah' ? (
        visibleHomeIdeas.length > 0 ? (
          <div className="tips-simple-grid">
            {visibleHomeIdeas.map((idea) => (
              <article key={idea.id} className="tips-calm-card">
                <div>
                  <div className="tips-calm-top">
                    <span className="tips-calm-cat">
                      <HomePlayIcon size={14} /> Tanpa Layar
                    </span>
                    <span className="tips-age-meta">
                      <PillarIcon pillar={idea.pillar} size={13} /> {PILLAR_LABELS[idea.pillar].split(' ')[0]}
                    </span>
                  </div>
                  <h2 className="tips-calm-title" style={{ marginTop: 10 }}>
                    {idea.title}
                  </h2>
                  <p className="tips-calm-hook" style={{ marginTop: 6 }}>
                    Bahan: {idea.materials}
                  </p>
                </div>
                <div className="tips-calm-footer">
                  <span className="tips-age-meta">Usia {idea.ageBands.map(phaseShort).join(' · ')}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <section className="ed-card empty-state-card">
            <EmptyStateIllustration size={52} />
            <p className="muted-copy">Tidak ada ide main yang cocok.</p>
            <button
              type="button"
              className="btn-outline small"
              onClick={() => {
                setQuery('');
                setOnlyAgeMatch(false);
              }}
            >
              Tampilkan Semua
            </button>
          </section>
        )
      ) : visibleTips.length > 0 ? (
        <div className="tips-simple-grid">
          {visibleTips.map((tip) => {
            const saved = savedTipIds.includes(tip.id);
            const isOpen = expandedTipId === tip.id;
            const shareText = `${tip.title}\n${tip.hook}\n\n- ${tip.actionPoints.join('\n- ')}\n(${tip.reminder})`;
            return (
              <article key={tip.id} className="tips-calm-card">
                <div>
                  <div className="tips-calm-top">
                    <span className="tips-calm-cat">
                      <TipCategoryIcon category={tip.category} size={14} />
                      {tip.category}
                    </span>
                    <div className="tips-calm-actions">
                      <a
                        className="tips-icon-action"
                        href={buildWhatsAppShareUrl(shareText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Bagikan ${tip.title} ke WhatsApp`}
                        title="Bagikan ke WhatsApp"
                      >
                        <Share2 size={14} />
                      </a>
                      <button
                        type="button"
                        className={`tips-icon-action ${saved ? 'is-saved' : ''}`}
                        onClick={() => onToggleSaveTip(tip.id)}
                        aria-pressed={saved}
                        aria-label={saved ? `Hapus ${tip.title} dari simpanan` : `Simpan ${tip.title}`}
                        title={saved ? 'Tersimpan' : 'Simpan panduan'}
                      >
                        <Bookmark size={14} fill={saved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>

                  <h2 className="tips-calm-title" style={{ marginTop: 10 }}>
                    {tip.title}
                  </h2>
                  <p className="tips-calm-hook" style={{ marginTop: 6 }}>
                    {tip.hook}
                  </p>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        style={{ overflow: 'hidden' }}
                      >
                        <ul className="tip-points" style={{ marginTop: 12 }}>
                          {tip.actionPoints.map((pt, idx) => (
                            <li key={idx}>{pt}</li>
                          ))}
                        </ul>
                        <div className="tip-reminder">{tip.reminder}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="tips-calm-footer">
                  <button
                    type="button"
                    className="tips-expand-btn"
                    onClick={() => setExpandedTipId(isOpen ? null : tip.id)}
                    aria-expanded={isOpen}
                  >
                    <span>{isOpen ? 'Tutup langkah' : '3 langkah praktis'}</span>
                    {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                  <span className="tips-age-meta">{tip.ageBands.map(phaseShort).join(' · ')}</span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="ed-card empty-state-card">
          <EmptyStateIllustration size={52} />
          <p className="muted-copy">Tidak ada panduan yang cocok.</p>
          <button
            type="button"
            className="btn-outline small"
            onClick={() => {
              setQuery('');
              setOnlyAgeMatch(false);
              setOnlySaved(false);
            }}
          >
            Reset Filter
          </button>
        </section>
      )}

      {redFlagOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Cek Siaga Tumbuh Kembang"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRedFlagOpen(false);
          }}
        >
          <div className="drawer-sheet">
            <div className="drawer-head">
              <div>
                <span className="eyebrow">Skrining Cepat</span>
                <h2>5 Tanda Perlu Konsultasi Dokter</h2>
              </div>
              <button type="button" className="btn-outline small" onClick={() => setRedFlagOpen(false)}>
                Tutup
              </button>
            </div>
            <div className="drawer-body">
              <p className="muted-copy">
                Bukan alat diagnosis. Jika menemui salah satu tanda berikut, konsultasikan ke bidan atau dokter anak:
              </p>
              <ul className="tip-points">
                {RED_FLAG_CHECKS.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
