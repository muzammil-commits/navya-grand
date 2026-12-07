let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Plays a crisp 2-pulse restaurant order buzz/chime via Web Audio API.
 */
export function playOrderBuzzSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const pulses = [
    { start: 0, freq: 740, dur: 0.16 },
    { start: 0.2, freq: 987.77, dur: 0.18 },
    { start: 0.44, freq: 740, dur: 0.16 },
    { start: 0.64, freq: 987.77, dur: 0.28 },
  ];

  for (const p of pulses) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(p.freq, now + p.start);

    gain.gain.setValueAtTime(0.001, now + p.start);
    gain.gain.exponentialRampToValueAtTime(0.28, now + p.start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + p.start + p.dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + p.start);
    osc.stop(now + p.start + p.dur + 0.02);
  }
}
