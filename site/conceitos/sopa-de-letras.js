FSC.conceito({
  id: 'sopa-de-letras', nome: 'Sopa de letras', resumo: 'O lema do clube escondido, mas pouco.',
  casa: ['Encontraste tudo? Falta encontrares lugar.', 'Solução: {campo}, às {hora}.', 'Passatempo de {dia}. Dura 90 minutos.'],
  fora: ['Encontraste tudo? Falta encontrares boleia.', 'Solução: {campo}, às {hora}.', 'Passatempo de {dia}. Joga-se fora.'],
  desenhar(c, p) {
    const { COR, txt, par, foto, simbolo, Cap } = FSC;
    const inv = p.v % 2 === 1, fundo = inv ? COR.verde : COR.branco, tinta = inv ? COR.branco : COR.fundo, marca = inv ? COR.branco : COR.verde, naMarca = inv ? COR.verde : COR.branco;
    c.fillStyle = fundo; c.fillRect(0, 0, p.W, p.H);
    const G = ['VAMOSQREDU', 'KFAYALTNGO', 'BANCADAHPI', 'MQTCL', 'IUPRA', 'SENEB', 'ZRORV', 'GEADI', 'LRUTN'], x0 = 46, cw = 98.8, y0 = p.topo - 10, y1 = p.base, ch = (y1 - 300 - y0) / 9;
    const P = [[0, 0, 5, 0], [1, 1, 5, 0], [2, 0, 7, 0], [3, 1, 6, 1], [3, 3, 4, 1]], dentro = new Set(), d = Math.min(cw, ch) - 14;
    for (const [l, k, n, v] of P) {
      for (let i = 0; i < n; i++) dentro.add(v ? `${l + i},${k}` : `${l},${k + i}`);
      const a = x0 + k * cw + (cw - d) / 2, b = y0 + l * ch + (ch - d) / 2; FSC.caixa(c, a, b, v ? d : (n - 1) * cw + d, v ? (n - 1) * ch + d : d, d / 2); c.fillStyle = marca; c.fill();
    }
    G.forEach((s, l) => [...s].forEach((q, k) => { const on = dentro.has(`${l},${k}`); c.globalAlpha = on ? 1 : inv ? .55 : .38; txt(c, q, x0 + (k + .5) * cw, y0 + (l + .5) * ch + 26, { f: on ? 'xc' : 'bd', t: on ? 78 : 60, a: 'center', cor: on ? naMarca : tinta }); c.globalAlpha = 1; }));
    // a foto ocupa o resto da grelha
    const fx = x0 + 5 * cw + 12, fy = y0 + 3 * ch + 10, fw = p.W - fx - x0, fh = 6 * ch - 14; c.save(); FSC.caixa(c, fx, fy, fw, fh, 44); c.clip(); c.fillStyle = inv ? COR.fundo : COR.claro; c.fillRect(fx, fy, fw, fh); foto(c, p, fx, fy, fw, fh, { aperto: 2.4 }); c.restore();
    // o jogo
    const a = y1 - 300; txt(c, p.frase, 52, a + 60, { f: 'bd', t: 44, max: 976, cor: tinta });
    simbolo(c, p, 966, a + 192, 166); const h = txt(c, p.t.hora, 46, a + 222, { f: 'xc', t: 190, max: 350, cor: inv ? COR.ouro : COR.verde }), tx = 46 + h.w + 28, tw = 874 - tx;
    txt(c, p.jogo, tx, a + 134, { f: 'xc', t: 70, max: tw, cor: tinta }); txt(c, Cap(p.t.longa), tx, a + 182, { f: 'bd', t: 38, max: tw, cor: tinta }); txt(c, p.campo, tx, a + 226, { f: 'tx', t: 36, max: tw, cor: tinta });
    txt(c, p.comp, 50, a + 290, { f: 'bd', t: 42, max: 800, cor: tinta });
  }
});
