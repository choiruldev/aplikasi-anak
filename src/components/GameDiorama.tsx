import { useId, type JSX } from 'react';
import { SimulationIcon } from './ModuleIcons.tsx';
import type { SimulationKey } from '../data/stimulationData.ts';

interface Props {
  moduleKey: SimulationKey;
  variant?: 'hero' | 'card';
  isNight?: boolean;
  palette?: 'sky' | 'lavender';
}

const PLANET_THEMES: Record<
  SimulationKey,
  { skyTop: string; skyBot: string; hill: string; hillDark: string; accent: string; accent2: string }
> = {
  peekaboo: { skyTop: '#B9E6FE', skyBot: '#FFF8E7', hill: '#66D69B', hillDark: '#237A5E', accent: '#10B981', accent2: '#F59E0B' },
  bubblepopper: { skyTop: '#BFE8FF', skyBot: '#F2FAFF', hill: '#7DD3FC', hillDark: '#1E5278', accent: '#0EA5E9', accent2: '#F472B6' },
  colors: { skyTop: '#FFE7D1', skyBot: '#FFFBF2', hill: '#FFCC99', hillDark: '#5A3A48', accent: '#FF6B57', accent2: '#F59E0B' },
  numbers: { skyTop: '#D6E4FF', skyBot: '#F5F8FF', hill: '#93B4FF', hillDark: '#273D73', accent: '#4F46E5', accent2: '#F59E0B' },
  sensory: { skyTop: '#CCFBF1', skyBot: '#F4FFFC', hill: '#6EE7B7', hillDark: '#1E6154', accent: '#0D9488', accent2: '#F59E0B' },
  alphabet: { skyTop: '#E5DCFF', skyBot: '#FAF7FF', hill: '#B8A4FF', hillDark: '#3A2E6E', accent: '#7C3AED', accent2: '#38BDF8' },
  shapes: { skyTop: '#D7F3FF', skyBot: '#F5FCFF', hill: '#7BD5FA', hillDark: '#1D506E', accent: '#0284C7', accent2: '#F59E0B' },
  puzzle: { skyTop: '#FFE8D6', skyBot: '#FFFBF7', hill: '#FDBA74', hillDark: '#5E3D2E', accent: '#EA580C', accent2: '#0EA5E9' },
  coloring: { skyTop: '#FCE7F3', skyBot: '#FFF9FC', hill: '#F9A8D4', hillDark: '#5B2B4B', accent: '#EC4899', accent2: '#F59E0B' },
  balloon: { skyTop: '#BAE6FD', skyBot: '#F0F9FF', hill: '#7DD3FC', hillDark: '#1D4E73', accent: '#0284C7', accent2: '#F43F5E' },
  trace: { skyTop: '#DCFCE7', skyBot: '#F5FFF8', hill: '#86EFAC', hillDark: '#1E5B3F', accent: '#16A34A', accent2: '#38BDF8' },
  motor: { skyTop: '#FEF3C7', skyBot: '#FFFDF2', hill: '#FCD34D', hillDark: '#634A1E', accent: '#D97706', accent2: '#10B981' },
  words: { skyTop: '#FFE4E6', skyBot: '#FFF8F9', hill: '#FDA4AF', hillDark: '#5D2B3A', accent: '#E11D48', accent2: '#F59E0B' },
  'body-emotions': { skyTop: '#E0E7FF', skyBot: '#F8F9FF', hill: '#A5B4FC', hillDark: '#2E356B', accent: '#4F46E5', accent2: '#F59E0B' },
  'size-sort': { skyTop: '#CCFBF1', skyBot: '#F2FFFD', hill: '#5EEAD4', hillDark: '#195754', accent: '#0D9488', accent2: '#F59E0B' },
  'good-habits': { skyTop: '#E0F2FE', skyBot: '#F5FBFF', hill: '#7DD3FC', hillDark: '#1C4B6E', accent: '#0284C7', accent2: '#10B981' },
  syllables: { skyTop: '#EDE9FE', skyBot: '#FAF8FF', hill: '#C4B5FD', hillDark: '#3A2E66', accent: '#7C3AED', accent2: '#F59E0B' },
  'math-patterns': { skyTop: '#DBEAFE', skyBot: '#F5F9FF', hill: '#93C5FD', hillDark: '#233F70', accent: '#2563EB', accent2: '#F59E0B' },
  'baby-soother': { skyTop: '#1E2A4A', skyBot: '#2E3D6B', hill: '#243B68', hillDark: '#1A2D54', accent: '#FCD34D', accent2: '#38BDF8' },
  'high-contrast': { skyTop: '#E2E8F0', skyBot: '#F8FAFC', hill: '#CBD5E1', hillDark: '#2A364F', accent: '#0F172A', accent2: '#F59E0B' },
  'tummy-time': { skyTop: '#D1FAE5', skyBot: '#F3FFF9', hill: '#6EE7B7', hillDark: '#1C5947', accent: '#059669', accent2: '#F59E0B' },
  'busy-board': { skyTop: '#D8F1FF', skyBot: '#F7FCFF', hill: '#86EFAC', hillDark: '#1E5B45', accent: '#0284C7', accent2: '#F59E0B' },
  'mini-kitchen': { skyTop: '#FFE9D6', skyBot: '#FFFBF5', hill: '#FCD34D', hillDark: '#5C4321', accent: '#F97316', accent2: '#10B981' },
  'kitten-care': { skyTop: '#FFE8D1', skyBot: '#FFFDF7', hill: '#93C5FD', hillDark: '#263B6B', accent: '#F08A4B', accent2: '#FFD166' }
};

