/**
 * Generates a deterministic warm ambient spoken-word cadence WAV blob URL
 * so pre-seeded sample performances play smoothly in the custom waveform player.
 */
const synthCache = new Map<string, string>();

function encodeWav(samples: Float32Array, sampleRate: number): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

export function getSampleAudioUrl(id: string, durationSec: number, seed: number): string {
  const existing = synthCache.get(id);
  if (existing) return existing;

  const sampleRate = 11025;
  const clampedDuration = Math.max(8, Math.min(durationSec, 36));
  const length = Math.floor(sampleRate * clampedDuration);
  const data = new Float32Array(length);

  // Pentatonic warm kalimba + talking-drum inspired spoken-word backing bed
  const scale = [196.0, 220.0, 261.63, 293.66, 329.63, 392.0, 440.0];
  const baseFreq = scale[seed % scale.length];

  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    const step = Math.floor(t * 2.2);
    const noteOffset = ((step * 3 + seed) % scale.length);
    const noteFreq = scale[noteOffset];
    const localT = (t * 2.2) % 1;
    const pluckEnv = Math.exp(-localT * 5.2);

    // Subtle talking-drum low pulse on alternating beats
    const beatT = (t * 1.1) % 1;
    const drumEnv = Math.exp(-beatT * 11);
    const drumPitch = 82 + 24 * Math.exp(-beatT * 18);

    const drone = 0.08 * Math.sin(2 * Math.PI * (baseFreq * 0.5) * t);
    const pluck = 0.14 * pluckEnv * Math.sin(2 * Math.PI * noteFreq * t);
    const harmonic = 0.05 * pluckEnv * Math.sin(2 * Math.PI * noteFreq * 2 * t);
    const drum = 0.16 * drumEnv * Math.sin(2 * Math.PI * drumPitch * t);

    // Gentle fade in & fade out
    const fadeIn = Math.min(1, t / 0.6);
    const fadeOut = Math.min(1, (clampedDuration - t) / 0.8);

    data[i] = (drone + pluck + harmonic + drum) * fadeIn * fadeOut;
  }

  const blob = encodeWav(data, sampleRate);
  const url = URL.createObjectURL(blob);
  synthCache.set(id, url);
  return url;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function generateWaveformPeaks(seed: number, count = 44): number[] {
  const peaks: number[] = [];
  let state = (seed * 9301 + 49297) % 233280;
  for (let i = 0; i < count; i++) {
    state = (state * 9301 + 49297) % 233280;
    const rnd = state / 233280;
    const envelope = Math.sin((i / count) * Math.PI) * 0.35 + 0.65;
    peaks.push(Math.round((0.22 + rnd * 0.78) * envelope * 100) / 100);
  }
  return peaks;
}
