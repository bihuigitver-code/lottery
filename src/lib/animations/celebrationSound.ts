"use client";

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === "suspended") {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

/**
 * Plays a short, joyful jackpot fanfare using the Web Audio API.
 * Must ONLY be called directly inside a user gesture handler (click/tap).
 */
export function playCelebrationFanfare(): () => void {
  const ctx = getAudioContext();
  if (!ctx) return () => {};

  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(0.22, now + 0.04);
  master.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);
  master.connect(ctx.destination);

  const activeNodes: AudioNode[] = [master];

  // Triumphant ascending major9 arpeggio: C5 -> E5 -> G5 -> B5 -> C6 -> E6 -> G6
  const notes = [
    { freq: 523.25, start: 0.0, dur: 0.28, type: "triangle" as OscillatorType },
    { freq: 659.25, start: 0.09, dur: 0.28, type: "triangle" as OscillatorType },
    { freq: 783.99, start: 0.18, dur: 0.3, type: "triangle" as OscillatorType },
    { freq: 1046.5, start: 0.28, dur: 0.75, type: "triangle" as OscillatorType },
    { freq: 1318.51, start: 0.44, dur: 0.85, type: "sine" as OscillatorType },
    { freq: 1567.98, start: 0.56, dur: 1.0, type: "sine" as OscillatorType },
  ];

  notes.forEach(({ freq, start, dur, type }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + start);

    gain.gain.setValueAtTime(0.0001, now + start);
    gain.gain.exponentialRampToValueAtTime(0.35, now + start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);

    osc.connect(gain);
    gain.connect(master);
    osc.start(now + start);
    osc.stop(now + start + dur + 0.05);
    activeNodes.push(osc, gain);
  });

  // Shimmering coin chimes
  const sparkles = [2093, 2637, 3136, 2637, 3520];
  sparkles.forEach((freq, idx) => {
    const start = 0.72 + idx * 0.11;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + start);

    gain.gain.setValueAtTime(0.0001, now + start);
    gain.gain.exponentialRampToValueAtTime(0.14, now + start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + start + 0.35);

    osc.connect(gain);
    gain.connect(master);
    osc.start(now + start);
    osc.stop(now + start + 0.4);
    activeNodes.push(osc, gain);
  });

  return () => {
    try {
      master.disconnect();
    } catch {
      // Ignore cleanup error
    }
  };
}
