/* Linha fotográfica: a foto manda, letra gigante e pouco texto. Há sempre pelo menos um destes nas três propostas (linha: 'foto').
   Se a app tirou o fundo, usa as duas imagens: a fotografia original atrás e a pessoa recortada à frente das letras. */
{
  const { COR, txt, par, caixa, rodar, sombra, semSombra, foto, simbolo, Cap } = FSC, lim = (a, b, v) => Math.max(a, Math.min(b, v));
  /* Pessoa sem fundo dentro de uma caixa: a cabeça fica sempre inteira; se não couber, corta-se em baixo. */
  function pessoa(c, p, x, y, w, h, aperto) {
    const f = p.foto, i = f.img, s = Math.min(w / i.width * aperto, h / i.height * 1.75) * (f.zoom || 1), iw = i.width * s, ih = i.height * s;
    c.imageSmoothingQuality = 'high'; c.drawImage(i, iw > w ? lim(x + w - iw, x, x + w / 2 - f.x * iw) : x + (w - iw) / 2, Math.max(y, y + h - ih), iw, ih);
  }
  /* Enche o retângulo com a foto. Devolve a função que volta a desenhar só a pessoa, no mesmo sítio, até ao limite dado; null se não houver recorte. */
  function cena(c, p, x, y, w, h, o = {}) {
    const f = p.foto, ori = f?.recorte && f.original && f.corte;
    if (!f || !f.recorte) { foto(c, p, x, y, w, h); return null; }
    if (!ori) return (x0 = x, x1 = x + w) => { c.save(); c.beginPath(); c.rect(x0, y, x1 - x0, h); c.clip(); pessoa(c, p, x, y + h * (o.ar ?? .1), w, h * (1 - (o.ar ?? .1)), o.aperto || 1.2); c.restore(); };
    const i = f.original, [a, b, cw, ch] = f.corte, s = Math.max(w / i.width, h / i.height) * (f.zoom || 1), px = a + f.x * cw, py = b + f.y * ch;
    const dx = lim(x + w - i.width * s, x, x + w / 2 - px * s), dy = lim(y + h - i.height * s, y, y + h * .4 - py * s);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(i, dx, dy, i.width * s, i.height * s); c.restore();
    return (x0 = x, x1 = x + w) => { c.save(); c.beginPath(); c.rect(x0, y, x1 - x0, h); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(f.img, dx + a * s, dy + b * s, cw * s, ch * s); c.restore(); };
  }
  const semCenario = p => p.foto?.recorte && !(p.foto.original && p.foto.corte);
  function degrade(c, x, y, w, h, cor, ...l) { const g = c.createLinearGradient(0, y, 0, y + h); l.forEach((q, n) => g.addColorStop(n / (l.length - 1), `rgba(${cor},${q})`)); c.fillStyle = g; c.fillRect(x, y, w, h); }
  function tingir(c, x, y, w, h, cor, k) { c.save(); c.globalCompositeOperation = 'color'; c.fillStyle = cor; c.fillRect(x, y, w, h); c.globalCompositeOperation = 'multiply'; c.globalAlpha = k; c.fillRect(x, y, w, h); c.restore(); }
  function riscas(c, x, y, w, h, a, b, n) { c.fillStyle = a; c.fillRect(x, y, w, h); c.fillStyle = b; for (let i = 0; i < n; i += 2) c.fillRect(x + i * w / n, y, w / n, h); }

  FSC.conceito({
    id: 'titulo-vertical', nome: 'Título vertical', resumo: 'A foto de um lado, as equipas e a hora do outro.', linha: 'foto',
    casa: ['Lugar marcado na bancada.', 'A casa é nossa. Vem enchê-la.', 'Só faltas tu.'], fora: ['Onde joga o Fayal, estamos nós.', 'Vamos juntos.', 'A nossa voz também viaja.'],
    desenhar(c, p) {
      const X = 700, claro = p.v % 2 === 1, tinta = claro ? COR.verde : COR.branco, fim = p.story ? 1920 : p.H, m = (X + p.W) / 2, larg = p.W - X - 56, y0 = p.topo, y1 = p.base;
      if (semCenario(p)) riscas(c, 0, 0, X, fim, COR.verde, COR.folha, 6);
      const gente = cena(c, p, 0, 0, X, fim, { ar: .16, aperto: 1.6 });
      const g = c.createLinearGradient(X, 0, p.W, fim); if (claro) { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e3f1ea'); } else { g.addColorStop(0, COR.verde); g.addColorStop(1, '#00301f'); } c.fillStyle = g; c.fillRect(X, 0, p.W - X, fim);
      // equipas, de baixo para cima: são elas que têm o peso; «próximo jogo» é só o rótulo
      const M = s => s.toLocaleUpperCase('pt'), [A, B] = (p.d.casa ? ['Fayal', p.adv] : [p.adv, 'Fayal']).map(M), E = [];
      [A, B].forEach((s, n) => { let t = 128, l; for (;;) { l = FSC.quebrar(c, s, 'xc', t, larg); if ((l.length < 3 && l.every(q => txt(c, q, 0, 0, { f: 'xc', t, medir: 1 }).w <= larg)) || t < 30) break; t *= .95; } if (n) E.push(['×', 62, 1]); l.forEach((q, i) => E.push([q, t, 0, i && /[ÀÁÂÃÉÊÍÓÔÕÚ]/.test(q) ? t * .16 : 0])); });
      const alt = E.reduce((u, [, t, , g = 0]) => u + t * .7 + 20 + g, -20), b = y1 - 178 - alt - 44, a = y0 + 250;
      const L = b - a, t = Math.min(88, 100 * L / txt(c, 'PRÓXIMO JOGO', 0, 0, { f: 'xc', t: 100, medir: 1 }).w), w = txt(c, 'PRÓXIMO JOGO', 0, 0, { f: 'xc', t, medir: 1 }).w;
      if (gente) { sombra(c, 40, 0, .35); gente(0, p.W); semSombra(c); degrade(c, X, b - 16, p.W - X, 38, claro ? '238,247,242' : '0,70,47', 0, 1); c.fillStyle = claro ? '#eef7f2' : '#00462f'; c.fillRect(X, b + 21, p.W - X, fim - b); }
      rodar(c, m + t * .35, b - (L - w) / 2, -90, () => txt(c, 'PRÓXIMO JOGO', 0, 0, { f: 'xc', t, cor: tinta }));
      degrade(c, 0, y1 - 250, X, fim - y1 + 250, '0,40,26', 0, .85);
      simbolo(c, p, m, y0 + 62, 138); par(c, p.comp, m, y0 + 172, { f: 'bd', t: 31, max: larg, linhas: 2, a: 'center', cor: tinta });
      let y = b + 44; E.forEach(([q, k, x, g = 0]) => { y += k * .7 + g; txt(c, q, m, y, { f: 'xc', t: k, a: 'center', max: larg, cor: x ? (claro ? COR.folha : COR.ouro) : tinta }); y += 20; });
      txt(c, p.t.hora, m, y1 - 78, { f: 'xc', t: 96, a: 'center', max: larg, cor: claro ? COR.folha : COR.ouro });
      txt(c, Cap(p.t.longa), m, y1 - 30, { f: 'tx', t: 32, a: 'center', max: larg, cor: tinta }); par(c, p.campo, m, y1 + 8, { f: 'tx', t: 30, a: 'center', max: larg, linhas: 1, cor: tinta });
      par(c, p.frase, 44, y1, { f: 'bd', t: 40, max: FSC.quebrar(c, p.frase, 'bd', 40, X - 84).length > 1 ? 440 : X - 84, linhas: 3, base: 'baixo', e: 1.12 });
    }
  });

  FSC.conceito({
    id: 'foto-inteira', nome: 'Foto inteira', resumo: 'A foto ocupa tudo. O jogo lê-se em três linhas, em baixo.', linha: 'foto',
    casa: ['Há jogo em casa.', 'Crer e querer.', 'Vemo-nos na bancada.'], fora: ['O Fayal faz-se à estrada.', 'Crer e querer.', 'Longe de casa, nunca sozinhos.'],
    desenhar(c, p) {
      const mono = p.v % 2 === 1, fim = p.story ? 1920 : p.H, y1 = p.base - (p.aperto ? 22 : 0); c.fillStyle = COR.fundo; c.fillRect(0, 0, p.W, fim);
      if (semCenario(p)) { const g = c.createRadialGradient(540, fim * .38, 60, 540, fim * .42, 900); g.addColorStop(0, mono ? '#dff1e8' : COR.folha); g.addColorStop(1, mono ? '#5fae8c' : COR.fundo); c.fillStyle = g; c.fillRect(0, 0, p.W, fim); c.globalAlpha = .12; simbolo(c, p, 540, fim * .42, fim * .72); c.globalAlpha = 1; }
      const gente = cena(c, p, 0, 0, p.W, fim, { ar: .12, aperto: 1.4 }); if (mono && p.foto && !semCenario(p)) tingir(c, 0, 0, p.W, fim, COR.verde, .55); if (gente) gente();
      degrade(c, 0, y1 - 620, p.W, fim - y1 + 620, '0,34,22', 0, .5, .93, .97); degrade(c, 0, 0, p.W, p.topo + 220, '0,34,22', p.story ? .6 : .5, 0);
      if (p.foto) simbolo(c, p, 966, p.topo + 70, 150); par(c, p.frase, 56, p.topo + 48, { f: 'bd', t: 44, max: 760, linhas: 2 });
      const [A, B] = p.d.casa ? ['FAYAL', p.adv] : [p.adv, 'FAYAL'], M = s => s.toLocaleUpperCase('pt'), q = txt(c, M(B), 0, 0, { f: 'xc', t: 190, max: 850, medir: 1 }), yb = y1 - 112;
      const w = txt(c, '×', 54, yb, { f: 'xc', t: q.t, cor: COR.ouro }).w; txt(c, M(B), 54 + w + 22, yb, { f: 'xc', t: q.t }); txt(c, M(A), 52, yb - q.t * .7 - 26, { f: 'xc', t: 190, max: 970 });
      c.fillStyle = COR.ouro; c.fillRect(56, y1 - 84, 92, 7); txt(c, `${Cap(p.t.media)}  /  ${p.t.hora}  /  ${p.campo}`, 54, y1 - 24, { f: 'bd', t: 48, max: 972 }); txt(c, p.comp, 55, y1 + 20, { f: 'tx', t: 34, max: 972 });
    }
  });

  FSC.conceito({
    id: 'letra-gigante', nome: 'Letra gigante', resumo: 'FAYAL repetido de cima a baixo, com a pessoa à frente das letras.', linha: 'foto',
    casa: ['Ouve-se melhor da bancada.', 'Diz-se com a voz toda.', 'Cinco letras. Um lugar para ti.'], fora: ['Ouve-se em qualquer campo.', 'Diz-se com a voz toda.', 'Cinco letras que viajam connosco.'],
    desenhar(c, p) {
      const claro = p.v % 2 === 1, fim = p.story ? 1920 : p.H, y0 = p.topo, y1 = p.base, cor = claro ? COR.verde : COR.branco, corta = !!p.foto?.recorte; c.fillStyle = claro ? '#eef6f1' : COR.verde; c.fillRect(0, 0, p.W, fim);
      const pe = y1 - 236, t = txt(c, 'FAYAL', 0, 0, { f: 'xc', t: 300, encher: 1000, medir: 1 }).t, alto = t * .7;
      const linha = (y, cheia) => { c.font = FSC.fonte('xc', t); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; if (cheia) { c.fillStyle = cor; c.fillText('FAYAL', 38, y); } else { c.strokeStyle = cor; c.globalAlpha = .55; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeText('FAYAL', 38, y); c.globalAlpha = 1; } };
      const topo = y0 + 66;
      if (corta || !p.foto) { c.save(); c.beginPath(); c.rect(0, topo, p.W, pe - topo); c.clip(); for (let n = 0; n < 5; n++) linha(topo + alto + 6 + n * (alto + 34), n === 0); c.restore(); if (corta) { c.save(); c.beginPath(); c.rect(0, 0, p.W, pe); c.clip(); pessoa(c, p, 60, topo + alto * .3, 960, pe - topo - alto * .3, 1.1); c.restore(); } else simbolo(c, p, 540, (topo + alto + pe) / 2 + 10, pe - topo - alto - 70); }
      else { linha(topo + alto + 4, true); const fy = topo + alto * .78; foto(c, p, 38, fy, 1004, pe - fy); }
      txt(c, p.comp, 42, y0 + 34, { f: 'bd', t: 38, max: 996, cor: cor });
      c.fillStyle = claro ? COR.verde : COR.fundo; c.fillRect(0, pe, p.W, fim - pe); const h = txt(c, p.t.hora, 1038, y1 - 22, { f: 'xc', t: 210, a: 'right', max: 400, cor: COR.ouro }), mx = 984 - h.w - 30;
      txt(c, p.jogo, 42, y1 - 138, { f: 'xc', t: 82, max: mx }); txt(c, Cap(p.t.longa), 43, y1 - 84, { f: 'bd', t: 42, max: mx }); txt(c, p.campo, 43, y1 - 38, { f: 'tx', t: 36, max: mx }); txt(c, p.frase, 43, y1 + 12, { f: 'tx', t: 34, max: 980, cor: COR.claro });
      if (p.foto) simbolo(c, p, 954, pe - 84, 150);
    }
  });

  FSC.conceito({
    id: 'selo', nome: 'Selo dos correios', resumo: 'O jogo em edição de coleção, com carimbo da Horta.', linha: 'foto',
    casa: ['Entrega em mão, na bancada.', 'Edição limitada a 90 minutos.', 'Crer e querer, desde 1909.'], fora: ['Correio expresso, com bancada incluída.', 'Edição limitada a 90 minutos.', 'Crer e querer, desde 1909.'],
    desenhar(c, p) {
      const claro = p.v % 2 === 1, fim = p.story ? 1920 : p.H; c.fillStyle = claro ? '#cfe5da' : '#00301f'; c.fillRect(0, 0, p.W, fim); riscasFundo();
      const x = 62, y = p.topo - (p.story ? 10 : 14), w = 956, h = p.base + (p.story ? 10 : 14) - y, r = 17, nx = 18, ny = Math.round(h / (w / nx));
      sombra(c, 46, 18, .5); c.fillStyle = '#fbfaf3'; c.beginPath(); const dx = w / nx, dy = h / ny; c.moveTo(x, y);
      for (let i = 0; i < nx; i++) { c.lineTo(x + (i + .5) * dx - r, y); c.arc(x + (i + .5) * dx, y, r, Math.PI, 0, true); } c.lineTo(x + w, y);
      for (let i = 0; i < ny; i++) { c.lineTo(x + w, y + (i + .5) * dy - r); c.arc(x + w, y + (i + .5) * dy, r, -Math.PI / 2, Math.PI / 2, true); } c.lineTo(x + w, y + h);
      for (let i = nx - 1; i >= 0; i--) { c.lineTo(x + (i + .5) * dx + r, y + h); c.arc(x + (i + .5) * dx, y + h, r, 0, Math.PI, true); } c.lineTo(x, y + h);
      for (let i = ny - 1; i >= 0; i--) { c.lineTo(x, y + (i + .5) * dy + r); c.arc(x, y + (i + .5) * dy, r, Math.PI / 2, -Math.PI / 2, true); } c.closePath(); c.fill(); semSombra(c);
      const a = x + 44, l = w - 88, fy = y + 152, b = y + h - 44, fh = b - 268 - fy;
      txt(c, 'FAYAL SPORT CLUB', a, y + 92, { f: 'xp', t: 60, max: l - 226, cor: COR.verde }); txt(c, p.comp, a + 1, y + 130, { f: 'bd', t: 32, max: l - 226, cor: COR.fundo }); txt(c, '1909', a + l, y + 126, { f: 'xc', t: 112, a: 'right', cor: COR.verde });
      const sc = semCenario(p); if (sc) riscas(c, a, fy, l, fh, COR.verde, COR.folha, 9); const gente = cena(c, p, a, fy, l, fh, { ar: .06, aperto: 1.4 }); if (gente) { if (!sc) tingir(c, a, fy, l, fh, COR.verde, .35); gente(); }
      const hr = txt(c, p.t.hora, a + l, b - 92, { f: 'xc', t: 190, a: 'right', max: 350, cor: COR.verde }), mx = l - hr.w - 30;
      const J = FSC.quebrar(c, p.jogo, 'xc', 96, mx); if (J.length > 1) par(c, p.jogo, a, b - 168, { f: 'xc', t: 84, max: mx, linhas: 2, e: .92, cor: COR.fundo }); else txt(c, p.jogo, a, b - 128, { f: 'xc', t: 120, max: mx, cor: COR.fundo });
      c.fillStyle = COR.verde; c.fillRect(a, b - 66, l, 4); txt(c, `${Cap(p.t.longa)}, ${p.campo}`, a, b - 26, { f: 'bd', t: 38, max: l, cor: COR.fundo }); txt(c, p.frase, a, b + 12, { f: 'tx', t: 32, max: l, cor: COR.fundo });
      if (p.foto) simbolo(c, p, a + 84, fy + fh - 96, 150);
      // carimbo do dia do jogo
      c.save(); c.translate(a + l - 148, fy + fh - 92); c.rotate(-.2); c.globalAlpha = .95; c.strokeStyle = COR.branco; c.fillStyle = 'rgba(0,58,38,.72)'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 122, 0, 7); c.fill(); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 80, 0, 7); c.stroke();
      const volta = (s, g0, baixo) => { c.font = FSC.fonte('bd', 27); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = COR.branco; const q = [...s], tot = q.reduce((u, i) => u + c.measureText(i).width + 4, 0); let g = g0 - (baixo ? -1 : 1) * tot / 202; for (const i of q) { const e = (c.measureText(i).width + 4) / 101; g += (baixo ? -1 : 1) * e / 2; c.save(); c.rotate(g); c.translate(0, baixo ? 101 : -101); c.fillText(i, 0, 0); c.restore(); g += (baixo ? -1 : 1) * e / 2; } };
      volta('HORTA · FAIAL', 0); volta('DIA DE JOGO', 0, true); txt(c, String(p.t.num), 0, 16, { f: 'xc', t: 92, a: 'center' }); txt(c, p.t.mes.slice(0, 3).toUpperCase(), 0, 50, { f: 'bd', t: 30, a: 'center' }); c.restore();
      function riscasFundo() { c.fillStyle = claro ? 'rgba(0,121,79,.10)' : 'rgba(255,255,255,.05)'; for (let i = -fim; i < p.W; i += 88) { c.beginPath(); c.moveTo(i, fim); c.lineTo(i + fim, 0); c.lineTo(i + fim + 44, 0); c.lineTo(i + 44, fim); c.fill(); } }
    }
  });
}
