import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { PHRASE_VOICE_MAP } from './phraseVoiceMap.ts';
import { resolveClipFileId } from '../lib/audio.ts';

const ROOT = process.cwd();
const VOICES_DIR = path.join(ROOT, 'public', 'voices');

test('every PHRASE_VOICE_MAP entry resolves to a valid non-empty MP3 file', () => {
  const entries = Object.entries(PHRASE_VOICE_MAP);
  assert.ok(entries.length >= 100, `Expected >= 100 phrases, got ${entries.length}`);

  for (const [phrase, clipId] of entries) {
    const fileId = resolveClipFileId(clipId);
    const mp3Path = path.join(VOICES_DIR, `${fileId}.mp3`);
    assert.ok(fs.existsSync(mp3Path), `Missing MP3 for phrase "${phrase}" -> ${fileId}.mp3`);
    const size = fs.statSync(mp3Path).size;
    assert.ok(size > 1000, `MP3 too small/corrupt (${size} bytes): ${fileId}.mp3`);
  }

  // Dynamic bilingual English 'Bus' override in audio.ts
  const enBusPath = path.join(VOICES_DIR, 'phrase-fw-en-bus.mp3');
  assert.ok(fs.existsSync(enBusPath) && fs.statSync(enBusPath).size > 1000, 'Missing phrase-fw-en-bus.mp3');
});

test('every VoiceClipId in audio.ts resolves to an existing MP3 file', () => {
  const audioSrc = fs.readFileSync(path.join(ROOT, 'src', 'lib', 'audio.ts'), 'utf8');
  const unionSection = audioSrc.split('export type VoiceClipId =')[1]?.split(';')[0] ?? '';
  const ids = Array.from(unionSection.matchAll(/'([^']+)'/g), (m) => m[1]);
  assert.ok(ids.length >= 80, `Expected >= 80 VoiceClipIds, got ${ids.length}`);

  for (const clipId of ids) {
    const fileId = resolveClipFileId(clipId);
    const mp3Path = path.join(VOICES_DIR, `${fileId}.mp3`);
    assert.ok(fs.existsSync(mp3Path), `Missing MP3 for VoiceClipId "${clipId}" (resolved "${fileId}.mp3")`);
    assert.ok(fs.statSync(mp3Path).size > 1000, `MP3 too small: ${fileId}.mp3`);
  }
});

test('every real animal SFX exists and has valid audio size', () => {
  const expectedSfx = ['bird', 'cat', 'cow', 'duck', 'eagle', 'elephant', 'frog', 'lion', 'sheep'];
  for (const animal of expectedSfx) {
    const p = path.join(VOICES_DIR, `sfx-animal-${animal}.mp3`);
    assert.ok(fs.existsSync(p), `Missing sfx-animal-${animal}.mp3`);
    const bytes = fs.statSync(p).size;
    assert.ok(bytes > 3000 && bytes < 30000, `Unexpected size for sfx-animal-${animal}.mp3: ${bytes} bytes`);
  }
});
