import test from 'node:test';
import assert from 'node:assert/strict';
import { SPEECH_SCHEMA, createLocalSpeechProvider } from './speech-worker.mjs';
import { UI_SCHEMA, buildCapabilityUiModel, renderCapabilityFormHtml } from './capability-ui.mjs';

test('LocalSpeechProvider enforces prepare/transcribe/speak/cancel/dispose lifecycle and bounds', async () => {
  let disposed = false;
  const provider = createLocalSpeechProvider({
    sttBackend: {
      async prepare() {},
      async transcribe(samples, { lang }) { return { text: `ok:${lang}:${samples.length}` }; },
      async dispose() { disposed = true; },
    },
    ttsBackend: {
      async speak(text, { lang }) { return new Uint8Array([lang.charCodeAt(0), text.length]); },
    },
    maxAudioSeconds: 2,
    sampleRateHz: 1000,
  });

  await assert.rejects(() => provider.transcribe(new Float32Array(10)), /must be prepared/);
  const st = await provider.prepare();
  assert.equal(st.schema, SPEECH_SCHEMA);
  assert.equal(st.state, 'ready');

  const stt = await provider.transcribe(new Float32Array(500), { lang: 'pl' });
  assert.equal(stt.text, 'ok:pl:500');
  assert.equal(stt.durationSec, 0.5);

  const tts = await provider.speak('Gotowe', { lang: 'en' });
  assert.equal(tts.kind, 'tts');
  assert.equal(tts.audio.length, 2);

  await assert.rejects(() => provider.transcribe(new Float32Array(5000)), /out of bounds/);
  await assert.rejects(() => provider.speak('Hallo', { lang: 'de' }), /Unsupported speech language/);

  const ac = new AbortController();
  ac.abort();
  await assert.rejects(() => provider.transcribe(new Float32Array(10), { signal: ac.signal }), /cancelled/);

  await provider.dispose();
  assert.equal(disposed, true);
  await assert.rejects(() => provider.prepare(), /disposed/);
});

test('buildCapabilityUiModel & renderCapabilityFormHtml generate safe bounded controls and block XSS', () => {
  const model = buildCapabilityUiModel({
    capabilities: [
      {
        uri: 'hid://device/mouse-1',
        label: 'MX Master <script>alert(1)</script>',
        ops: ['enable', 'disable'],
        bounds: { dpi: { min: 400, max: 8000 } },
      },
    ],
  });
  assert.equal(model.schema, UI_SCHEMA);
  assert.equal(model.count, 1);

  const html = renderCapabilityFormHtml(model);
  assert.equal(html.includes('<script>'), false);
  assert.equal(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), true);
  assert.equal(html.includes('min="400" max="8000"'), true);
  assert.equal(html.includes('data-op="enable"'), true);

  assert.throws(
    () => buildCapabilityUiModel({ capabilities: [{ uri: 'javascript:alert(1)', ops: ['run'] }] }),
    /Unsafe or invalid capability URI/,
  );
});
