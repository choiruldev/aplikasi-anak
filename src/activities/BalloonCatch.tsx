import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type JSX,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent
} from 'react';
import { IconCamera, IconSpeaker, VisualStarMeter } from '../components/Art.tsx';
import {
  playBubblePop,
  playNote,
  playSuccessChime,
  playVoice,
  preloadVoices,
  speakPhrase,
  stopVoice
} from '../lib/audio.ts';
import { fireConfetti, triggerHaptic } from '../lib/confetti.ts';

interface BalloonColorDef {
  id: string;
  name: string;
  hex: string;
  note: number;
}

interface LiveBalloon {
  id: number;
  xPct: number; // 0..100
  yPct: number; // -15..112
  speed: number;
  swayPhase: number;
  swaySpeed: number;
  colorDef: BalloonColorDef;
  radius: number;
  shakeUntil: number;
}

interface PopBurst {
  x: number;
  y: number;
  color: string;
  ringRadius: number;
  ringAlpha: number;
  starY: number;
  starAlpha: number;
  sparks: { x: number; y: number; vx: number; vy: number; r: number; alpha: number }[];
}

const BALLOON_COLORS: BalloonColorDef[] = [
  { id: 'merah', name: 'Merah', hex: '#E53935', note: 261.63 },
  { id: 'kuning', name: 'Kuning', hex: '#F7B731', note: 329.63 },
  { id: 'hijau', name: 'Hijau', hex: '#2B9361', note: 349.23 },
  { id: 'biru', name: 'Biru', hex: '#1E88E5', note: 392.0 }
];

const TARGET_HITS = 6;

