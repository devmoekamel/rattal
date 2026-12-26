// The microphone and Tilawa v6, which follows the reciter word by word on this device.
const ENGINE = '@tilawa/core/web';

let engine;
/** Downloads the checker once; the browser keeps it for next time. */
/* onProgress receives the percentage, then the megabytes loaded and in total. */
export function prepareEngine(onProgress) {
  progressListener = onProgress ?? progressListener;
  engine ??= import(ENGINE)
    .then(({ createTilawa }) => createTilawa({
      telemetry: false,
      onProgress: ({ stage, loaded, total }) => {
        if (!sizes[stage]) return;
        sizes[stage] = [loaded, total];
        const [done, all] = [0, 1].map((i) => sizes.model[i] + sizes.reference[i]);
        progressListener?.((done / all) * 100, Math.floor(done / 1e6), Math.round(all / 1e6));
      },
    }))
    .catch((error) => { engine = undefined; throw error; });
  return engine;
}
let progressListener;
const sizes = { model: [0, 39.4e6], reference: [0, 2.3e6] }; // bytes loaded and in total

/** True when an earlier visit already saved the model and its reference in this browser. */
export async function engineSaved() {
  try {
    const saved = (await (await caches.open('tilawa-models-v6')).keys()).map((r) => r.url);
    return ['/model.onnx', '/verifier.onnx', '/reference/'].every((part) => saved.some((url) => url.includes(part)));
  } catch {
    return false;
  }
}

/**
 * Starts listening. Call it from a tap, so the browser allows the microphone.
 * Resolves to a function that stops, or undefined if `signal` aborted first.
 */
export async function listen({ from, to, pronunciation, signal, onEvent, onLevel, onError, onProgress }) {
  if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('No microphone'), { reason: 'unavailable' });
  const context = new AudioContext();
  let stream;
  const release = () => {
    stream?.getTracks().forEach((track) => track.stop());
    if (context.state !== 'closed') context.close();
  };
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    if (signal.aborted) return void release();
    const tilawa = await prepareEngine(onProgress);
    if (signal.aborted) return void release();

    const session = tilawa.startMemorization({ from, to }, { pronunciation, confirm: { after: 'next-word' } });
    session.subscribe(onEvent);
    const microphone = await tilawa.listen(session, {
      prepared: { context, stream: Promise.resolve(stream), release },
      onLevel, onError,
    });
    return async () => {
      await microphone.stop();
      session.dispose();
    };
  } catch (error) {
    release();
    if (error.name === 'NotAllowedError') error.reason = 'denied';
    if (error.name === 'NotFoundError') error.reason = 'unavailable';
    throw error;
  }
}
