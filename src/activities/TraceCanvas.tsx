import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type JSX,
  type PointerEvent as ReactPointerEvent
} from 'react';
import { IconSpeaker } from '../components/Art.tsx';
import {
  playStepNote,
  playSuccessChime,
  playVoice,
  preloadVoices,
  speakPhrase,
  stopVoice,
  type VoiceClipId
} from '../lib/audio.ts';
import { advanceCheckpoint, sampleStrokes, type Point } from '../lib/geometry.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';

interface TraceGlyph {
  id: string;
  symbol: string;
  title: string;
  voiceId?: VoiceClipId;
  phrase?: string;
  strokes: Point[][];
}

const GLYPHS: TraceGlyph[] = [
  { id: 'line', symbol: '|', title: 'Garis Tegak', voiceId: 'trace-line', strokes: [[{ x: 160, y: 56 }, { x: 160, y: 264 }]] },
  {
    id: 'wave',
    symbol: '~',
    title: 'Ombak',
    phrase: 'Ikuti garis ombak pelan-pelan!',
    strokes: [[{ x: 56, y: 170 }, { x: 108, y: 108 }, { x: 160, y: 170 }, { x: 212, y: 230 }, { x: 264, y: 170 }]]
  },
  { id: 'zigzag', symbol: 'Z', title: 'Zig-Zag', voiceId: 'trace-zigzag', strokes: [[{ x: 84, y: 68 }, { x: 236, y: 68 }, { x: 84, y: 252 }, { x: 236, y: 252 }]] },
  {
    id: 'circle',
    symbol: 'O',
    title: 'Lingkaran',
    voiceId: 'trace-circle',
    strokes: [[{ x: 160, y: 56 }, { x: 96, y: 84 }, { x: 70, y: 160 }, { x: 96, y: 236 }, { x: 160, y: 264 }, { x: 224, y: 236 }, { x: 250, y: 160 }, { x: 224, y: 84 }, { x: 160, y: 56 }]]
  },
  {
    id: 'A',
    symbol: 'A',
    title: 'Huruf A',
    voiceId: 'trace-A',
    strokes: [[{ x: 160, y: 58 }, { x: 86, y: 258 }], [{ x: 160, y: 58 }, { x: 234, y: 258 }], [{ x: 112, y: 188 }, { x: 208, y: 188 }]]
  },
  {
    id: 'I',
    symbol: 'I',
    title: 'Huruf I',
    voiceId: 'trace-I',
    strokes: [[{ x: 118, y: 62 }, { x: 202, y: 62 }], [{ x: 160, y: 62 }, { x: 160, y: 258 }], [{ x: 118, y: 258 }, { x: 202, y: 258 }]]
  },
  {
    id: 'U',
    symbol: 'U',
    title: 'Huruf U',
    voiceId: 'trace-U',
    strokes: [[{ x: 92, y: 64 }, { x: 92, y: 198 }, { x: 118, y: 248 }, { x: 160, y: 260 }, { x: 202, y: 248 }, { x: 228, y: 198 }, { x: 228, y: 64 }]]
  },
  { id: '1', symbol: '1', title: 'Angka 1', voiceId: 'trace-1', strokes: [[{ x: 122, y: 96 }, { x: 166, y: 58 }, { x: 166, y: 260 }]] },
  {
    id: '2',
    symbol: '2',
    title: 'Angka 2',
    voiceId: 'trace-2',
    strokes: [[{ x: 96, y: 104 }, { x: 132, y: 62 }, { x: 194, y: 62 }, { x: 224, y: 102 }, { x: 206, y: 154 }, { x: 94, y: 256 }, { x: 230, y: 256 }]]
  },
  {
    id: '3',
    symbol: '3',
    title: 'Angka 3',
    voiceId: 'trace-3',
    strokes: [[{ x: 102, y: 78 }, { x: 164, y: 58 }, { x: 214, y: 90 }, { x: 196, y: 142 }, { x: 148, y: 158 }, { x: 208, y: 178 }, { x: 220, y: 228 }, { x: 162, y: 260 }, { x: 100, y: 238 }]]
  }
];

const CRAYON_COLORS: { hex: string; name: string }[] = [
  { hex: '#1F7A5C', name: 'Hijau' },
  { hex: '#E07A18', name: 'Jingga' },
  { hex: '#2D6CDF', name: 'Biru' },
  { hex: '#D8435E', name: 'Merah' },
  { hex: '#8045D9', name: 'Ungu' }
];

