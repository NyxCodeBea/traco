// Conversa por voz com o Gemini, como o modo de voz do ChatGPT.
// Usa a Live API (áudio em tempo real). Se a chave não tiver modelo "live", cai para o modo
// "toque para falar": grava, o Gemini ouve, responde em texto e o app fala a resposta.
import { geminiKey, geminiModel, setAudioSession, stopSpeaking, speak, gfetchExport as gfetch } from './core.js';

const WS = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=';

export async function liveModel() {
  const c = localStorage.getItem('traco.gemini.live');
  if (c) return c === '-' ? null : c;
  const data = await gfetch('/models?pageSize=200');
  const names = (data.models || []).filter(m => (m.supportedGenerationMethods || []).includes('bidiGenerateContent')).map(m => m.name.replace('models/', ''));
  const ver = n => Number((n.match(/(\d+(?:\.\d+)?)/) || [0, 0])[1]);
  const score = n => (/native-audio|live/.test(n) ? 0 : 1);
  const pick = names.sort((a, b) => score(a) - score(b) || ver(b) - ver(a))[0] || null;
  localStorage.setItem('traco.gemini.live', pick || '-');
  return pick;
}
export function forgetLiveModel() { localStorage.removeItem('traco.gemini.live'); }

const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); };
const unb64 = s => { const b = atob(s); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };

const WORKLET = `class Cap extends AudioWorkletProcessor { process(i) { const c = i[0] && i[0][0]; if (c) this.port.postMessage(c.slice(0)); return true; } } registerProcessor('cap', Cap);`;

export class LiveVoice {
  constructor({ lang, system, onState, onLine, onError }) {
    Object.assign(this, { lang, system, onState, onLine, onError });
    this.state = 'idle'; this.sources = new Set(); this.playHead = 0; this.buf = []; this.bufLen = 0;
    this.inText = ''; this.outText = '';
  }
  set(st) { if (this.state !== st) { this.state = st; this.onState && this.onState(st); } }
  async start() {
    this.set('connecting');
    const model = await liveModel();
    if (!model) throw Object.assign(new Error('sem modelo live'), { noLive: true });
    stopSpeaking();
    setAudioSession('play-and-record');
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();
    await this.ctx.resume();
    const url = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }));
    await this.ctx.audioWorklet.addModule(url);
    this.src = this.ctx.createMediaStreamSource(this.stream);
    this.node = new AudioWorkletNode(this.ctx, 'cap');
    this.src.connect(this.node);
    this.node.port.onmessage = e => this.onMic(e.data);
    await new Promise((resolve, reject) => {
      const ws = this.ws = new WebSocket(WS + encodeURIComponent(geminiKey()));
      let ready = false;
      const timer = setTimeout(() => { if (!ready) reject(new Error('O Gemini não respondeu. Confira a internet.')); }, 15000);
      ws.onopen = () => ws.send(JSON.stringify({ setup: {
        model: 'models/' + model,
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: this.lang === 'zh' ? 'Leda' : 'Aoede' } } } },
        systemInstruction: { parts: [{ text: this.system }] },
        inputAudioTranscription: {}, outputAudioTranscription: {},
      } }));
      ws.onmessage = async ev => {
        let msg; try { msg = JSON.parse(typeof ev.data === 'string' ? ev.data : await ev.data.text()); } catch { return; }
        if (msg.setupComplete && !ready) {
          ready = true; clearTimeout(timer);
          ws.send(JSON.stringify({ clientContent: { turns: [{ role: 'user', parts: [{ text: this.lang === 'zh' ? '(Comece a conversa agora, como combinado.)' : '(Start the conversation now.)' }] }], turnComplete: true } }));
          this.set('listening'); resolve();
          return;
        }
        this.onServer(msg);
      };
      ws.onerror = () => { if (!ready) { clearTimeout(timer); reject(new Error('Não deu para abrir a conversa por voz.')); } };
      ws.onclose = ev => {
        clearTimeout(timer);
        if (!ready) { reject(Object.assign(new Error(ev.reason || 'Não deu para abrir a conversa por voz.'), { code: ev.code, noLive: /not found|not supported|model/i.test(ev.reason || '') })); return; }
        if (this.state !== 'ended') { this.cleanup(); this.set('ended'); this.onError && this.onError(ev.reason || 'A conversa caiu. Toque para começar de novo.'); }
      };
    });
  }
  speaking() { return this.ctx && this.playHead > this.ctx.currentTime + 0.05; }
  onMic(f32) {
    if (!this.ws || this.ws.readyState !== 1) return;
    // enquanto o Gemini fala, não manda o microfone (evita ele ouvir a própria voz no alto-falante)
    if (this.speaking()) { this.buf = []; this.bufLen = 0; return; }
    this.buf.push(f32); this.bufLen += f32.length;
    if (this.bufLen < this.ctx.sampleRate * 0.1) return;
    const all = new Float32Array(this.bufLen); let o = 0; for (const c of this.buf) { all.set(c, o); o += c.length; }
    this.buf = []; this.bufLen = 0;
    const ratio = this.ctx.sampleRate / 16000, n = Math.floor(all.length / ratio), pcm = new Int16Array(n);
    for (let i = 0; i < n; i++) {
      const a = Math.floor(i * ratio), b = Math.min(all.length, Math.floor((i + 1) * ratio)); let s = 0;
      for (let j = a; j < b; j++) s += all[j];
      const v = Math.max(-1, Math.min(1, s / Math.max(1, b - a)));
      pcm[i] = v < 0 ? v * 0x8000 : v * 0x7fff;
    }
    this.ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(new Uint8Array(pcm.buffer)), mimeType: 'audio/pcm;rate=16000' } } }));
  }
  onServer(msg) {
    const sc = msg.serverContent;
    if (msg.goAway) this.onError && this.onError('O tempo desta conversa está acabando.');
    if (!sc) return;
    if (sc.interrupted) { this.sources.forEach(s => { try { s.stop(); } catch {} }); this.sources.clear(); this.playHead = 0; }
    for (const p of sc.modelTurn?.parts || []) if (p.inlineData?.data) this.play(p.inlineData.data, p.inlineData.mimeType);
    if (sc.inputTranscription?.text) { this.inText += sc.inputTranscription.text; }
    if (sc.outputTranscription?.text) { if (this.inText.trim()) { this.onLine && this.onLine('me', this.inText.trim()); this.inText = ''; } this.outText += sc.outputTranscription.text; }
    if (sc.turnComplete) {
      if (this.inText.trim()) { this.onLine && this.onLine('me', this.inText.trim()); this.inText = ''; }
      if (this.outText.trim()) { this.onLine && this.onLine('bot', this.outText.trim()); this.outText = ''; }
    }
  }
  play(data, mime) {
    const rate = Number((mime || '').match(/rate=(\d+)/)?.[1] || 24000);
    const u8 = unb64(data); const pcm = new Int16Array(u8.buffer, u8.byteOffset, u8.length >> 1);
    if (!pcm.length) return;
    const buf = this.ctx.createBuffer(1, pcm.length, rate); const ch = buf.getChannelData(0);
    for (let i = 0; i < pcm.length; i++) ch[i] = pcm[i] / 32768;
    const s = this.ctx.createBufferSource(); s.buffer = buf; s.connect(this.ctx.destination);
    const at = Math.max(this.ctx.currentTime + 0.03, this.playHead);
    s.start(at); this.playHead = at + buf.duration;
    this.sources.add(s); s.onended = () => { this.sources.delete(s); if (!this.speaking() && this.state === 'speaking') this.set('listening'); };
    this.set('speaking');
  }
  cleanup() {
    try { this.node && this.node.disconnect(); this.src && this.src.disconnect(); } catch {}
    if (this.stream) this.stream.getTracks().forEach(t => t.stop());
    this.sources.forEach(s => { try { s.stop(); } catch {} }); this.sources.clear();
    try { this.ctx && this.ctx.close(); } catch {}
    this.stream = this.ctx = this.node = this.src = null;
    setAudioSession('playback');
  }
  stop() {
    if (this.state === 'ended') return;
    this.set('ended');
    try { this.ws && this.ws.close(); } catch {}
    this.cleanup();
  }
}