export function BalloonCatch({ onComplete }: { onComplete: (stickerId: string) => void }): JSX.Element {
  const [missionColorIdx, setMissionColorIdx] = useState(0);
  const [useCamera, setUseCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [hitCount, setHitCount] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [status, setStatus] = useState('Tangkap balon sesuai warna target!');

  const targetColor = BALLOON_COLORS[missionColorIdx % BALLOON_COLORS.length];

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const motionCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const prevFrameData = useRef<Uint8ClampedArray | null>(null);
  const animFrameId = useRef<number | null>(null);
  const balloonIdCounter = useRef(0);
  const balloonsRef = useRef<LiveBalloon[]>([]);
  const burstsRef = useRef<PopBurst[]>([]);
  const hitCountRef = useRef(0);
  const isDoneRef = useRef(false);
  const targetColorRef = useRef(targetColor);
  const doneTimeoutRef = useRef<number | null>(null);

  targetColorRef.current = targetColor;
  isDoneRef.current = isDone;

  const stopCamera = useCallback((): void => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    preloadVoices(['balloon-intro', 'balloon-camera-on', 'balloon-touch-mode', 'balloon-done']);
    return () => {
      if (doneTimeoutRef.current !== null) window.clearTimeout(doneTimeoutRef.current);
      stopVoice();
      stopCamera();
    };
  }, [stopCamera]);

  async function toggleCamera(): Promise<void> {
    if (useCamera) {
      stopCamera();
      setUseCamera(false);
      playVoice('balloon-touch-mode');
      return;
    }
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 320, height: 240 }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setUseCamera(true);
      playVoice('balloon-camera-on');
    } catch {
      setCameraError('Kamera tidak aktif — main dengan sentuhan jari ya!');
      setUseCamera(false);
    }
  }

  function createBalloon(target: BalloonColorDef, index?: number): LiveBalloon {
    const useTarget = index !== undefined ? index < 2 : Math.random() < 0.5;
    const colorDef = useTarget
      ? target
      : BALLOON_COLORS[
          index !== undefined ? index % BALLOON_COLORS.length : Math.floor(Math.random() * BALLOON_COLORS.length)
        ];
    return {
      id: ++balloonIdCounter.current,
      xPct: index !== undefined ? 14 + index * 14 + Math.random() * 4 : 12 + Math.random() * 76,
      yPct: index !== undefined ? 52 + index * 12 : 108 + Math.random() * 14,
      speed: 0.14 + Math.random() * 0.08,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 1.4 + Math.random() * 0.9,
      colorDef,
      radius: 31,
      shakeUntil: 0
    };
  }

  useEffect(() => {
    const initial: LiveBalloon[] = [];
    for (let i = 0; i < 6; i++) {
      initial.push(createBalloon(targetColor, i));
    }
    balloonsRef.current = initial;
    burstsRef.current = [];
    hitCountRef.current = 0;
    isDoneRef.current = false;
    setHitCount(0);
    setIsDone(false);
    setStatus(`Misi: Tangkap balon ${targetColor.name.toUpperCase()}!`);
  }, [missionColorIdx, targetColor]);

  const spawnPopBurst = useCallback((x: number, y: number, color: string) => {
    const sparks = Array.from({ length: 8 }, (_, idx) => {
      const angle = (idx / 8) * Math.PI * 2 + Math.random() * 0.3;
      const spd = 2.2 + Math.random() * 2.8;
      return {
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 0.8,
        r: 4 + Math.random() * 3,
        alpha: 1
      };
    });
    burstsRef.current.push({
      x,
      y,
      color,
      ringRadius: 18,
      ringAlpha: 1,
      starY: y,
      starAlpha: 1,
      sparks
    });
  }, []);

  const popBalloonAtIndex = useCallback(
    (index: number, visualX: number, visualY: number) => {
      if (isDoneRef.current) return;
      const balloon = balloonsRef.current[index];
      if (!balloon) return;
      const target = targetColorRef.current;

      if (balloon.colorDef.id !== target.id) {
        triggerHaptic('tap');
        playBubblePop(210);
        balloon.shakeUntil = performance.now() + 360;
        setStatus(`Itu ${balloon.colorDef.name}. Cari yang ${target.name}!`);
        return;
      }

      triggerHaptic('tap');
      playNote(balloon.colorDef.note, 0.35, 0.25);
      spawnPopBurst(visualX, visualY, balloon.colorDef.hex);

      // Respawn immediately from bottom
      balloonsRef.current[index] = createBalloon(target);

      const next = hitCountRef.current + 1;
      hitCountRef.current = next;
      setHitCount(next);

      if (next >= TARGET_HITS) {
        isDoneRef.current = true;
        setIsDone(true);
        triggerHaptic('success');
        fireConfetti();
        setStatus(`Hore! Semua balon ${target.name} tertangkap!`);
        doneTimeoutRef.current = window.setTimeout(() => {
          playSuccessChime();
          onComplete('sticker-balloon');
          playVoice('balloon-done', 300);
        }, 250);
      } else {
        setStatus(`Tepat! ${next}/${TARGET_HITS} balon ${target.name}`);
      }
    },
    [onComplete, spawnPopBurst]
  );

  // Smooth 60FPS GPU canvas loop (0 React re-renders per frame) — stops automatically when isDone!
  useEffect(() => {
    if (isDone) return;
    const arena = arenaRef.current;
    const canvas = canvasRef.current;
    if (!arena || !canvas) return;
    const maybeCtx = canvas.getContext('2d');
    if (!maybeCtx) return;
    const ctx: CanvasRenderingContext2D = maybeCtx;

    let width = arena.clientWidth || 340;
    let height = arena.clientHeight || 340;
    const dpr = window.devicePixelRatio || 1;

    function resize(): void {
      if (!arena || !canvas) return;
      width = arena.clientWidth || 340;
      height = arena.clientHeight || 340;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }
    resize();
    window.addEventListener('resize', resize);

    let lastTime = performance.now();
    let motionTick = 0;

    function loop(now: number): void {
      if (isDoneRef.current) return;
      const dtMs = Math.min(34, now - lastTime);
      const dt = dtMs / 1000;
      lastTime = now;

      // Camera AR motion check (throttled ~15fps to save mobile CPU)
      motionTick += dtMs;
      if (useCamera && motionTick > 66 && videoRef.current && motionCanvasRef.current) {
        motionTick = 0;
        const video = videoRef.current;
        const mCanvas = motionCanvasRef.current;
        const mCtx = mCanvas.getContext('2d', { willReadFrequently: true });
        if (mCtx && video.readyState >= 2) {
          mCtx.drawImage(video, 0, 0, 48, 36);
          const data = mCtx.getImageData(0, 0, 48, 36).data;
          if (prevFrameData.current) {
            const prev = prevFrameData.current;
            for (let idx = 0; idx < balloonsRef.current.length; idx++) {
              const b = balloonsRef.current[idx];
              if (b.colorDef.id !== targetColorRef.current.id) continue;
              const pxX = Math.floor(((100 - b.xPct) / 100) * 48);
              const pxY = Math.floor((b.yPct / 100) * 36);
              let score = 0;
              for (let dy = -2; dy <= 2; dy++) {
                for (let dx = -2; dx <= 2; dx++) {
                  const cx = pxX + dx;
                  const cy = pxY + dy;
                  if (cx >= 0 && cx < 48 && cy >= 0 && cy < 36) {
                    const pIdx = (cy * 48 + cx) * 4;
                    if (Math.abs(data[pIdx] - prev[pIdx]) + Math.abs(data[pIdx + 1] - prev[pIdx + 1]) > 65) {
                      score++;
                    }
                  }
                }
              }
              if (score >= 6) {
                const vx = (b.xPct / 100) * width;
                const vy = (b.yPct / 100) * height;
                popBalloonAtIndex(idx, vx, vy);
                break;
              }
            }
          }
          prevFrameData.current = new Uint8ClampedArray(data);
        }
      }

      // Update balloons
      const list = balloonsRef.current;
      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        b.yPct -= b.speed * (dtMs / 16);
        b.swayPhase += b.swaySpeed * dt;
        if (b.yPct < -16) {
          list[i] = createBalloon(targetColorRef.current);
        }
      }

      // Update bursts
      const bursts = burstsRef.current;
      for (let i = bursts.length - 1; i >= 0; i--) {
        const br = bursts[i];
        br.ringRadius += dt * 130;
        br.ringAlpha -= dt * 2.5;
        br.starY -= dt * 65;
        br.starAlpha -= dt * 1.9;
        for (const sp of br.sparks) {
          sp.x += sp.vx * (dtMs / 16);
          sp.y += sp.vy * (dtMs / 16);
          sp.vy += dt * 6;
          sp.alpha -= dt * 2.3;
        }
        if (br.ringAlpha <= 0 && br.starAlpha <= 0) {
          bursts.splice(i, 1);
        }
      }

      // Draw frame
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        const shakeOffset = b.shakeUntil > now ? Math.sin(now * 0.05) * 7 : 0;
        const cx = (b.xPct / 100) * width + Math.sin(b.swayPhase) * 8 + shakeOffset;
        const cy = (b.yPct / 100) * height;
        const rx = b.radius * 0.85;
        const ry = b.radius * 0.96;

        // String
        ctx.beginPath();
        ctx.moveTo(cx, cy + ry + 3);
        ctx.quadraticCurveTo(cx + Math.sin(b.swayPhase) * 6, cy + ry + 15, cx - 2, cy + ry + 28);
        ctx.strokeStyle = '#6E7A74';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Knot
        ctx.beginPath();
        ctx.moveTo(cx - 4, cy + ry + 4);
        ctx.lineTo(cx + 4, cy + ry + 4);
        ctx.lineTo(cx, cy + ry - 1);
        ctx.closePath();
        ctx.fillStyle = b.colorDef.hex;
        ctx.fill();

        // Balloon body
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fillStyle = b.colorDef.hex;
        ctx.fill();
        ctx.lineWidth = 2.8;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        // Highlight shine
        ctx.beginPath();
        ctx.ellipse(cx - rx * 0.34, cy - ry * 0.34, rx * 0.24, ry * 0.36, -0.35, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
        ctx.fill();
      }

      // Draw bursts
      for (const br of bursts) {
        if (br.ringAlpha > 0) {
          ctx.beginPath();
          ctx.arc(br.x, br.y, br.ringRadius, 0, Math.PI * 2);
          ctx.strokeStyle = br.color;
          ctx.globalAlpha = Math.max(0, br.ringAlpha);
          ctx.lineWidth = 4;
          ctx.stroke();
        }
        for (const sp of br.sparks) {
          if (sp.alpha > 0) {
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
            ctx.fillStyle = br.color;
            ctx.globalAlpha = Math.max(0, sp.alpha);
            ctx.fill();
          }
        }
        if (br.starAlpha > 0) {
          ctx.globalAlpha = Math.max(0, br.starAlpha);
          ctx.font = '28px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('⭐', br.x, br.starY);
        }
        ctx.globalAlpha = 1;
      }

      ctx.restore();
      animFrameId.current = requestAnimationFrame(loop);
    }

    animFrameId.current = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('resize', resize);
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, [useCamera, isDone, popBalloonAtIndex]);

  function handleCanvasPointerDown(e: ReactPointerEvent<HTMLDivElement>): void {
    if (isDoneRef.current) return;
    const arena = arenaRef.current;
    if (!arena) return;
    const rect = arena.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const width = rect.width || 340;
    const height = rect.height || 340;

    // Hit test topmost balloon first with toddler-friendly +16px forgiving radius
    const list = balloonsRef.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const b = list[i];
      const cx = (b.xPct / 100) * width + Math.sin(b.swayPhase) * 8;
      const cy = (b.yPct / 100) * height;
      const dist = Math.hypot(px - cx, py - cy);
      if (dist <= b.radius + 18) {
        popBalloonAtIndex(i, cx, cy);
        return;
      }
    }
  }

  function handleArenaKeyDown(e: ReactKeyboardEvent<HTMLDivElement>): void {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const arena = arenaRef.current;
    const width = arena?.clientWidth || 340;
    const height = arena?.clientHeight || 340;
    const idx = balloonsRef.current.findIndex(
      (b) => b.colorDef.id === targetColorRef.current.id && b.yPct > 5 && b.yPct < 95
    );
    if (idx >= 0) {
      const b = balloonsRef.current[idx];
      popBalloonAtIndex(idx, (b.xPct / 100) * width, (b.yPct / 100) * height);
    }
  }

  function nextMission(): void {
    setMissionColorIdx((i) => (i + 1) % BALLOON_COLORS.length);
  }

  return (
    <section className="game-clean-stage" aria-label="Tangkap Balon Target">
      <div className="game-top-bar">
        <div className="balloon-target-pill" style={{ borderColor: targetColor.hex }}>
          <span className="balloon-target-dot" style={{ backgroundColor: targetColor.hex }} aria-hidden="true" />
          Tangkap: <strong>{targetColor.name}</strong> ({hitCount}/{TARGET_HITS})
        </div>

        <div className="game-top-tools">
          <button
            type="button"
            className="icon-tool-btn"
            onClick={() => speakPhrase(`Tangkap balon warna ${targetColor.name}`)}
            aria-label="Dengar misi"
          >
            <IconSpeaker size={18} />
          </button>
          <button
            type="button"
            className={`pill-btn touch-safe ${useCamera ? 'is-active' : ''}`}
            onClick={() => void toggleCamera()}
          >
            <IconCamera size={16} /> {useCamera ? 'AR On' : 'Kamera'}
          </button>
        </div>
      </div>

      {cameraError && <p className="game-mini-status">{cameraError}</p>}

      <div
        ref={arenaRef}
        className="balloon-sky-arena"
        role="button"
        tabIndex={0}
        aria-label={`Area tangkap balon warna ${targetColor.name}. Tekan atau ketuk balon warna ${targetColor.name}.`}
        onPointerDown={handleCanvasPointerDown}
        onKeyDown={handleArenaKeyDown}
        style={{ touchAction: 'none' }}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          style={{
            display: useCamera ? 'block' : 'none',
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: 'scaleX(-1)',
            opacity: 0.4
          }}
        />
        <canvas ref={motionCanvasRef} width={48} height={36} hidden />
        <canvas
          ref={canvasRef}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            display: 'block',
            pointerEvents: 'none'
          }}
        />

        {isDone && (
          <div className="balloon-done-overlay">
            <VisualStarMeter count={5} total={5} />
            <strong>{status}</strong>
            <button type="button" className="btn-primary-calm" onClick={nextMission}>
              Misi Warna Berikutnya →
            </button>
          </div>
        )}
      </div>
      <p className="game-mini-status">{status}</p>
    </section>
  );
}
