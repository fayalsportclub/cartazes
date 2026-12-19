FSC.conceito({
  id: 'modo-bancada', nome: 'Modo bancada', resumo: 'Um interruptor gigante que desliga o sofá.',
  casa: ['Não pode ser desativado até ao apito final.', 'Som no máximo. Vibração na bancada.', 'O sofá está em modo de avião.'],
  fora: ['Funciona em qualquer campo.', 'Em roaming, com a mesma voz.', 'Ativo também fora de casa.'],
  desenhar(c, p) {
    const { COR, txt, par, caixa, sombra, semSombra, foto, simbolo, Cap } = FSC;
    const esc = p.v % 2 === 1, fundo = esc ? COR.fundo : COR.branco, tinta = esc ? COR.branco : COR.verde, fraco = esc ? '#7fb09b' : '#93a69d';
    c.fillStyle = fundo; c.fillRect(0, 0, p.W, p.H);
    const y0 = p.topo, y1 = p.base, vao = p.story ? (p.aperto ? 14 : 60) : 0;
    // linha desligada
    txt(c, 'Modo sofá', 60, y0 + 62, { f: 'bd', t: 60, cor: fraco });
    caixa(c, 378, y0 + 10, 124, 68, 34); c.fillStyle = esc ? '#1f6149' : '#d5ded9'; c.fill();
    c.fillStyle = COR.branco; c.beginPath(); c.arc(412, y0 + 44, 28, 0, 7); c.fill();
    simbolo(c, p, 966, y0 + 66, 150);
    // linha ligada
    const a = y0 + 128 + vao;
    const m = txt(c, 'MODO', 50, a + 232, { f: 'xc', t: 300, cor: tinta });
    const b = txt(c, 'BANCADA', 50, a + 232 + 262, { f: 'xc', t: 300, encher: 984, medir: 1 });
    const alt = b.t * .70;
    txt(c, 'BANCADA', 48, a + 232 + alt + 26, { f: 'xc', t: 300, encher: 984, cor: tinta });
    par(c, p.frase, 50 + m.w + 34, a + 232 - 62, { f: 'bd', t: 40, max: 980 - m.w - 70, linhas: 4, cor: esc ? COR.ouro : COR.fundo, base: 'baixo', e: 1.12 });
    // interruptor
    const py = a + 232 + alt + 26 + 48 + vao, ph = y1 - py - 196 - vao, r = ph / 2;
    caixa(c, 48, py, 984, ph, r); c.fillStyle = esc ? COR.folha : COR.verde; c.fill();
    const kx = 1032 - r;
    sombra(c, 50, 16, .4); c.fillStyle = COR.branco; c.beginPath(); c.arc(kx, py + r, r - 14, 0, 7); c.fill(); semSombra(c);
    c.save(); c.beginPath(); c.arc(kx, py + r, r - 30, 0, 7); c.clip(); c.fillStyle = COR.claro; c.fillRect(kx - r, py, 2 * r, ph);
    foto(c, p, kx - r + 30, py + 30, ph - 60, ph - 60, { aperto: 1.7 }); c.restore();
    const lw = 984 - ph - r * .55 - 20, lx = 48 + r * .55, cy = py + r;
    const h = txt(c, p.t.hora, lx, 0, { f: 'xc', t: 250, max: lw, medir: 1 });
    txt(c, p.t.hora, lx, cy + h.t * .2, { f: 'xc', t: h.t, cor: COR.branco });
    txt(c, Cap(p.t.media), lx + 4, cy + h.t * .2 + 66, { f: 'bd', t: 50, max: lw, cor: COR.branco });
    // ficha
    txt(c, p.comp, 52, y1 - 124, { f: 'bd', t: 42, max: 976, cor: tinta });
    txt(c, p.jogo, 50, y1 - 46, { f: 'xc', t: 78, max: 980, cor: tinta });
    txt(c, p.campo, 52, y1 + 2, { f: 'tx', t: 34, max: 976, cor: esc ? COR.claro : COR.fundo });
  }
});
