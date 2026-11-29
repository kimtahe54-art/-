// 간단한 WebAudio 효과음 (모두 코드로 생성)
let ctx: AudioContext | null = null;
let muted = false;
let lastHit = 0;

export function setMuted(m: boolean) {
  muted = m;
}

function ac(): AudioContext | null {
  if (muted) return null;
  try {
    if (!ctx) {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, dur: number, type: OscillatorType = "sine", vol = 0.08, delay = 0, slide = 0) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

export type Sfx = "click" | "deploy" | "hit" | "win" | "lose" | "gacha" | "rare" | "cannon" | "error" | "coin";

export function sfx(n: Sfx) {
  switch (n) {
    case "click":
      tone(660, 0.07, "triangle", 0.06);
      break;
    case "deploy":
      tone(520, 0.08, "triangle", 0.07);
      tone(780, 0.1, "triangle", 0.06, 0.06);
      break;
    case "hit": {
      const now = performance.now();
      if (now - lastHit < 60) return;
      lastHit = now;
      tone(200, 0.06, "square", 0.025, 0, -90);
      break;
    }
    case "coin":
      tone(980, 0.06, "square", 0.04);
      tone(1320, 0.1, "square", 0.04, 0.05);
      break;
    case "cannon":
      tone(300, 0.7, "sawtooth", 0.07, 0, 500);
      tone(150, 0.8, "sine", 0.1, 0, -100);
      break;
    case "error":
      tone(180, 0.12, "square", 0.05);
      break;
    case "gacha":
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, "triangle", 0.07, i * 0.08));
      break;
    case "rare":
      [659, 784, 988, 1319, 1568].forEach((f, i) => tone(f, 0.22, "triangle", 0.08, i * 0.09));
      break;
    case "win":
      [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, "triangle", 0.08, i * 0.13));
      break;
    case "lose":
      [392, 330, 262, 196].forEach((f, i) => tone(f, 0.28, "sine", 0.08, i * 0.2));
      break;
  }
}
