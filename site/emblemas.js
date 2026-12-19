/* Emblema do adversário: opcional, para o cartaz Frente a frente. Fica guardado só neste aparelho, por clube, e nunca vai para o servidor. */
(function () {
  const $ = id => document.getElementById(id), CHAVE = 'fsc-emblemas', MAX = 360, campo = $('adversario'), zona = $('emblema'), imagens = new Map();
  const nome = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  let guardados = {}; try { guardados = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { /* sem armazenamento */ }
  const gravar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(guardados)); return true; } catch { return false; } };
  const redesenhar = () => window.Cartazes?.redesenhar();
  async function abrir(k) { const i = new Image(); i.src = guardados[k]; try { await i.decode(); imagens.set(k, i); } catch { delete guardados[k]; } }
  FSC.emblema = n => imagens.get(nome(n)) || null;

  /* Reduz, tira o fundo branco liso à volta (a partir dos cantos) e corta as margens. */
  function preparar(img) {
    const e = Math.min(1, 900 / Math.max(img.width, img.height)), w = Math.max(1, Math.round(img.width * e)), h = Math.max(1, Math.round(img.height * e)), a = document.createElement('canvas'); a.width = w; a.height = h;
    const x = a.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, w, h);
    const D = x.getImageData(0, 0, w, h), d = D.data, branco = i => d[i + 3] > 250 && d[i] > 236 && d[i + 1] > 236 && d[i + 2] > 236;
    if ([0, w - 1, (h - 1) * w, h * w - 1].every(i => branco(i * 4))) {
      const visto = new Uint8Array(w * h), fila = []; const ver = i => { if (!visto[i] && branco(i * 4)) { visto[i] = 1; fila.push(i); } };
      for (let i = 0; i < w; i++) { ver(i); ver((h - 1) * w + i); } for (let j = 0; j < h; j++) { ver(j * w); ver(j * w + w - 1); }
      while (fila.length) { const i = fila.pop(), c = i % w; d[i * 4 + 3] = 0; if (c) ver(i - 1); if (c < w - 1) ver(i + 1); if (i >= w) ver(i - w); if (i < w * (h - 1)) ver(i + w); }
      // orla: os píxeis quase brancos encostados ao que saiu ficam transparentes na medida da sua brancura
      for (let n = 0; n < 2; n++) { const b = []; for (let i = 0; i < w * h; i++) if (!visto[i]) { const c = i % w; if ((c && visto[i - 1]) || (c < w - 1 && visto[i + 1]) || (i >= w && visto[i - w]) || (i < w * (h - 1) && visto[i + w])) b.push(i); } for (const i of b) { const m = Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); if (m > 90) { d[i * 4 + 3] = Math.round(255 * Math.max(0, 1 - (m - 90) / 130)); visto[i] = 1; } } }
      x.putImageData(D, 0, 0);
    }
    let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 12) { const c = i % w, l = (i - c) / w; if (c < x0) x0 = c; if (c > x1) x1 = c; if (l < y0) y0 = l; if (l > y1) y1 = l; }
    if (x1 < 0) return null;
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1, s = Math.min(1, MAX / Math.max(cw, ch)), b = document.createElement('canvas'); b.width = Math.max(1, Math.round(cw * s)); b.height = Math.max(1, Math.round(ch * s));
    const z = b.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(a, x0, y0, cw, ch, 0, 0, b.width, b.height); return b.toDataURL('image/png');
  }

  function mostrar() {
    const k = nome(campo.value), tem = imagens.get(k); zona.hidden = !k; $('erro-emblema').hidden = true;
    $('emblema-img').hidden = !tem; if (tem) $('emblema-img').src = tem.src; $('emblema-tirar').hidden = !tem;
    $('emblema-por').textContent = tem ? 'Trocar emblema' : 'Juntar emblema do adversário';
  }
  const erro = s => { $('erro-emblema').textContent = s; $('erro-emblema').hidden = false; };
  $('emblema-por').onclick = () => $('emblema-ficheiro').click();
  $('emblema-ficheiro').onchange = async e => {
    const f = e.target.files[0], k = nome(campo.value); e.target.value = ''; if (!f || !k) return;
    const u = URL.createObjectURL(f), i = new Image(); i.src = u;
    try { await i.decode(); } catch { URL.revokeObjectURL(u); return erro('Não consegui abrir a imagem. Experimenta um PNG ou JPG.'); }
    const png = preparar(i); URL.revokeObjectURL(u); if (!png) return erro('A imagem parece vazia. Escolhe outra.');
    guardados[k] = png; await abrir(k); const ok = gravar(); mostrar(); redesenhar(); if (!ok) erro('O emblema serve para este cartaz, mas não ficou guardado para a próxima.');
  };
  $('emblema-tirar').onclick = () => { const k = nome(campo.value); delete guardados[k]; imagens.delete(k); gravar(); mostrar(); redesenhar(); $('emblema-por').focus(); };
  campo.addEventListener('input', mostrar); campo.addEventListener('change', mostrar);
  // o jogo também muda por fora (link da FSC Digital, Cartaz só deste jogo): nesse caso não há evento no campo
  let ultimo; setInterval(() => { if (campo.value !== ultimo) { ultimo = campo.value; mostrar(); } }, 400);
  Promise.all(Object.keys(guardados).map(abrir)).then(() => { mostrar(); redesenhar(); });
})();
