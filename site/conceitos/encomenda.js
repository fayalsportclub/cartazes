FSC.conceito({
  id: 'encomenda', nome: 'Encomenda a caminho', resumo: 'O jogo como uma entrega que exige a tua presença.',
  casa: ['Entrega só em mãos. Tens de estar lá.', 'Não deixamos no vizinho. Vem buscar.', 'Não aceita devoluções.'],
  fora: ['Entrega fora da zona habitual.', 'Destino: {campo}.', 'Portes pagos em voz.'],
  desenhar(c, p) {
    const { COR, txt, par, caixa, rodar, sombra, semSombra, foto, simbolo, codigoBarras, Cap } = FSC;
    const esc = p.v % 2 === 1, fundo = esc ? COR.claro : COR.verde, tinta = COR.fundo, fita = esc ? COR.verde : COR.branco, lf = esc ? COR.branco : COR.verde;
    c.fillStyle = fundo; c.fillRect(0, 0, p.W, p.H);
    // fitas de embalar
    const faixa = (x, y, g) => rodar(c, x, y, g, () => {
      sombra(c, 18, 6, .2); c.fillStyle = fita; c.fillRect(-1300, -48, 2600, 96); semSombra(c);
      c.font = FSC.fonte('xc', 58); c.fillStyle = lf; c.textAlign = 'left'; const s = 'CRER E QUERER   FAYAL SPORT CLUB   '; const w = c.measureText(s).width;
      for (let q = -1300; q < 1300; q += w) c.fillText(s, q, 20);
    });
    faixa(540, p.H * .5, p.story ? 62 : 54);
    const lh = p.aperto ? 1290 : p.story ? 1400 : 1196, lw = 920;
    rodar(c, 540, p.aperto ? 836 : p.H / 2, -2.5, () => {
      if (!p.story && p.H < 1200) c.scale(p.H / 1224, p.H / 1224); // faixa mais alta, com 1 ou 2 patrocinadores
      const x = -lw / 2, y = -lh / 2;
      sombra(c, 50, 20, .35); caixa(c, x, y, lw, lh, 20); c.fillStyle = COR.branco; c.fill(); semSombra(c);
      c.save(); caixa(c, x, y, lw, lh, 20); c.clip();
      const L = (a, b, d, e) => { c.strokeStyle = tinta; c.lineWidth = 6; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); };
      // cabeçalho
      c.fillStyle = esc ? COR.verde : COR.fundo; c.fillRect(x, y, lw, 262);
      txt(c, 'SAIU PARA', x + 40, y + 122, { f: 'xc', t: 124 });
      txt(c, 'ENTREGA', x + 40, y + 232, { f: 'xc', t: 124 });
      const hw = txt(c, 'SAIU PARA', 0, 0, { f: 'xc', t: 124, medir: 1 }).w;
      par(c, p.frase, x + 40 + hw + 40, y + 190, { f: 'bd', t: 34, max: lw - hw - 290, linhas: 4, cor: COR.branco, base: 'baixo', e: 1.14 });
      simbolo(c, p, x + lw - 98, y + 131, 196);
      // foto + destinatário
      const fy = y + 262, fh = lh - 262 - 470, fw = 560;
      c.fillStyle = COR.claro; c.fillRect(x, fy, fw, fh); foto(c, p, x, fy, fw, fh, { aperto: 1.9 });
      L(x + fw, fy, x + fw, fy + fh); L(x, fy + fh, x + lw, fy + fh);
      const cel = fh / (fh > 620 ? 3 : 2), g1 = fy + cel + Math.max(0, (cel - 206) / 2) - 8, g0 = fy + Math.max(0, (cel - 206) / 2) - 8, tx = x + fw + 30, tw = lw - fw - 56;
      txt(c, 'Entregar a', tx, g0 + 52, { f: 'tx', t: 28, cor: tinta });
      txt(c, 'Bancada', tx, g0 + 112, { f: 'xc', t: 66, max: tw, cor: tinta });
      par(c, p.campo, tx, g0 + 154, { f: 'bd', t: 32, max: tw, linhas: 2, cor: tinta });
      L(x + fw, fy + cel, x + lw, fy + cel);
      txt(c, 'Conteúdo', tx, g1 + 52, { f: 'tx', t: 28, cor: tinta });
      txt(c, p.equipa, tx, g1 + 112, { f: 'xc', t: 66, max: tw, cor: tinta });
      par(c, p.prova || 'Dia de jogo', tx, g1 + 154, { f: 'bd', t: 34, max: tw, linhas: 2, cor: tinta });
      if (fh > 620) { L(x + fw, fy + 2 * cel, x + lw, fy + 2 * cel); par(c, 'Frágil: leva coração', tx, fy + 2 * cel + cel / 2, { f: 'xc', t: 66, max: tw, linhas: 3, cor: COR.rubro, e: 1 }); }
      // hora de entrega
      const gy = fy + fh;
      txt(c, p.t.hora, x + 36, gy + 182, { f: 'xc', t: 210, cor: COR.verde, max: 420 });
      txt(c, Cap(p.t.longa), x + 480, gy + 74, { f: 'bd', t: 38, max: lw - 516, cor: tinta });
      const [e1, e2] = p.jogo.split(' × ');
      txt(c, e1, x + 480, gy + 140, { f: 'xc', t: 58, max: lw - 516, cor: tinta }); txt(c, '× ' + e2, x + 480, gy + 196, { f: 'xc', t: 58, max: lw - 516, cor: tinta });
      L(x, gy + 220, x + lw, gy + 220);
      // seguimento
      const sy = gy + 270, pts = ['Treinado', 'Equipado', 'A caminho', 'Entregue'], s0 = x + 90, s1 = x + lw - 90;
      c.strokeStyle = COR.claro; c.lineWidth = 12; c.beginPath(); c.moveTo(s0, sy); c.lineTo(s1, sy); c.stroke();
      c.strokeStyle = COR.verde; c.beginPath(); c.moveTo(s0, sy); c.lineTo(s0 + (s1 - s0) * 2 / 3, sy); c.stroke();
      pts.forEach((n, i) => {
        const q = s0 + (s1 - s0) * i / 3; c.fillStyle = i < 3 ? COR.verde : COR.branco; c.strokeStyle = i < 3 ? COR.verde : '#9cc9b5'; c.lineWidth = 6;
        c.beginPath(); c.arc(q, sy, i === 2 ? 26 : 18, 0, 7); c.fill(); c.stroke();
        if (i === 2) { c.fillStyle = COR.ouro; c.beginPath(); c.arc(q, sy, 13, 0, 7); c.fill(); }
        txt(c, n, q, sy + 62, { f: i === 2 ? 'bd' : 'tx', t: 28, a: 'center', cor: tinta });
      });
      codigoBarras(c, x + 36, gy + 362, lw - 72, 74, p.jogo + p.t.pontos, tinta);
      c.restore();
    });
  }
});