/**
 * 2.5D/3D Stylized Clay Diorama Scene inspired by Petit Planet.
 * Uses pure GPU-composited CSS transforms (`translate3d`, `scale`, `rotate`) and `opacity`
 * for butter-smooth 60-120fps motion with zero layout/paint cost.
 */
export function GameDiorama({
  moduleKey,
  variant = 'card',
  isNight = false,
  palette = 'sky'
}: Props): JSX.Element {
  const th = PLANET_THEMES[moduleKey] ?? PLANET_THEMES.peekaboo;
  const rawId = useId();
  const uid = `pp-${moduleKey}-${variant}-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const nightSky = isNight || moduleKey === 'baby-soother';
  const isLavender = palette === 'lavender';
  const skyTop = nightSky
    ? isLavender
      ? '#161430'
      : '#0E1C38'
    : isLavender && moduleKey === 'peekaboo'
      ? '#DFD8FF'
      : th.skyTop;
  const skyBot = nightSky
    ? isLavender
      ? '#2D275C'
      : '#1D3563'
    : isLavender && moduleKey === 'peekaboo'
      ? '#EEF5FF'
      : th.skyBot;
  const hillColor = nightSky ? th.hillDark : isLavender && moduleKey === 'peekaboo' ? '#7CD9B4' : th.hill;

  const isHero = variant === 'hero';
  const vbW = isHero ? 420 : 220;
  const vbH = isHero ? 210 : 120;

  return (
    <div className={`pp-diorama is-${variant} ${nightSky ? 'is-night' : ''}`}>
      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="pp-diorama-svg"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyBot} />
          </linearGradient>
          <radialGradient id={`${uid}-sun`} cx="35%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#FFF7C7" />
            <stop offset="55%" stopColor="#FFD166" />
            <stop offset="100%" stopColor="#F59E0B" />
          </radialGradient>
          <radialGradient id={`${uid}-hill`} cx="50%" cy="15%" r="75%">
            <stop offset="0%" stopColor={hillColor} />
            <stop offset="100%" stopColor={nightSky ? '#102B3A' : th.accent} stopOpacity="0.88" />
          </radialGradient>
          <radialGradient id={`${uid}-cloud`} cx="40%" cy="25%" r="75%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor={nightSky ? '#7FA2D6' : '#DCEEFF'} />
          </radialGradient>
          <radialGradient id={`${uid}-bunny`} cx="38%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="72%" stopColor="#FFF7EE" />
            <stop offset="100%" stopColor="#E6D8CC" />
          </radialGradient>
          <radialGradient id={`${uid}-bub1`} cx="32%" cy="28%" r="68%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="40%" stopColor="#7DD3FC" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.85" />
          </radialGradient>
          <radialGradient id={`${uid}-bub2`} cx="32%" cy="28%" r="68%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="45%" stopColor="#FDE68A" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#F472B6" stopOpacity="0.82" />
          </radialGradient>
          <radialGradient id={`${uid}-clay1`} cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FFA899" />
            <stop offset="60%" stopColor="#FF5E4D" />
            <stop offset="100%" stopColor="#C83225" />
          </radialGradient>
          <radialGradient id={`${uid}-clay2`} cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FFF2A6" />
            <stop offset="60%" stopColor="#FFC93C" />
            <stop offset="100%" stopColor="#D9820B" />
          </radialGradient>
          <radialGradient id={`${uid}-clay3`} cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#A5D8FF" />
            <stop offset="60%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#035388" />
          </radialGradient>
        </defs>

        {/* Soft Petit Planet Sky */}
        <rect width={vbW} height={vbH} fill={`url(#${uid}-sky)`} />

        {/* Twinkling Golden Luca Stars */}
        <g className="pp-anim-star" style={{ transformOrigin: `${isHero ? 64 : 34}px ${isHero ? 42 : 24}px` }}>
          <path
            d={
              isHero
                ? 'M64 32 L66.8 39.2 L74 42 L66.8 44.8 L64 52 L61.2 44.8 L54 42 L61.2 39.2 Z'
                : 'M34 17 L35.8 22.2 L41 24 L35.8 25.8 L34 31 L32.2 25.8 L27 24 L32.2 22.2 Z'
            }
            fill="#FFD166"
            opacity={nightSky ? '0.95' : '0.85'}
          />
        </g>

        {nightSky && (
          <>
            <circle cx={vbW * 0.28} cy={vbH * 0.2} r={isHero ? 2.2 : 1.6} fill="#FFF3B0" opacity="0.85" />
            <circle cx={vbW * 0.68} cy={vbH * 0.16} r={isHero ? 2.5 : 1.8} fill="#BAE6FD" opacity="0.85" />
            <circle cx={vbW * 0.88} cy={vbH * 0.42} r={isHero ? 2 : 1.4} fill="#FFFFFF" opacity="0.65" />
          </>
        )}

        {/* 3D Clay Sun or Glowing Crescent Moon */}
        <g className="pp-anim-float-slow">
          <circle cx={vbW * 0.81} cy={vbH * 0.24} r={isHero ? 24 : 14} fill={`url(#${uid}-sun)`} />
          {nightSky ? (
            <circle cx={vbW * 0.81 + (isHero ? 9 : 5)} cy={vbH * 0.24 - (isHero ? 5 : 3)} r={isHero ? 20 : 12} fill={skyTop} />
          ) : (
            <ellipse
              cx={vbW * 0.81 - (isHero ? 7 : 4)}
              cy={vbH * 0.24 - (isHero ? 7 : 4)}
              rx={isHero ? 6.5 : 3.8}
              ry={isHero ? 3.5 : 2}
              fill="#FFFFFF"
              opacity="0.58"
              transform={`rotate(-24 ${vbW * 0.81 - (isHero ? 7 : 4)} ${vbH * 0.24 - (isHero ? 7 : 4)})`}
            />
          )}
        </g>

        {/* Floating Soft 3D Cloud */}
        <g className="pp-anim-cloud" opacity={nightSky ? '0.24' : '0.92'}>
          <ellipse cx={vbW * 0.22} cy={vbH * 0.32} rx={isHero ? 26 : 15} ry={isHero ? 12 : 7} fill={`url(#${uid}-cloud)`} />
          <circle cx={vbW * 0.22 - (isHero ? 11 : 6)} cy={vbH * 0.32 - (isHero ? 7 : 4)} r={isHero ? 13 : 7.5} fill={`url(#${uid}-cloud)`} />
          <circle cx={vbW * 0.22 + (isHero ? 8 : 5)} cy={vbH * 0.32 - (isHero ? 8 : 4.5)} r={isHero ? 15 : 8.5} fill={`url(#${uid}-cloud)`} />
        </g>

        {/* Curved Miniature Petit Planet Horizon */}
        <ellipse cx={vbW / 2} cy={vbH * 1.24} rx={vbW * 0.64} ry={vbH * 0.56} fill={`url(#${uid}-hill)`} />

        {/* Module-Specific Living 3D Subject */}
        {moduleKey === 'peekaboo' && (
          <>
            <g className="pp-anim-bunny">
              <g
                className="pp-anim-ear"
                style={{ transformOrigin: `${vbW * 0.46}px ${vbH * 0.52}px` }}
              >
                <ellipse
                  cx={vbW * 0.46}
                  cy={vbH * 0.36}
                  rx={isHero ? 10 : 6}
                  ry={isHero ? 25 : 15}
                  fill={`url(#${uid}-bunny)`}
                  transform={`rotate(-9 ${vbW * 0.46} ${vbH * 0.36})`}
                />
                <ellipse
                  cx={vbW * 0.46}
                  cy={vbH * 0.37}
                  rx={isHero ? 5 : 3}
                  ry={isHero ? 15 : 9}
                  fill="#FFB5A7"
                  transform={`rotate(-9 ${vbW * 0.46} ${vbH * 0.37})`}
                />
              </g>
              <g
                className="pp-anim-ear"
                style={{ transformOrigin: `${vbW * 0.54}px ${vbH * 0.52}px`, animationDelay: '0.25s' }}
              >
                <ellipse
                  cx={vbW * 0.54}
                  cy={vbH * 0.36}
                  rx={isHero ? 10 : 6}
                  ry={isHero ? 25 : 15}
                  fill={`url(#${uid}-bunny)`}
                  transform={`rotate(9 ${vbW * 0.54} ${vbH * 0.36})`}
                />
                <ellipse
                  cx={vbW * 0.54}
                  cy={vbH * 0.37}
                  rx={isHero ? 5 : 3}
                  ry={isHero ? 15 : 9}
                  fill="#FFB5A7"
                  transform={`rotate(9 ${vbW * 0.54} ${vbH * 0.37})`}
                />
              </g>
              <circle cx={vbW * 0.5} cy={vbH * 0.57} r={isHero ? 31 : 19} fill={`url(#${uid}-bunny)`} />
              <ellipse
                cx={vbW * 0.47}
                cy={vbH * 0.47}
                rx={isHero ? 10 : 6}
                ry={isHero ? 4.5 : 2.8}
                fill="#FFFFFF"
                opacity="0.82"
                transform={`rotate(-18 ${vbW * 0.47} ${vbH * 0.47})`}
              />
              <circle cx={vbW * 0.47} cy={vbH * 0.56} r={isHero ? 3.8 : 2.3} fill="#0F1E36" />
              <circle cx={vbW * 0.53} cy={vbH * 0.56} r={isHero ? 3.8 : 2.3} fill="#0F1E36" />
              <circle cx={vbW * 0.47 - 1.2} cy={vbH * 0.56 - 1.2} r={isHero ? 1.4 : 0.9} fill="#FFFFFF" />
              <circle cx={vbW * 0.53 - 1.2} cy={vbH * 0.56 - 1.2} r={isHero ? 1.4 : 0.9} fill="#FFFFFF" />
              <ellipse cx={vbW * 0.5} cy={vbH * 0.6} rx={isHero ? 4 : 2.5} ry={isHero ? 2.8 : 1.8} fill="#FF7A59" />
            </g>
            {/* Foreground 3D Clay Bushes */}
            <circle cx={vbW * 0.36} cy={vbH * 0.82} r={isHero ? 30 : 18} fill={nightSky ? '#1C6E58' : '#24A16D'} />
            <circle cx={vbW * 0.64} cy={vbH * 0.82} r={isHero ? 30 : 18} fill={nightSky ? '#1C6E58' : '#24A16D'} />
            <circle cx={vbW * 0.45} cy={vbH * 0.88} r={isHero ? 24 : 14} fill={nightSky ? '#25876C' : '#32BA80'} />
            <circle cx={vbW * 0.55} cy={vbH * 0.88} r={isHero ? 24 : 14} fill={nightSky ? '#25876C' : '#32BA80'} />
            <circle cx={vbW * 0.34} cy={vbH * 0.79} r={isHero ? 5.5 : 3.2} fill="#FFD166" />
            <circle cx={vbW * 0.66} cy={vbH * 0.78} r={isHero ? 5.5 : 3.2} fill="#FF9E8A" />
          </>
        )}

        {moduleKey === 'bubblepopper' && (
          <>
            <g className="pp-anim-bubble-a">
              <circle cx={vbW * 0.38} cy={vbH * 0.52} r={isHero ? 32 : 20} fill={`url(#${uid}-bub1)`} />
              <ellipse cx={vbW * 0.38 - (isHero ? 10 : 6)} cy={vbH * 0.52 - (isHero ? 11 : 7)} rx={isHero ? 9 : 5.5} ry={isHero ? 5 : 3} fill="#FFFFFF" opacity="0.88" transform={`rotate(-30 ${vbW * 0.38 - (isHero ? 10 : 6)} ${vbH * 0.52 - (isHero ? 11 : 7)})`} />
            </g>
            <g className="pp-anim-bubble-b">
              <circle cx={vbW * 0.62} cy={vbH * 0.46} r={isHero ? 24 : 15} fill={`url(#${uid}-bub2)`} />
              <ellipse cx={vbW * 0.62 - (isHero ? 7 : 4)} cy={vbH * 0.46 - (isHero ? 8 : 5)} rx={isHero ? 6.5 : 4} ry={isHero ? 3.5 : 2.2} fill="#FFFFFF" opacity="0.9" transform={`rotate(-30 ${vbW * 0.62 - (isHero ? 7 : 4)} ${vbH * 0.46 - (isHero ? 8 : 5)})`} />
            </g>
            <g className="pp-anim-float-slow">
              <circle cx={vbW * 0.52} cy={vbH * 0.72} r={isHero ? 16 : 10} fill={`url(#${uid}-bub1)`} />
            </g>
          </>
        )}

        {moduleKey === 'colors' && (
          <>
            <g className="pp-anim-orbit">
              <circle cx={vbW * 0.38} cy={vbH * 0.52} r={isHero ? 28 : 18} fill={`url(#${uid}-clay1)`} />
              <ellipse cx={vbW * 0.38 - 7} cy={vbH * 0.52 - 7} rx={isHero ? 7.5 : 5} ry={isHero ? 4 : 2.6} fill="#FFFFFF" opacity="0.58" transform={`rotate(-26 ${vbW * 0.38 - 7} ${vbH * 0.52 - 7})`} />
            </g>
            <g className="pp-anim-float-med">
              <circle cx={vbW * 0.62} cy={vbH * 0.46} r={isHero ? 25 : 16} fill={`url(#${uid}-clay2)`} />
              <ellipse cx={vbW * 0.62 - 6} cy={vbH * 0.46 - 6} rx={isHero ? 6.5 : 4.2} ry={isHero ? 3.5 : 2.2} fill="#FFFFFF" opacity="0.68" transform={`rotate(-26 ${vbW * 0.62 - 6} ${vbH * 0.46 - 6})`} />
            </g>
            <g className="pp-anim-float-slow">
              <circle cx={vbW * 0.51} cy={vbH * 0.7} r={isHero ? 23 : 15} fill={`url(#${uid}-clay3)`} />
              <ellipse cx={vbW * 0.51 - 6} cy={vbH * 0.7 - 6} rx={isHero ? 6 : 4} ry={isHero ? 3.2 : 2.1} fill="#FFFFFF" opacity="0.55" transform={`rotate(-26 ${vbW * 0.51 - 6} ${vbH * 0.7 - 6})`} />
            </g>
          </>
        )}

        {moduleKey === 'numbers' && (
          <>
            <g className="pp-anim-float-slow">
              <rect x={vbW * 0.31} y={vbH * 0.32} width={isHero ? 58 : 36} height={isHero ? 68 : 44} rx={isHero ? 16 : 11} fill={`url(#${uid}-clay3)`} transform={`rotate(-7 ${vbW * 0.38} ${vbH * 0.54})`} />
              <text x={vbW * 0.31 + (isHero ? 28 : 17)} y={vbH * 0.32 + (isHero ? 46 : 30)} textAnchor="middle" fontSize={isHero ? 34 : 22} fontWeight="900" fill="#FFFFFF" transform={`rotate(-7 ${vbW * 0.38} ${vbH * 0.54})`}>1</text>
            </g>
            <g className="pp-anim-float-med">
              <rect x={vbW * 0.52} y={vbH * 0.36} width={isHero ? 58 : 36} height={isHero ? 64 : 42} rx={isHero ? 16 : 11} fill={`url(#${uid}-clay2)`} transform={`rotate(8 ${vbW * 0.59} ${vbH * 0.56})`} />
              <text x={vbW * 0.52 + (isHero ? 29 : 18)} y={vbH * 0.36 + (isHero ? 45 : 29)} textAnchor="middle" fontSize={isHero ? 32 : 21} fontWeight="900" fill="#0F1E36" transform={`rotate(8 ${vbW * 0.59} ${vbH * 0.56})`}>2</text>
            </g>
          </>
        )}

        {moduleKey === 'sensory' && (
          <>
            <rect x={vbW * 0.25} y={vbH * 0.56} width={isHero ? 34 : 20} height={isHero ? 52 : 30} rx={isHero ? 10 : 6} fill="#FF6B57" />
            <rect x={vbW * 0.39} y={vbH * 0.50} width={isHero ? 34 : 20} height={isHero ? 58 : 36} rx={isHero ? 10 : 6} fill="#FFD166" />
            <rect x={vbW * 0.53} y={vbH * 0.44} width={isHero ? 34 : 20} height={isHero ? 64 : 42} rx={isHero ? 10 : 6} fill="#10B981" />
            <rect x={vbW * 0.67} y={vbH * 0.38} width={isHero ? 34 : 20} height={isHero ? 70 : 48} rx={isHero ? 10 : 6} fill="#38BDF8" />
            <g className="pp-anim-note">
              <circle cx={vbW * 0.46} cy={vbH * 0.32} r={isHero ? 11 : 7} fill="#0284C7" />
              <rect x={vbW * 0.46 + (isHero ? 7 : 4.5)} y={vbH * 0.14} width={isHero ? 6 : 4} height={isHero ? 30 : 20} rx="2" fill="#0284C7" />
              <path d={`M${vbW * 0.46 + (isHero ? 11 : 7)} ${vbH * 0.15} L${vbW * 0.46 + (isHero ? 28 : 18)} ${vbH * 0.19} L${vbW * 0.46 + (isHero ? 28 : 18)} ${vbH * 0.25} L${vbW * 0.46 + (isHero ? 11 : 7)} ${vbH * 0.21} Z`} fill="#0284C7" />
            </g>
          </>
        )}

        {moduleKey === 'balloon' && (
          <>
            <g className="pp-anim-bubble-a">
              <ellipse cx={vbW * 0.38} cy={vbH * 0.46} rx={isHero ? 24 : 15} ry={isHero ? 30 : 19} fill={`url(#${uid}-clay1)`} />
              <ellipse cx={vbW * 0.38 - 6} cy={vbH * 0.46 - 9} rx={isHero ? 6 : 3.8} ry={isHero ? 10 : 6} fill="#FFFFFF" opacity="0.52" transform={`rotate(-18 ${vbW * 0.38 - 6} ${vbH * 0.46 - 9})`} />
            </g>
            <g className="pp-anim-bubble-b">
              <ellipse cx={vbW * 0.62} cy={vbH * 0.52} rx={isHero ? 22 : 14} ry={isHero ? 28 : 17} fill={`url(#${uid}-clay2)`} />
              <ellipse cx={vbW * 0.62 - 5} cy={vbH * 0.52 - 8} rx={isHero ? 5 : 3.2} ry={isHero ? 9 : 5.5} fill="#FFFFFF" opacity="0.6" transform={`rotate(-18 ${vbW * 0.62 - 5} ${vbH * 0.52 - 8})`} />
            </g>
          </>
        )}
        {moduleKey === 'motor' && (
          <>
            {/* Bouncing 3D Clay Play Ball + Motion Arcs */}
            <ellipse cx={vbW * 0.5} cy={vbH * 0.82} rx={isHero ? 26 : 16} ry={isHero ? 7 : 4.2} fill="#0F1E36" opacity="0.14" />
            <g className="pp-anim-float-med">
              <circle cx={vbW * 0.5} cy={vbH * 0.52} r={isHero ? 32 : 20} fill={`url(#${uid}-clay2)`} />
              <path
                d={`M${vbW * 0.5 - (isHero ? 28 : 17)} ${vbH * 0.52} Q${vbW * 0.5} ${vbH * 0.52 - (isHero ? 14 : 9)} ${vbW * 0.5 + (isHero ? 28 : 17)} ${vbH * 0.52}`}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={isHero ? 5 : 3.2}
                strokeLinecap="round"
                opacity="0.72"
              />
              <circle cx={vbW * 0.5 + (isHero ? 14 : 9)} cy={vbH * 0.52 + (isHero ? 8 : 5)} r={isHero ? 7 : 4.2} fill="#10B981" opacity="0.85" />
              <ellipse
                cx={vbW * 0.5 - (isHero ? 10 : 6)}
                cy={vbH * 0.52 - (isHero ? 11 : 7)}
                rx={isHero ? 8.5 : 5.2}
                ry={isHero ? 4.5 : 2.8}
                fill="#FFFFFF"
                opacity="0.82"
                transform={`rotate(-28 ${vbW * 0.5 - (isHero ? 10 : 6)} ${vbH * 0.52 - (isHero ? 11 : 7)})`}
              />
            </g>
            <g className="pp-anim-star" style={{ transformOrigin: `${vbW * 0.72}px ${vbH * 0.36}px` }}>
              <circle cx={vbW * 0.72} cy={vbH * 0.36} r={isHero ? 6 : 3.8} fill="#FF6B57" />
            </g>
          </>
        )}
        {moduleKey === 'busy-board' && (
          <>
            <g className="pp-anim-orbit">
              <circle cx={vbW * 0.42} cy={vbH * 0.56} r={isHero ? 26 : 16} fill={`url(#${uid}-clay3)`} />
              <circle cx={vbW * 0.42} cy={vbH * 0.56} r={isHero ? 9 : 5.5} fill="#FFFFFF" />
            </g>
            <g className="pp-anim-float-med">
              <circle cx={vbW * 0.62} cy={vbH * 0.44} r={isHero ? 20 : 12.5} fill={`url(#${uid}-clay2)`} />
              <circle cx={vbW * 0.62} cy={vbH * 0.44} r={isHero ? 7 : 4.2} fill="#FFFFFF" />
            </g>
          </>
        )}

        {moduleKey === 'mini-kitchen' && (
          <>
            <g className="pp-anim-float-slow" opacity="0.86">
              <circle cx={vbW * 0.46} cy={vbH * 0.30} r={isHero ? 11 : 6.5} fill="#FFFFFF" />
              <circle cx={vbW * 0.56} cy={vbH * 0.24} r={isHero ? 13 : 8} fill="#FFFFFF" />
            </g>
            <rect
              x={vbW * 0.34}
              y={vbH * 0.48}
              width={vbW * 0.32}
              height={isHero ? 54 : 34}
              rx={isHero ? 18 : 11}
              fill={`url(#${uid}-clay3)`}
            />
            <ellipse cx={vbW * 0.5} cy={vbH * 0.48} rx={vbW * 0.16} ry={isHero ? 9 : 5.5} fill="#FFF4C2" />
            <circle cx={vbW * 0.44} cy={vbH * 0.47} r={isHero ? 7 : 4.5} fill="#F97316" />
            <circle cx={vbW * 0.56} cy={vbH * 0.47} r={isHero ? 7 : 4.5} fill="#10B981" />
          </>
        )}

        {moduleKey === 'kitten-care' && (
          <>
            <ellipse cx={vbW * 0.5} cy={vbH * 0.85} rx={isHero ? 36 : 22} ry={isHero ? 8 : 5} fill="#0F1E36" opacity="0.14" />
            <g className="pp-anim-float-med">
              {/* Cute standing kitten silhouette diorama */}
              <ellipse cx={vbW * 0.5} cy={vbH * 0.68} rx={isHero ? 20 : 12} ry={isHero ? 22 : 13} fill="#FFE6C7" />
              <ellipse cx={vbW * 0.5} cy={vbH * 0.71} rx={isHero ? 12 : 7} ry={isHero ? 13 : 8} fill="#FFFFFF" />
              {/* Ears */}
              <polygon
                points={`${vbW * 0.5 - (isHero ? 24 : 14)},${vbH * 0.42} ${vbW * 0.5 - (isHero ? 20 : 12)},${vbH * 0.22} ${vbW * 0.5 - (isHero ? 6 : 4)},${vbH * 0.34}`}
                fill="#F08A4B"
              />
              <polygon
                points={`${vbW * 0.5 + (isHero ? 24 : 14)},${vbH * 0.42} ${vbW * 0.5 + (isHero ? 20 : 12)},${vbH * 0.22} ${vbW * 0.5 + (isHero ? 6 : 4)},${vbH * 0.34}`}
                fill="#F08A4B"
              />
              {/* Head */}
              <ellipse cx={vbW * 0.5} cy={vbH * 0.43} rx={isHero ? 28 : 17} ry={isHero ? 22 : 14} fill="#FFE6C7" />
              {/* Eyes + Nose */}
              <circle cx={vbW * 0.5 - (isHero ? 10 : 6)} cy={vbH * 0.43} r={isHero ? 4.5 : 2.8} fill="#172033" />
              <circle cx={vbW * 0.5 + (isHero ? 10 : 6)} cy={vbH * 0.43} r={isHero ? 4.5 : 2.8} fill="#172033" />
              <ellipse cx={vbW * 0.5} cy={vbH * 0.48} rx={isHero ? 3.2 : 2} ry={isHero ? 2.2 : 1.4} fill="#FF7A93" />
              {/* Golden Bell */}
              <circle cx={vbW * 0.5} cy={vbH * 0.59} r={isHero ? 5 : 3.2} fill="#FFD166" />
            </g>
          </>
        )}
      </svg>

      {/* For modules without bespoke SVG character above, float a luminous 3D clay emblem over the living Petit Planet sky & horizon */}
      {!['peekaboo', 'bubblepopper', 'colors', 'numbers', 'sensory', 'balloon', 'motor', 'busy-board', 'mini-kitchen', 'kitten-care'].includes(moduleKey) && (
        <div className="pp-diorama-emblem pp-anim-float-med">
          <SimulationIcon moduleKey={moduleKey} size={isHero ? 60 : 38} />
        </div>
      )}
    </div>
  );
}
