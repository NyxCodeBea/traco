// Melodia da voz: mede a altura (frequência) da voz ao longo da sílaba e diz qual tom saiu.
// Não depende do reconhecedor de palavras: funciona mesmo quando a palavra ainda sai estranha.

// altura da voz a cada 10 ms (autocorrelação simples), em Hz; 0 = sem voz
export function pitchTrack(a, sr = 16000) {
  const hop = Math.round(sr * 0.01), win = Math.round(sr * 0.04);
  const lo = Math.floor(sr / 450), hi = Math.floor(sr / 75);
  let peak = 0; for (let i = 0; i < a.length; i++) peak = Math.max(peak, Math.abs(a[i]));
  const gate = Math.max(0.003, peak * 0.12); // microfone baixo (iPhone sem ganho automático) também conta
  const out = [];
  for (let i = 0; i + win + hi < a.length; i += hop) {
    let mean = 0, rms = 0;
    for (let j = 0; j < win; j++) mean += a[i + j];
    mean /= win;
    for (let j = 0; j < win; j++) rms += (a[i + j] - mean) ** 2;
    rms = Math.sqrt(rms / win);
    if (rms < gate) { out.push(0); continue; }
    let best = 0, bk = 0, c0 = 0;
    for (let j = 0; j < win; j++) c0 += (a[i + j] - mean) ** 2;
    for (let k = lo; k <= hi; k++) {
      let c = 0;
      for (let j = 0; j < win; j++) c += (a[i + j] - mean) * (a[i + j + k] - mean);
      if (c > best) { best = c; bk = k; }
    }
    out.push(best > 0.45 * c0 && bk ? sr / bk : 0);
  }
  return out;
}

// pega o maior trecho com voz, tira saltos de oitava e suaviza; devolve em semitons relativos
export function contour(track) {
  let s = -1, best = [0, 0], i = 0;
  while (i < track.length) {
    if (track[i]) { if (s < 0) s = i; } else if (s >= 0) { if (i - s > best[1] - best[0]) best = [s, i]; s = -1; }
    i++;
  }
  if (s >= 0 && i - s > best[1] - best[0]) best = [s, i];
  let v = track.slice(best[0], best[1]);
  if (v.length < 8) return null;
  const med = [...v].sort((a, b) => a - b)[v.length >> 1];
  v = v.map(x => (x > med * 1.7 ? x / 2 : x < med / 1.7 ? x * 2 : x));
  const sm = v.map((_, k) => { const w = v.slice(Math.max(0, k - 2), k + 3).sort((a, b) => a - b); return w[w.length >> 1]; });
  const st = sm.map(x => 12 * Math.log2(x / med));
  // tira as pontas (entrada e saída da voz costumam ser instáveis)
  const cut = Math.floor(st.length * 0.1);
  return st.slice(cut, st.length - cut || undefined);
}

// classifica o tom pela forma da curva
export function guessTone(c) {
  if (!c || c.length < 6) return { tone: 0, why: 'Não consegui ouvir a melodia. Fale a sílaba um pouco mais longa e mais alto.' };
  const n = c.length, avg = (a, b) => { const p = c.slice(Math.floor(n * a), Math.max(Math.floor(n * a) + 1, Math.floor(n * b))); return p.reduce((x, y) => x + y, 0) / p.length; };
  const start = avg(0, 0.2), mid = avg(0.4, 0.6), end = avg(0.8, 1);
  let mi = 0; c.forEach((x, k) => { if (x < c[mi]) mi = k; });
  const minPos = mi / n, min = c[mi];
  const range = Math.max(...c) - min, rise = end - start;
  if (range < 2) return { tone: 1, why: 'A melodia ficou reta, sem subir nem descer.' };
  if (minPos > 0.25 && minPos < 0.85 && start - min > 1 && end - min > 1.5) return { tone: 3, why: 'Desceu e depois subiu.' };
  if (rise > 1.8 && mid < end) return { tone: 2, why: 'A melodia subiu.' };
  if (rise < -2.5) return { tone: 4, why: 'A melodia desceu.' };
  if (rise < -1 && minPos > 0.7) return { tone: 3, why: 'Desceu e ficou baixa (o 3º tom curto).' };
  if (Math.abs(rise) <= 1.8) return { tone: 1, why: 'A melodia ficou quase reta.' };
  return rise > 0 ? { tone: 2, why: 'A melodia subiu.' } : { tone: 4, why: 'A melodia desceu.' };
}

