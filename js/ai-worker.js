// IAs grátis que rodam no próprio aparelho (sem gastar cota do Gemini):
// - Whisper (fala -> texto) para corrigir a pronúncia
// - Kokoro (texto -> voz britânica) para os áudios em inglês
// Os modelos baixam uma vez da Hugging Face e ficam guardados no aparelho.
// Bibliotecas e modelos ficam no próprio site (pasta vendor/ e hf/), sem depender da Hugging Face.
const TF = new URL('../vendor/transformers.min.js', import.meta.url).href;
const KOKORO = new URL('../vendor/kokoro.web.js', import.meta.url).href;
const HF = new URL('../hf/', import.meta.url).href;
self.TRACO_HF = HF;

let asr = null, tts = null;
const progress = (id, what) => p => {
  if (p && p.status === 'progress' && p.total) self.postMessage({ id, progress: { what, file: p.file, loaded: p.loaded, total: p.total } });
};

async function getAsr(id) {
  if (asr) return asr;
  const { pipeline, env } = await import(TF);
  env.allowLocalModels = false; env.remoteHost = HF;
  asr = await pipeline('automatic-speech-recognition', 'onnx-community/whisper-base', {
    dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' }, device: 'wasm', progress_callback: progress(id, 'asr'),
  });
  return asr;
}
async function getTts(id) {
  if (tts) return tts;
  const { KokoroTTS } = await import(KOKORO);
  tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'wasm', progress_callback: progress(id, 'tts') });
  return tts;
}

self.onmessage = async e => {
  const { id, type } = e.data;
  try {
    if (type === 'asr') {
      const m = await getAsr(id);
      const out = await m(e.data.audio, { language: e.data.lang === 'zh' ? 'chinese' : 'english', task: 'transcribe', ...(e.data.long ? { chunk_length_s: 30, stride_length_s: 5 } : {}) });
      self.postMessage({ id, ok: true, text: String(out.text || '').trim() });
    } else if (type === 'tts') {
      const m = await getTts(id);
      const a = await m.generate(e.data.text, { voice: e.data.voice || 'bf_emma', speed: e.data.speed || 1 });
      const f32 = a.audio, pcm = new Int16Array(f32.length);
      for (let i = 0; i < f32.length; i++) { const v = Math.max(-1, Math.min(1, f32[i])); pcm[i] = v < 0 ? v * 0x8000 : v * 0x7fff; }
      self.postMessage({ id, ok: true, pcm, rate: a.sampling_rate }, [pcm.buffer]);
    } else if (type === 'warm') {
      if (e.data.what === 'asr') await getAsr(id); else await getTts(id);
      self.postMessage({ id, ok: true });
    }
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err && err.message || err) });
  }
};
