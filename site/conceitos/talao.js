FSC.conceito({
  id: 'talao', nome: 'Talão de compra', resumo: 'O jogo discriminado em talão, com a foto impressa a pontos.',
  casa: ['Guarde o talão. Não se aceita o sofá de volta.', 'Obrigado pela preferência. Volte sempre à bancada.', 'Paga-se com a voz.'],
  fora: ['Válido em qualquer bancada.', 'Compra feita fora. Garantia da casa.', 'Paga-se com a voz.'],
  desenhar(c, p) {
    const { COR, txt, par, rodar, sombra, semSombra, foto, simbolo, codigoBarras } = FSC;
    const inv = p.v % 2 === 1, fundo = inv ? COR.branco : COR.verde, papel = inv ? COR.verde : COR.branco, tinta = inv ? COR.branco : COR.fundo, lado = inv ? COR.verde : COR.branco;
    c.fillStyle = fundo; c.fillRect(0, 0, p.W, p.H);
    const y1 = p.base - 10, pw = 730, px = 300;
    // texto vertical na margem
    c.save(); c.translate(232, p.aperto ? 780 : p.H / 2); c.rotate(-Math.PI / 2);
    txt(c, 'DIA DE JOGO', 0, 0, { f: 'xc', t: 260, encher: p.aperto ? 1330 : p.H - (p.story ? 520 : 110), a: 'center', cor: lado }); c.restore();
    rodar(c, px + pw / 2, p.H / 2, 1.6, () => {
      c.translate(-pw / 2, -p.H / 2);
      const fim = p.aperto ? y1 - 26 : p.story ? y1 + 30 : y1 + 10, z = 24;
      sombra(c, 44, 14, .32); c.fillStyle = papel; c.beginPath(); c.moveTo(0, -60); c.lineTo(pw, -60); c.lineTo(pw, fim);
      const n = 18; for (let i = 0; i < n; i++) { const a = pw - pw * (i + .5) / n, b = pw - pw * (i + 1) / n; c.lineTo(a, fim + z); c.lineTo(b, fim); }
      c.fill(); semSombra(c);
      const m = 44, w = pw - 2 * m; let y = p.story ? 180 : 34;
      const trac = q => { c.save(); c.strokeStyle = tinta; c.lineWidth = 4; c.setLineDash([12, 9]); c.beginPath(); c.moveTo(m, q); c.lineTo(pw - m, q); c.stroke(); c.restore(); };
      simbolo(c, p, m + 60, y + 78, 152);
      txt(c, 'FAYAL SPORT CLUB', m + 144, y + 62, { f: 'monob', t: 46, max: w - 150, cor: tinta });
      txt(c, p.equipa, m + 144, y + 104, { f: 'monob', t: 34, max: w - 150, cor: tinta });
      txt(c, p.d.competicao || 'Desde 2-2-1909', m + 144, y + 144, { f: 'monob', t: 34, max: w - 150, cor: tinta });
      y += 182;
      // foto impressa a pontos
      const resto = 742, fh = fim - y - resto;
      pontos(c, p, m, y, w, fh, tinta, papel); y += fh + 54;
      const linha = (a, b, neg) => { const r = txt(c, b, pw - m, y, { f: 'monob', t: 34, a: 'right', cor: tinta }); txt(c, a, m, y, { f: neg ? 'mono' : 'mono', t: 34, max: w - r.w - 24, cor: tinta }); y += 46; };
      txt(c, p.equipas[0], m, y, { f: 'monob', t: 42, max: w, cor: tinta }); y += 46;
      txt(c, 'x ' + p.equipas[1], m, y, { f: 'monob', t: 42, max: w, cor: tinta }); y += 26; trac(y); y += 46;
      linha('1 bancada cheia', 'sim'); linha('Voz até ao fim', 'incl.'); linha('Cachecol', 'traga o seu'); linha('Sofá (devolução)', '-1'); y -= 18; trac(y);
      y += 140; txt(c, 'TOTAL', m, y - 66, { f: 'monob', t: 34, cor: tinta });
      txt(c, p.t.pontos, m, y - 24, { f: 'mono', t: 34, cor: tinta }); 
      txt(c, p.t.dia, m, y + 14, { f: 'monob', t: 34, cor: tinta });
      txt(c, p.t.hora, pw - m, y + 16, { f: 'xc', t: 176, a: 'right', cor: inv ? COR.branco : COR.verde, max: 400 });
      y += 70; txt(c, p.campo, m, y, { f: 'monob', t: 36, max: w, cor: tinta });
      y += 46; const fimp = par(c, p.frase, m, y, { f: 'mono', t: 29, max: w, linhas: 2, cor: tinta, e: 1.25 });
      codigoBarras(c, m, fim - 88, w, 66, p.t.pontos + p.adv, tinta);
    });
    function pontos(c, p, x, y, w, h, tinta, papel) {
      // meio-tom a pontos, numa grelha rodada, para ler como impressão térmica
      const k = .5, a = document.createElement('canvas'); a.width = Math.round(w * k); a.height = Math.round(h * k);
      const g = a.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#e9e9e9'; g.fillRect(0, 0, a.width, a.height); g.scale(k, k); foto(g, p, 0, 0, w, h, { aperto: 1.8 });
      const d = g.getImageData(0, 0, a.width, a.height).data, lum = new Float32Array(a.width * a.height); let mi = 255, ma = 0;
      for (let i = 0; i < lum.length; i++) { const l = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; lum[i] = l; }
      const o = Array.from(lum).filter((_, i) => i % 37 === 0).sort((a, b) => a - b); mi = o[Math.floor(o.length * .03)]; ma = Math.max(mi + 40, o[Math.floor(o.length * .95)]);
      const inv = tinta === '#ffffff', s = 5.6; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = tinta; c.beginPath();
      for (let j = 0, l = 0; j < h + s; j += s * .866, l++) for (let i = (l % 2) * s / 2; i < w + s; i += s) {
        const q = lum[Math.min(a.height - 1, Math.floor(j * k)) * a.width + Math.min(a.width - 1, Math.floor(i * k))];
        let e = 1 - Math.min(1, Math.max(0, (q - mi) / (ma - mi))); if (inv) e = 1 - e; const r = Math.sqrt(e) * s * .62;
        if (r > .5) { c.moveTo(x + i + r, y + j); c.arc(x + i, y + j, r, 0, 6.3); }
      }
      c.fill(); c.restore();
    }
  }
});