// desenho: curva ideal do tom (tracejada) e a curva da voz dela (cheia)
const IDEAL = { 1: [3, 3, 3, 3, 3], 2: [-1, 0, 1.2, 2.6, 4], 3: [0, -2.5, -4, -2.5, 1], 4: [4, 2.5, 0.5, -1.5, -4] };
export function contourSvg(c, tone) {
  const W = 300, H = 140, pad = 14;
  const y = v => H / 2 - v * 12;
  const ideal = IDEAL[tone] || IDEAL[1];
  const ip = ideal.map((v, k) => `${pad + k * (W - 2 * pad) / (ideal.length - 1)},${y(v)}`).join(' ');
  let mine = '';
  if (c && c.length) {
    const off = (IDEAL[tone] ? IDEAL[tone].reduce((a, b) => a + b, 0) / 5 : 0) - c.reduce((a, b) => a + b, 0) / c.length;
    mine = c.map((v, k) => `${pad + k * (W - 2 * pad) / Math.max(1, c.length - 1)},${Math.max(4, Math.min(H - 4, y(v + off)))}`).join(' ');
  }
  return `<svg viewBox="0 0 ${W} ${H}" class="pitch-svg" role="img" aria-label="Melodia da voz">
    <rect x="0" y="0" width="${W}" height="${H}" rx="16" class="p-bg"/>
    <polyline points="${ip}" class="p-ideal"/>
    ${mine ? `<polyline points="${mine}" class="p-mine"/>` : ''}
  </svg>`;
}

// ---- ao vivo: mede a altura da voz enquanto ela fala e avisa a cada quadro (Hz; 0 = sem voz)
// contexto de áudio criado DEPOIS do microfone ligado e na mesma taxa dele:
// no iPhone, um contexto criado antes, em outra taxa, deixa a medição (e às vezes a gravação) muda
export function audioCtx(stream) {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  let rate = 0; try { rate = stream.getAudioTracks()[0].getSettings().sampleRate || 0; } catch {}
  try { const c = rate ? new AC({ sampleRate: rate }) : new AC(); c.resume().catch(() => {}); return c; }
  catch { try { const c = new AC(); c.resume().catch(() => {}); return c; } catch { return null; } }
}
export function livePitch(stream, onFrame, given) {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || !stream) return () => {};
  let ctx, src, an, raf = 0, stopped = false, last = 0, floor = 1, frames = 0, peak = 0;
  // mede numa cópia do microfone, para não atrapalhar a gravação
  let mine = stream; try { mine = stream.clone(); } catch {}
  try {
    ctx = given || new AC(); src = ctx.createMediaStreamSource(mine);
    an = ctx.createAnalyser(); an.fftSize = 2048; src.connect(an);
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch { return () => {}; }
  const buf = new Float32Array(an.fftSize);
  const step = Math.max(1, Math.round(ctx.sampleRate / 16000)), sr = ctx.sampleRate / step;
  const n = Math.floor(buf.length / step), a = new Float32Array(n);
  const lo = Math.floor(sr / 450), hi = Math.floor(sr / 75);
  const tick = t => {
    if (stopped) return;
    raf = requestAnimationFrame(tick);
    if (t - last < 33) return; last = t;
    an.getFloatTimeDomainData(buf);
    let mean = 0; for (let i = 0; i < n; i++) { a[i] = buf[i * step]; mean += a[i]; } mean /= n;
    let e = 0; for (let i = 0; i < n; i++) { a[i] -= mean; e += a[i] * a[i]; }
    const rms = Math.sqrt(e / n);
    frames++; if (frames < 8 || rms < floor) floor = Math.min(floor, rms); peak = Math.max(peak, rms);
    const lvl = Math.min(1, rms / Math.max(0.02, peak));
    if (rms < Math.max(0.003, floor * 2.5)) return onFrame(0, lvl);
    const win = n - hi; let best = 0, bk = 0, c0 = 0;
    for (let j = 0; j < win; j++) c0 += a[j] * a[j];
    for (let k = lo; k <= hi; k++) { let c = 0; for (let j = 0; j < win; j++) c += a[j] * a[j + k]; if (c > best) { best = c; bk = k; } }
    onFrame(best > 0.45 * c0 && bk ? sr / bk : 0, lvl);
  };
  raf = requestAnimationFrame(tick);
  return () => { stopped = true; cancelAnimationFrame(raf); try { src.disconnect(); } catch {} try { ctx.close(); } catch {} if (mine !== stream) try { mine.getTracks().forEach(t => t.stop()); } catch {} };
}

