// High-framerate celebratory confetti powered by canvas-confetti + haptic helper.
// Uses main-thread canvas (useWorker: false) so strict CSP `worker-src 'self'` never logs blob worker errors.
// Respects prefers-reduced-motion automatically and remains 100% offline.
import confetti, { type CreateTypes } from 'canvas-confetti';

const COLORS = [
  '#FF5E7E', // Bright Pink
  '#FFA931', // Sunny Amber
  '#28C76F', // Fresh Mint
  '#00CFE8', // Sky Cyan
  '#7367F0', // Soft Violet
  '#FFD166', // Golden Star
  '#06D6A0'  // Emerald
];

let confettiInstance: CreateTypes | null = null;

function getConfetti(): CreateTypes | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;
  if (confettiInstance) return confettiInstance;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '9999';
  document.body.appendChild(canvas);
  confettiInstance = confetti.create(canvas, { resize: true, useWorker: false });
  return confettiInstance;
}

export function fireConfetti(options?: { count?: number; originX?: number; originY?: number }): void {
  const fire = getConfetti();
  if (!fire) return;
  try {
    const particleCount = options?.count ?? 48;
    const x = options?.originX !== undefined ? Math.max(0.05, Math.min(0.95, options.originX / Math.max(1, window.innerWidth))) : 0.5;
    const y = options?.originY !== undefined ? Math.max(0.05, Math.min(0.95, options.originY / Math.max(1, window.innerHeight))) : 0.42;

    void fire({
      particleCount,
      spread: 76,
      startVelocity: 34,
      ticks: 130,
      gravity: 0.95,
      scalar: 0.95,
      colors: COLORS,
      origin: { x, y },
      disableForReducedMotion: true
    });
  } catch {
    // Ignore environments without HTML5 canvas support
  }
}

export function fireCelebrationBurst(): void {
  const fire = getConfetti();
  if (!fire) return;
  try {
    void fire({
      particleCount: 36,
      angle: 62,
      spread: 60,
      origin: { x: 0.12, y: 0.65 },
      colors: COLORS,
      disableForReducedMotion: true
    });
    void fire({
      particleCount: 36,
      angle: 118,
      spread: 60,
      origin: { x: 0.88, y: 0.65 },
      colors: COLORS,
      disableForReducedMotion: true
    });
  } catch {
    // Ignore environments without HTML5 canvas support
  }
}

// Gentle tactile vibration feedback on supported mobile devices
export function triggerHaptic(type: 'tap' | 'snap' | 'success' = 'tap'): void {
  if (typeof window === 'undefined' || !('vibrate' in navigator)) return;
  try {
    if (type === 'tap') {
      navigator.vibrate(25);
    } else if (type === 'snap') {
      navigator.vibrate([35, 30, 35]);
    } else if (type === 'success') {
      navigator.vibrate([60, 50, 70, 50, 100]);
    }
  } catch {
    // Ignore unsupported browser security restrictions
  }
}