// ---------- modo "toque para falar" (quando a chave não tem modelo live) ----------
export async function talkTurn(blob, lang, system, history) {
  const model = await geminiModel();
  const u8 = new Uint8Array(await blob.arrayBuffer());
  const contents = history.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
  contents.push({ role: 'user', parts: [{ inlineData: { mimeType: (blob.type || 'audio/mp4').split(';')[0], data: b64(u8) } }, { text: '(This is my spoken reply. Listen to it.)' }] });
  const data = await gfetch(`/models/${model}:generateContent`, {
    systemInstruction: { parts: [{ text: system + '\nReturn ONLY JSON: {"heard": "what she said, written exactly as you heard it", "reply": "your spoken reply"}' }] },
    contents, generationConfig: { responseMimeType: 'application/json' },
  });
  const raw = (data.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim();
  const j = JSON.parse(raw.replace(/^```(json)?|```$/g, ''));
  return { heard: String(j.heard || ''), reply: String(j.reply || '') };
}
export async function openingTurn(lang, system) {
  const model = await geminiModel();
  const data = await gfetch(`/models/${model}:generateContent`, {
    systemInstruction: { parts: [{ text: system + '\nReturn ONLY JSON: {"reply": "your spoken opening"}' }] },
    contents: [{ role: 'user', parts: [{ text: lang === 'zh' ? '(Comece a conversa agora, como combinado.)' : '(Start the conversation now.)' }] }],
    generationConfig: { responseMimeType: 'application/json' },
  });
  const raw = (data.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim();
  return String(JSON.parse(raw.replace(/^```(json)?|```$/g, '')).reply || '');
}
export { speak };
