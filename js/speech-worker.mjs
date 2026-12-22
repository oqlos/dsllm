// Unified LocalSpeechProvider (STT/TTS) and worker lifecycle contract (DSL-003 / PLF-003).
export const SPEECH_SCHEMA = 'oqlos.dsllm.speech-provider/v1';

export function createLocalSpeechProvider({
  sttBackend = null,
  ttsBackend = null,
  allowedLangs = ['pl', 'en'],
  maxAudioSeconds = 30,
  sampleRateHz = 16000,
} = {}) {
  const langs = new Set(allowedLangs.map(l => String(l).toLowerCase()));
  let state = 'idle'; // idle | ready | busy | disposed
  let activeController = null;

  function assertLang(lang) {
    const norm = String(lang || '').toLowerCase();
    if (!langs.has(norm)) throw new Error(`Unsupported speech language: ${lang}`);
    return norm;
  }

  function assertReady() {
    if (state === 'disposed') throw new Error('Speech provider is disposed');
    if (state === 'idle') throw new Error('Speech provider must be prepared before use');
    if (state === 'busy') throw new Error('Speech provider is busy with an active request');
  }

  return {
    status() {
      return {
        schema: SPEECH_SCHEMA,
        state,
        hasStt: typeof sttBackend?.transcribe === 'function',
        hasTts: typeof ttsBackend?.speak === 'function',
        allowedLangs: Array.from(langs).sort(),
        maxAudioSeconds,
        sampleRateHz,
      };
    },

    async prepare() {
      if (state === 'disposed') throw new Error('Cannot prepare a disposed speech provider');
      if (state === 'ready') return this.status();
      if (typeof sttBackend?.prepare === 'function') await sttBackend.prepare();
      if (typeof ttsBackend?.prepare === 'function') await ttsBackend.prepare();
      state = 'ready';
      return this.status();
    },

    async transcribe(pcmSamples, { lang = 'pl', signal } = {}) {
      assertReady();
      if (typeof sttBackend?.transcribe !== 'function') throw new Error('STT backend not configured');
      const normLang = assertLang(lang);
      const samples = pcmSamples instanceof Float32Array ? pcmSamples : new Float32Array(pcmSamples);
      const maxSamples = maxAudioSeconds * sampleRateHz;
      if (samples.length === 0 || samples.length > maxSamples) {
        throw new Error(`Audio length out of bounds (1..${maxSamples} samples)`);
      }
      if (signal?.aborted) throw new Error('Transcription cancelled');
      activeController = new AbortController();
      const onAbort = () => activeController?.abort();
      signal?.addEventListener('abort', onAbort, { once: true });
      state = 'busy';
      try {
        const res = await sttBackend.transcribe(samples, { lang: normLang, signal: activeController.signal });
        if (activeController.signal.aborted) throw new Error('Transcription cancelled');
        return {
          schema: SPEECH_SCHEMA,
          kind: 'stt',
          lang: normLang,
          text: String(res?.text || '').trim(),
          durationSec: Math.round((samples.length / sampleRateHz) * 1000) / 1000,
        };
      } finally {
        signal?.removeEventListener('abort', onAbort);
        activeController = null;
        if (state === 'busy') state = 'ready';
      }
    },

    async speak(text, { lang = 'pl', signal } = {}) {
      assertReady();
      if (typeof ttsBackend?.speak !== 'function') throw new Error('TTS backend not configured');
      const normLang = assertLang(lang);
      const clean = String(text || '').trim();
      if (!clean || clean.length > 500) throw new Error('TTS text must be 1..500 characters');
      if (signal?.aborted) throw new Error('Speech synthesis cancelled');
      activeController = new AbortController();
      const onAbort = () => activeController?.abort();
      signal?.addEventListener('abort', onAbort, { once: true });
      state = 'busy';
      try {
        const audio = await ttsBackend.speak(clean, { lang: normLang, signal: activeController.signal });
        if (activeController.signal.aborted) throw new Error('Speech synthesis cancelled');
        return { schema: SPEECH_SCHEMA, kind: 'tts', lang: normLang, audio };
      } finally {
        signal?.removeEventListener('abort', onAbort);
        activeController = null;
        if (state === 'busy') state = 'ready';
      }
    },

    cancel() {
      if (activeController) activeController.abort();
    },

    async dispose() {
      if (state === 'disposed') return;
      this.cancel();
      state = 'disposed';
      if (typeof sttBackend?.dispose === 'function') await sttBackend.dispose();
      if (typeof ttsBackend?.dispose === 'function') await ttsBackend.dispose();
    },
  };
}
