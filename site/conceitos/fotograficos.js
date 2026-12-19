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
    if (!f || !f.recorte) { foto(c, p, x, y, w, h, { cx: o.cx }); return null; }
    if (!ori) return (x0 = x, x1 = x + w) => { c.save(); c.beginPath(); c.rect(x0, y, x1 - x0, h); c.clip(); pessoa(c, p, x, y + h * (o.ar ?? .1), w, h * (1 - (o.ar ?? .1)), o.aperto || 1.2); c.restore(); };
    const i = f.original, [a, b, cw, ch] = f.corte, s = Math.max(w / i.width, h / i.height) * (f.zoom || 1), px = a + f.x * cw, py = b + f.y * ch;
    const dx = lim(x + w - i.width * s, x, x + w * (o.cx || .5) - px * s), dy = lim(y + h - i.height * s, y, y + h * .4 - py * s);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(i, dx, dy, i.width * s, i.height * s); c.restore();
    return (x0 = x, x1 = x + w) => { c.save(); c.beginPath(); c.rect(x0, y, x1 - x0, h); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(f.img, dx + a * s, dy + b * s, cw * s, ch * s); c.restore(); };
  }
  const semCenario = p => p.foto?.recorte && !(p.foto.original && p.foto.corte);
  function degrade(c, x, y, w, h, cor, ...l) { const g = c.createLinearGradient(0, y, 0, y + h); l.forEach((q, n) => g.addColorStop(n / (l.length - 1), `rgba(${cor},${q})`)); c.fillStyle = g; c.fillRect(x, y, w, h); }
  function tingir(c, x, y, w, h, cor, k) { c.save(); c.globalCompositeOperation = 'color'; c.fillStyle = cor; c.fillRect(x, y, w, h); c.globalCompositeOperation = 'multiply'; c.globalAlpha = k; c.fillRect(x, y, w, h); c.restore(); }
  function riscas(c, x, y, w, h, a, b, n) { c.fillStyle = a; c.fillRect(x, y, w, h); c.fillStyle = b; for (let i = 0; i < n; i += 2) c.fillRect(x + i * w / n, y, w / n, h); }

  /* Escurece para o verde, do lado e do fundo, para as letras brancas se lerem sobre qualquer fotografia. */
  function lado(c, w, h, cor, ...l) { const g = c.createLinearGradient(0, 0, w, 0); l.forEach((q, n) => g.addColorStop(n / (l.length - 1), `rgba(${cor},${q})`)); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  const M = s => String(s).toLocaleUpperCase('pt');

  FSC.conceito({
    id: 'titulo-vertical', nome: 'Título vertical', resumo: 'A foto ocupa o cartaz todo; «próximo jogo» sobe pela esquerda, atrás da pessoa.', linha: 'foto',
    casa: ['Lugar marcado na bancada.', 'A casa é nossa. Vem enchê-la.', 'Só faltas tu.'], fora: ['Onde joga o Fayal, estamos nós.', 'Vamos juntos.', 'A nossa voz também viaja.'],
    desenhar(c, p) {
      const cima = p.v % 2 === 1, fim = p.story ? 1920 : p.H, X = 60, y0 = p.topo, y1 = p.base + (p.story ? p.aperto ? -8 : 0 : 8), sc = semCenario(p);
      if (sc) { const g = c.createRadialGradient(660, fim * .4, 60, 660, fim * .42, 1000); g.addColorStop(0, COR.verde); g.addColorStop(1, '#00231a'); c.fillStyle = g; c.fillRect(0, 0, p.W, fim); }
      let gente;
      if (sc) gente = () => { c.save(); c.beginPath(); c.rect(0, 0, p.W, fim); c.clip(); { const t = y0 + (cima ? 200 : 60); pessoa(c, p, 250, t, p.W - 250, fim - t, p.story ? 1.6 : 1.25); }; c.restore(); }; else { const t = cima && p.foto ? y0 + 140 : 0; c.fillStyle = '#001a11'; c.fillRect(0, 0, p.W, fim); gente = cena(c, p, 0, t, p.W, fim - t, { cx: .66 }); } // com os dados em cima, a foto começa mais abaixo, para não tapar o rosto
      c.fillStyle = 'rgba(0,26,17,.16)'; c.fillRect(0, 0, p.W, fim); lado(c, 620, fim, '0,26,17', .72, .5, 0);
      if (cima) { c.fillStyle = '#001a11'; if (p.foto) c.fillRect(0, 0, p.W, y0 + 141); degrade(c, 0, p.foto ? y0 + 140 : 0, p.W, p.foto ? 240 : y0 + 280, '0,26,17', p.foto ? 1 : .8, .55, 0); }
      const info = 176, a = cima ? y0 + info + 30 : y0, b = cima ? y1 : y1 - info - 34, t = txt(c, 'PRÓXIMO JOGO', 0, 0, { f: 'xc', t: 100, encher: b - a, medir: 1 }).t, k = Math.min(t, 250);
      rodar(c, X + k * .7, b, -90, () => txt(c, 'PRÓXIMO JOGO', 0, 0, { f: 'xc', t: k }));
      if (gente) { sombra(c, 34 * p.escala, 0, .45); gente(); semSombra(c); }
      if (!cima) degrade(c, 0, y1 - info - 48, p.W, fim - y1 + info + 48, '0,26,17', 0, .8, .9, .95);
      if (cima) { const g = c.createRadialGradient(1040, y1, 40, 1040, y1, 700); g.addColorStop(0, 'rgba(0,26,17,.85)'); g.addColorStop(1, 'rgba(0,26,17,0)'); c.fillStyle = g; c.fillRect(300, y1 - 700, p.W - 300, 700 + fim - y1); }
      let y = cima ? y0 + 34 : y1 - 128; const L = (s, f, t, m, e) => { txt(c, s, X, y, { f, t, max: m }); y += e; };
      L(M(p.jogo), 'xc', 62, cima ? 800 : 960, 50); L(M(`${p.t.longa}  |  ${p.t.hora}`), 'bd', 36, cima ? 800 : 960, 42); L(M(p.campo), 'bd', 32, cima ? 800 : 640, 40); L(p.comp, 'tx', 31, cima ? 800 : 640, 0);
      simbolo(c, p, 966, y0 + 62, 150);
      par(c, p.frase, 1030, y1 - (cima ? 0 : 8), { f: 'bd', t: cima ? 34 : 30, max: cima ? 620 : 300, linhas: 2, base: 'baixo', a: 'right' });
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

  /* Contorno de escudo em néon, muito maior do que o cartaz: só se veem bocados. */
  function neon(c, p, x, y, h) {
    const w = h * .78, e = new Path2D(); e.moveTo(x, y - h * .5); e.quadraticCurveTo(x + w * .26, y - h * .40, x + w * .5, y - h * .42); e.lineTo(x + w * .5, y + h * .08); e.quadraticCurveTo(x + w * .46, y + h * .36, x, y + h * .5); e.quadraticCurveTo(x - w * .46, y + h * .36, x - w * .5, y + h * .08); e.lineTo(x - w * .5, y - h * .42); e.quadraticCurveTo(x - w * .26, y - h * .40, x, y - h * .5); e.closePath();
    c.save(); c.lineJoin = 'round'; c.shadowColor = '#12e08f'; c.shadowBlur = 70 * p.escala; c.strokeStyle = '#17b877'; c.lineWidth = 20; c.stroke(e); c.shadowBlur = 26 * p.escala; c.strokeStyle = '#eafff5'; c.lineWidth = 9; c.stroke(e); c.restore();
  }
  function cortina(c, w, h) { c.fillStyle = '#00281c'; c.fillRect(0, 0, w, h); for (let x = -20, n = 0; x < w; n++) { const l = 46 + (n * 37) % 52, g = c.createLinearGradient(x, 0, x + l, 0); g.addColorStop(0, 'rgba(0,12,8,.75)'); g.addColorStop(.5, 'rgba(0,121,79,.38)'); g.addColorStop(1, 'rgba(0,12,8,.75)'); c.fillStyle = g; c.fillRect(x, 0, l + 1, h); x += l; } }

  FSC.conceito({
    id: 'letra-gigante', nome: 'Dia de Fayal', resumo: '«Dia de Fayal» no topo, com a pessoa à frente das letras.', linha: 'foto',
    casa: ['Vemo-nos na bancada.', 'Diz-se com a voz toda.', 'Cinco letras. Um lugar para ti.'], fora: ['Ouve-se em qualquer campo.', 'Diz-se com a voz toda.', 'Cinco letras que viajam connosco.'],
    desenhar(c, p) {
      const fim = p.story ? 1920 : p.H, y0 = p.topo, y1 = p.base + (p.story ? p.aperto ? -26 : 0 : 4), f = p.foto, estudio = !f || f.recorte && (p.v % 2 === 0 || semCenario(p));
      const t = txt(c, 'FAYAL', 0, 0, { f: 'xp', t: 200, encher: 964, medir: 1 }).t, alto = t * .7, pe = y0 + 62 + alto; let gente = null;
      if (estudio) { cortina(c, p.W, fim); neon(c, p, 540, fim * .5, fim * 1.12); if (f) gente = () => { c.save(); c.beginPath(); c.rect(0, 0, p.W, fim); c.clip(); pessoa(c, p, 60, pe - alto * .62, 960, fim - pe + alto * .62, p.story ? 1.9 : 1.3); c.restore(); }; }
      else {
        const t0 = f.recorte ? 0 : pe - alto * .75; c.fillStyle = '#001a11'; c.fillRect(0, 0, p.W, fim); gente = cena(c, p, 0, t0, p.W, fim - t0); // sem recorte, a foto começa a meio das letras, para não tapar o rosto
        c.fillStyle = 'rgba(0,26,17,.22)'; c.fillRect(0, 0, p.W, fim); if (t0) degrade(c, 0, t0 - 2, p.W, alto + 120, '0,26,17', 1, .6, 0); else degrade(c, 0, 0, p.W, pe + 260, '0,26,17', .85, .62, 0);
      }
      const D = [...'DIA DE']; let x = 62; D.forEach(i => { x += txt(c, i, x, y0 + 36, { f: 'xc', t: 56 }).w + 16; });
      txt(c, 'FAYAL', 54, pe, { f: 'xp', t });
      if (gente) { sombra(c, 34 * p.escala, 0, .5); gente(); semSombra(c); } else if (!f) simbolo(c, p, 540, (pe + y1 - 190) / 2 + 10, Math.min(560, y1 - 260 - pe));
      degrade(c, 0, y1 - 400, p.W, fim - y1 + 400, '0,26,17', 0, .86, .97);
      const J = M(p.jogo), m = f ? 790 : 960; txt(c, J, 60, y1 - 106, { f: 'xc', t: 84, max: m }); txt(c, M(`${p.t.longa}  |  ${p.t.hora}`), 61, y1 - 58, { f: 'bd', t: 36, max: m }); txt(c, M(p.campo), 61, y1 - 18, { f: 'bd', t: 32, max: m }); txt(c, p.comp, 61, y1 + 20, { f: 'tx', t: 31, max: m });
      par(c, p.frase, 61, y1 - 196, { f: 'bd', t: 38, max: 620, linhas: 2, base: 'baixo', cor: COR.claro });
      if (f) simbolo(c, p, 950, y1 - 66, 156);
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
