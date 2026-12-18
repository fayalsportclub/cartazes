/* Tira o fundo da foto dentro do aparelho. Modelo: ISNet (DIS, Apache 2.0). Motor: ONNX Runtime Web (MIT).
   Recebe {pixels: RGBA 1024x1024}; devolve {mascara: Uint8 1024x1024}. Não envia a foto a lado nenhum. */
import * as ort from './ort.mjs';
const L = 1024, PARTES = ['modelo-0.bin', 'modelo-1.bin'], TOTAL = self.name ? +self.name : 60e6;
let lidos = 0, ultimo = 0;
async function buscar(nome) {
  const url = new URL(nome, import.meta.url).href; let r, loja = null;
  try { loja = await caches.open('fsc-recorte-1'); r = await loja.match(url); } catch { /* sem cache, descarrega */ }
  const novo = !r; if (novo) r = await fetch(url);
  if (!r.ok) throw new Error('rede');
  const partes = [], f = r.body.getReader(); let n = 0;
  for (;;) { const { done, value } = await f.read(); if (done) break; partes.push(value); n += value.length; lidos += value.length; if (novo && lidos - ultimo > 4e5) { ultimo = lidos; postMessage({ lidos, total: TOTAL }); } }
  const b = new Uint8Array(n); let q = 0; for (const p of partes) { b.set(p, q); q += p.length; }
  if (novo && loja) try { await loja.put(url, new Response(b)); } catch { /* sem espaço: volta a descarregar na próxima */ }
  return b;
}
onmessage = async ({ data }) => {
  try {
    const wasm = await buscar('ort.wasm'), ps = []; for (const p of PARTES) ps.push(await buscar(p));
    let modelo = new Uint8Array(ps.reduce((a, p) => a + p.length, 0)), q = 0; for (const p of ps) { modelo.set(p, q); q += p.length; } ps.length = 0;
    postMessage({ fase: 'recortar' });
    ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = wasm.buffer;
    const s = await ort.InferenceSession.create(modelo, { executionProviders: ['wasm'], enableCpuMemArena: false, extra: { session: { disable_quant_qdq: '1' } } }); modelo = null;
    const d = data.pixels, n = L * L, x = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) x[k * n + i] = d[i * 4 + k] / 255 - .5;
    const r = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, L, L]) }), y = r[s.outputNames[0]].data;
    let a = 1e9, b = -1e9; for (const v of y) { if (v < a) a = v; if (v > b) b = v; }
    const m = new Uint8Array(n); for (let i = 0; i < n; i++) m[i] = Math.max(0, Math.min(255, ((y[i] - a) / (b - a) - .06) / .88 * 255));
    postMessage({ mascara: m, cheio: b - a > .3 && b > .5 }, [m.buffer]);
  } catch (e) { postMessage({ erro: String(e && e.message || e) }); }
};
