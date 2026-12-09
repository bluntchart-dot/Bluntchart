/**
 * Tiny Web Audio sound kit for the blind tarot reading page.
 *
 * Everything is synthesized, so there are no audio files to load and nothing
 * plays until the visitor taps a card (browsers only allow audio after a user
 * gesture anyway).
 *
 * Optional voice reactions: drop short clips at
 *   /public/sounds/wow.mp3      (happy card)
 *   /public/sounds/oh-god.mp3   (heavy card)
 *   /public/sounds/ooh.mp3      (mixed card)
 * and they play on top of the synthesized reveal. Missing files are skipped silently.
 */
import type { Mood } from "./content";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function audio(): { ctx: AudioContext; out: GainNode } | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return { ctx, out: master! };
}

function noiseBuffer(c: AudioContext, seconds: number): AudioBuffer {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function tone(
  c: AudioContext, out: AudioNode, freq: number, start: number, dur: number,
  { type = "sine", gain = 0.2, attack = 0.01, detune = 0 }: { type?: OscillatorType; gain?: number; attack?: number; detune?: number } = {},
) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  o.detune.value = detune;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(out);
  o.start(start);
  o.stop(start + dur + 0.05);
  return o;
}

/** Paper swish + a soft snap as the card lands. */
export function playFlip() {
  const a = audio();
  if (!a) return;
  const { ctx: c, out } = a;
  const t = c.currentTime;

  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, 0.35);
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 1.2;
  bp.frequency.setValueAtTime(900, t);
  bp.frequency.exponentialRampToValueAtTime(4200, t + 0.22);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.5, t + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  src.connect(bp).connect(g).connect(out);
  src.start(t);

  // the "snap" when it lands face up
  tone(c, out, 180, t + 0.32, 0.12, { type: "triangle", gain: 0.25, attack: 0.003 });
}

/** The reveal: warm sparkle (light), low dread swell (heavy) or a suspended shimmer (mixed). */
export function playReveal(mood: Mood) {
  const a = audio();
  if (!a) return;
  const { ctx: c, out } = a;
  const t = c.currentTime + 0.05;

  if (mood === "light") {
    // rising major arpeggio + shimmer: the "wow"
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      tone(c, out, f, t + i * 0.07, 1.2, { type: "sine", gain: 0.12 });
      tone(c, out, f * 2, t + i * 0.07, 0.6, { type: "sine", gain: 0.03 });
    });
    tone(c, out, 261.63, t, 1.6, { type: "triangle", gain: 0.08, attack: 0.2 });
  } else if (mood === "heavy") {
    // low minor cluster swelling in, then a falling tone: the "oh God"
    [55, 65.41, 77.78].forEach((f) => tone(c, out, f, t, 2.2, { type: "sawtooth", gain: 0.05, attack: 0.5 }));
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 600;
    lp.connect(out);
    const fall = tone(c, lp, 392, t + 0.15, 1.4, { type: "triangle", gain: 0.12, attack: 0.05 });
    fall.frequency.setValueAtTime(392, t + 0.15);
    fall.frequency.exponentialRampToValueAtTime(196, t + 1.4);
    // heartbeat thuds
    [0.0, 0.28, 0.9, 1.18].forEach((d) => tone(c, out, 60, t + d, 0.18, { type: "sine", gain: 0.35, attack: 0.005 }));
  } else {
    // suspended, unresolved chord: the "ooh"
    [293.66, 392, 440, 587.33].forEach((f, i) =>
      tone(c, out, f, t + i * 0.05, 1.6, { type: "sine", gain: 0.08, attack: 0.15, detune: i % 2 ? 6 : -6 }),
    );
  }
}

/** Dull locked thud for the sealed third card. */
export function playLocked() {
  const a = audio();
  if (!a) return;
  const { ctx: c, out } = a;
  const t = c.currentTime;
  tone(c, out, 90, t, 0.25, { type: "sine", gain: 0.4, attack: 0.004 });
  tone(c, out, 1567.98, t + 0.12, 0.9, { type: "sine", gain: 0.04, attack: 0.05 });
}

/* ── Optional recorded voice reactions ─────────────────────────── */

const VOICE_FILE: Record<Mood, string> = {
  light: "/sounds/wow.mp3",
  heavy: "/sounds/oh-god.mp3",
  mixed: "/sounds/ooh.mp3",
};
const voiceAvailable = new Map<string, boolean>();

export function playVoice(mood: Mood) {
  if (typeof window === "undefined") return;
  const src = VOICE_FILE[mood];
  if (voiceAvailable.get(src) === false) return;
  const el = new Audio(src);
  el.volume = 0.9;
  el.play().then(
    () => voiceAvailable.set(src, true),
    () => voiceAvailable.set(src, false),
  );
}