export function TraceCanvas({ onComplete }: { onComplete: (stickerId: string) => void }): JSX.Element {
  const [glyphIdx, setGlyphIdx] = useState(0);
  const [crayonColor, setCrayonColor] = useState(CRAYON_COLORS[0].hex);
  const glyph = GLYPHS[glyphIdx];

  // Track checkpoints AND stroke ranges so multi-stroke letters (A, I) guide each stroke clearly
  const { checkpoints, strokeRanges } = useMemo(() => {
    const ranges: { start: number; end: number }[] = [];
    const allPts: Point[] = [];
    for (const s of glyph.strokes) {
      const start = allPts.length;
      const pts = sampleStrokes([s], 28);
      allPts.push(...pts);
      ranges.push({ start, end: allPts.length });
    }
    return { checkpoints: allPts, strokeRanges: ranges };
  }, [glyph]);

  const [progressIdx, setProgressIdx] = useState(0);
  const [guideOffset, setGuideOffset] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trailsRef = useRef<Point[][]>([]);
  const isDrawingRef = useRef(false);
  const progressRef = useRef(0);
  const completedRef = useRef(false);
  const doneTimerRef = useRef<number | null>(null);
  const crayonColorRef = useRef(crayonColor);
  crayonColorRef.current = crayonColor;

  const activeStrokeIdx = useMemo(() => {
    for (let i = 0; i < strokeRanges.length; i++) {
      if (progressIdx < strokeRanges[i].end) return i;
    }
    return Math.max(0, strokeRanges.length - 1);
  }, [progressIdx, strokeRanges]);

  const speakGlyphPrompt = useCallback((g: TraceGlyph, delayMs = 0) => {
    if (g.voiceId) {
      playVoice(g.voiceId, delayMs);
    } else if (g.phrase) {
      speakPhrase(g.phrase);
    }
  }, []);

  const drawCanvas = useCallback(
    (prog: number, gOffset: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const targetSize = Math.round(320 * dpr);
      if (canvas.width !== targetSize || canvas.height !== targetSize) {
        canvas.width = targetSize;
        canvas.height = targetSize;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, 320, 320);

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const stroke of glyph.strokes) {
        ctx.beginPath();
        stroke.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.strokeStyle = '#E2EAE0';
        ctx.lineWidth = 40;
        ctx.stroke();

        ctx.beginPath();
        ctx.setLineDash([7, 9]);
        stroke.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.strokeStyle = '#92A69D';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Draw live finger trails directly from ref (0 React re-renders during drag)
      for (const stroke of trailsRef.current) {
        if (stroke.length === 1) {
          ctx.beginPath();
          ctx.arc(stroke[0].x, stroke[0].y, 13, 0, Math.PI * 2);
          ctx.fillStyle = crayonColorRef.current;
          ctx.fill();
          continue;
        }
        if (stroke.length < 2) continue;
        ctx.beginPath();
        stroke.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.strokeStyle = crayonColorRef.current;
        ctx.lineWidth = 26;
        ctx.stroke();
      }

      checkpoints.forEach((pt, idx) => {
        const done = idx < prog;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, done ? 7 : 5, 0, Math.PI * 2);
        ctx.fillStyle = done ? '#2B9361' : '#B7C6BE';
        ctx.fill();
      });

      // Soft guiding bead along the CURRENT stroke whenever child is at the start of any stroke
      const curRange = strokeRanges.find((r) => prog >= r.start && prog < r.end);
      if (curRange && prog === curRange.start) {
        const len = Math.max(1, curRange.end - curRange.start);
        const g = checkpoints[curRange.start + (gOffset % len)];
        if (g) {
          ctx.beginPath();
          ctx.arc(g.x, g.y, 12, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(247, 183, 49, 0.48)';
          ctx.fill();
        }
      }

      if (prog < checkpoints.length) {
        const target = checkpoints[prog];
        ctx.beginPath();
        ctx.arc(target.x, target.y, 18, 0, Math.PI * 2);
        ctx.fillStyle = '#F7B731';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#182421';
        ctx.stroke();
      }
    },
    [glyph, checkpoints, strokeRanges]
  );

  useEffect(() => {
    const voiceIds = GLYPHS.map((g) => g.voiceId).filter((v): v is VoiceClipId => Boolean(v));
    preloadVoices(['trace-clear', 'trace-done', ...voiceIds]);
    return () => {
      if (doneTimerRef.current !== null) window.clearTimeout(doneTimerRef.current);
      stopVoice();
    };
  }, []);

  useEffect(() => {
    trailsRef.current = [];
    progressRef.current = 0;
    completedRef.current = false;
    setProgressIdx(0);
    setGuideOffset(0);
    speakGlyphPrompt(glyph, 80);
  }, [glyph, speakGlyphPrompt]);

  // Guiding bead ticks whenever child is waiting at the start of any stroke (including stroke 2 & 3 of A/I)
  const isAtStrokeStart = strokeRanges.some((r) => progressIdx === r.start);
  useEffect(() => {
    if (!isAtStrokeStart || progressIdx >= checkpoints.length) return;
    const id = window.setInterval(() => {
      setGuideOffset((prev) => prev + 1);
    }, 180);
    return () => window.clearInterval(id);
  }, [isAtStrokeStart, progressIdx, checkpoints.length]);

  useEffect(() => {
    drawCanvas(progressIdx, guideOffset);
  }, [drawCanvas, progressIdx, guideOffset, crayonColor]);

  function toCanvasPoint(clientX: number, clientY: number): Point {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * 320,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * 320
    };
  }

  function checkProgress(pt: Point): void {
    const prev = progressRef.current;
    const next = advanceCheckpoint(pt, checkpoints, prev, 40);
    if (next > prev) {
      progressRef.current = next;
      setProgressIdx(next);
      triggerHaptic('tap');
      playStepNote(next);
      if (next >= checkpoints.length && !completedRef.current) {
        completedRef.current = true;
        triggerHaptic('success');
        fireConfetti();
        doneTimerRef.current = window.setTimeout(() => {
          doneTimerRef.current = null;
          playSuccessChime();
          onComplete('sticker-trace');
          playVoice('trace-done', 400);
        }, 220);
      }
    }
  }

  function onPointerDown(e: ReactPointerEvent<HTMLCanvasElement>): void {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic events
    }
    const pt = toCanvasPoint(e.clientX, e.clientY);
    isDrawingRef.current = true;
    trailsRef.current.push([pt]);
    checkProgress(pt);
    drawCanvas(progressRef.current, guideOffset);
  }

  function onPointerMove(e: ReactPointerEvent<HTMLCanvasElement>): void {
    if (!isDrawingRef.current) return;
    const pt = toCanvasPoint(e.clientX, e.clientY);
    const active = trailsRef.current[trailsRef.current.length - 1];
    if (active) {
      active.push(pt);
    } else {
      trailsRef.current.push([pt]);
    }
    checkProgress(pt);
    drawCanvas(progressRef.current, guideOffset);
  }

  function onPointerUp(e: ReactPointerEvent<HTMLCanvasElement>): void {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    isDrawingRef.current = false;
  }

  const isDone = progressIdx >= checkpoints.length;

  return (
    <section className="game-clean-stage" aria-label="Tebalkan Garis">
      <div className="game-top-bar">
        <span className="pill-badge">
          {glyph.title}
          {!isDone && glyph.strokes.length > 1 ? ` · Garis ${activeStrokeIdx + 1}/${glyph.strokes.length}` : ''}
        </span>
        <div className="game-top-tools">
          <button type="button" className="icon-tool-btn" onClick={() => speakGlyphPrompt(glyph)} aria-label="Dengar panduan">
            <IconSpeaker size={18} />
          </button>
          <button
            type="button"
            className="btn-outline touch-safe"
            onClick={() => {
              trailsRef.current = [];
              progressRef.current = 0;
              completedRef.current = false;
              setProgressIdx(0);
              setGuideOffset(0);
              drawCanvas(0, 0);
              playVoice('trace-clear');
            }}
          >
            Ulang
          </button>
        </div>
      </div>

      <div className="game-chip-scroll" role="tablist" aria-label="Pilih pola garis">
        {GLYPHS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={idx === glyphIdx}
            className={`trace-big-chip ${idx === glyphIdx ? 'is-active' : ''}`}
            onClick={() => setGlyphIdx(idx)}
          >
            {item.symbol}
          </button>
        ))}
      </div>

      <div className="trace-board-layout">
        <canvas
          ref={canvasRef}
          className="trace-canvas"
          style={{ touchAction: 'none' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
      </div>

      <div className="color-palette-bar" aria-label="Pilih warna krayon">
        {CRAYON_COLORS.map((c) => (
          <button
            key={c.hex}
            type="button"
            className={`palette-swatch-btn ${crayonColor === c.hex ? 'is-active' : ''}`}
            style={{ backgroundColor: c.hex }}
            onClick={() => setCrayonColor(c.hex)}
            aria-label={`Warna ${c.name}`}
          />
        ))}
      </div>

      {isDone && (
        <button
          type="button"
          className="btn-primary-calm"
          onClick={() => setGlyphIdx((prev) => (prev + 1) % GLYPHS.length)}
        >
          Pola Berikutnya →
        </button>
      )}
    </section>
  );
}