// desenho ao vivo: a linha da voz vai aparecendo por cima da forma certa (tracejada)
export function liveSvg(points, tone, secs = 2.5) {
  const W = 300, H = 140, pad = 14;
  const y = v => Math.max(4, Math.min(H - 4, H / 2 - v * 12));
  const ideal = IDEAL[tone] || IDEAL[1];
  const ip = ideal.map((v, k) => `${pad + k * (W - 2 * pad) / (ideal.length - 1)},${y(v)}`).join(' ');
  // começa a linha dela na altura em que a forma certa começa
  const voiced = points.filter(p => p.st != null);
  const base = voiced.length ? voiced.slice(0, 3).reduce((s, p) => s + p.st, 0) / Math.min(3, voiced.length) : 0;
  const t0 = voiced.length ? voiced[0].t : 0;
  const span = Math.max(0.6, Math.min(secs, (voiced.length ? voiced[voiced.length - 1].t - t0 : 0) + 0.3));
  let segs = [], cur = [];
  points.forEach(p => {
    if (p.st == null) { if (cur.length) segs.push(cur); cur = []; return; }
    if (p.t < t0) return;
    cur.push(`${(pad + Math.min(1, (p.t - t0) / span) * (W - 2 * pad)).toFixed(1)},${y(p.st - base + ideal[0]).toFixed(1)}`);
  });
  if (cur.length) segs.push(cur);
  const dot = segs.length ? segs[segs.length - 1][segs[segs.length - 1].length - 1].split(',') : null;
  return `<svg viewBox="0 0 ${W} ${H}" class="pitch-svg" role="img" aria-label="Desenho da sua voz">
    <rect x="0" y="0" width="${W}" height="${H}" rx="16" class="p-bg"/>
    <polyline points="${ip}" class="p-ideal"/>
    ${segs.map(s => `<polyline points="${s.join(' ')}" class="p-mine"/>`).join('')}
    ${dot ? `<circle cx="${dot[0]}" cy="${dot[1]}" r="6" class="p-dot"/>` : ''}
  </svg>`;
}

// nota de 0 a 100: quanto a linha da voz se parece com a forma certa do tom
// (as duas na mesma altura média; conta a diferença ponto a ponto, em semitons)
export const TONE_PASS = 60;
export function toneScore(c, tone) {
  const ideal = IDEAL[tone];
  if (!c || c.length < 6 || !ideal) return 0;
  const N = 20, at = (arr, x) => { const p = x * (arr.length - 1), i = Math.floor(p), f = p - i; return i + 1 < arr.length ? arr[i] * (1 - f) + arr[i + 1] * f : arr[arr.length - 1]; };
  const m = Array.from({ length: N }, (_, k) => at(c, k / (N - 1))), id = Array.from({ length: N }, (_, k) => at(ideal, k / (N - 1)));
  const mm = m.reduce((a, b) => a + b, 0) / N, mi = id.reduce((a, b) => a + b, 0) / N;
  const rmse = Math.sqrt(m.reduce((a, v, k) => a + ((v - mm) - (id[k] - mi)) ** 2, 0) / N);
  return Math.max(0, Math.min(100, Math.round(100 * (1 - rmse / 3.5))));
}
