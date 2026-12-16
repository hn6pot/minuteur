// Beeps: Web Audio when allowed, generated WAV files as a fallback (locked iPhone, etc.).
const SAMPLE_RATE = 22050;

export const SOUNDS = {
  pip: [[880, 0.09, 0.22]],
  signal: [[1320, 0.1, 0.25], [0, 0.05], [1760, 0.28, 0.25]],
  finale: [[1320, 0.1, 0.25], [0, 0.05], [1320, 0.1, 0.25], [0, 0.05], [1320, 0.1, 0.25], [0, 0.05], [1760, 0.8, 0.25]],
};

function wavUri(seq) {
  let n = 0;
  seq.forEach((p) => { n += Math.round(p[1] * SAMPLE_RATE); });
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, SAMPLE_RATE, true); v.setUint32(28, SAMPLE_RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, n * 2, true);
  let o = 44;
  seq.forEach(([f, d, a = 0.35]) => {
    const len = Math.round(d * SAMPLE_RATE);
    const hold = len * 0.6;
    for (let i = 0; i < len; i++) {
      const env = Math.min(1, i / (SAMPLE_RATE * 0.005)) * (i < hold ? 1 : Math.exp(-6 * (i - hold) / (len - hold))) * Math.min(1, (len - i) / 100);
      const ph = 2 * Math.PI * f * i / SAMPLE_RATE;
      const s = f ? (Math.sin(ph) + Math.sin(3 * ph) / 3 + Math.sin(5 * ph) / 5) / 1.15 * a * env : 0;
      v.setInt16(o, s * 32767, true); o += 2;
    }
  });
  const u = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return `data:audio/wav;base64,${btoa(bin)}`;
}

export function createAudio() {
  const uris = Object.fromEntries(Object.keys(SOUNDS).map((k) => [k, wavUri(SOUNDS[k])]));
  const silence = wavUri([[0, 1]]);
  const pool = {};
  let ctx = null;
  let keepAlive = null;
  let scheduled = [];
  let changed = () => {};
  const running = () => !!ctx && ctx.state === 'running';

  // Must run inside the tap handler, or the browser keeps the sound locked.
  function unlock() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* not supported */ }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!ctx && AC) {
        ctx = new AC();
        // iOS interrupts the context (lock screen, call, Siri, AirPods): drop the queued beeps, or they play late.
        ctx.onstatechange = () => { if (!running()) clear(); changed(running()); };
      }
      if (ctx) {
        const src = ctx.createBufferSource();
        src.buffer = ctx.createBuffer(1, 1, SAMPLE_RATE);
        src.connect(ctx.destination); src.start(0);
        if (ctx.state !== 'running') ctx.resume();
      }
    } catch { /* fallback below */ }
    try {
      if (!keepAlive) { keepAlive = new Audio(silence); keepAlive.loop = true; keepAlive.setAttribute('playsinline', ''); }
      keepAlive.play().catch(() => {});
    } catch { /* ignore */ }
    Object.keys(uris).forEach((k) => {
      if (pool[k]) return;
      try {
        const a = new Audio(uris[k]);
        a.setAttribute('playsinline', ''); a.muted = true;
        a.play().then(() => { a.pause(); a.currentTime = 0; a.muted = false; }).catch(() => { a.muted = false; });
        pool[k] = a;
      } catch { /* ignore */ }
    });
  }

  // resume() can hang forever on iOS, so stop waiting after a moment.
  async function ready() {
    try {
      if (ctx && !running()) await Promise.race([ctx.resume(), new Promise((r) => { setTimeout(r, 500); })]);
    } catch { /* ignore */ }
    return running();
  }

  function tone(freq, at, dur, vol) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    o.type = 'square'; o.frequency.value = freq;
    lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = 0.7;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.005);
    g.gain.setValueAtTime(vol, at + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(lp).connect(g).connect(ctx.destination);
    o.start(at); o.stop(at + dur + 0.02);
    scheduled.push(o);
  }

  function play(type, at) {
    let t = at;
    SOUNDS[type].forEach(([f, d, a = 0.3]) => { if (f) tone(f, t, d, a); t += d; });
  }

  // Queues every remaining beep ahead of time, so they stay on time even if the page stalls.
  function schedule(events, elapsed) {
    if (!running()) return;
    const now = ctx.currentTime;
    events.forEach((e) => play(e.type, now + (e.t - elapsed) + 0.05));
  }

  function playFallback(type) {
    const a = pool[type];
    if (!a) return;
    try { a.currentTime = 0; a.play().catch(() => {}); } catch { /* ignore */ }
  }

  function clear() {
    scheduled.forEach((o) => { try { o.stop(0); } catch { /* already stopped */ } });
    scheduled = [];
  }

  function forget() { scheduled = []; }
  function resume() { if (ctx && ctx.state !== 'running') ctx.resume(); }
  function stopKeepAlive() { try { if (keepAlive) keepAlive.pause(); } catch { /* ignore */ } }

  function onChange(fn) { changed = fn; }

  return { unlock, ready, schedule, playFallback, clear, forget, resume, stopKeepAlive, onChange, get webAudio() { return running(); } };
}
