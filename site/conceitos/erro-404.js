FSC.conceito({
  id: 'erro-404', nome: 'Erro 404', resumo: 'A página do sofá deixou de existir.',
  casa: ['Foi visto pela última vez a caminho da bancada.', 'Tenta outra vez na segunda-feira.', 'Estás a ser redirecionado para a bancada.'],
  fora: ['Estás a ser redirecionado para {campo}.', 'O sofá não joga fora. Nós jogamos.', 'Tenta outra vez na segunda-feira.'],
  desenhar(c, p) {
    const { COR, txt, par, caixa, foto, simbolo, Cap } = FSC;
    const claro = p.v % 2 === 1, fundo = claro ? COR.claro : COR.fundo, tinta = claro ? COR.verde : COR.branco;
    c.fillStyle = fundo; c.fillRect(0, 0, p.W, p.H);
    const y0 = p.topo, y1 = p.base;
    // barra de endereço
    caixa(c, 50, y0, 820, 84, 42); c.fillStyle = claro ? COR.branco : 'rgba(255,255,255,.13)'; c.fill();
    c.strokeStyle = tinta; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(100, y0 + 38, 15, 0, 7); c.moveTo(112, y0 + 50); c.lineTo(122, y0 + 60); c.stroke();
    txt(c, `sofa.casa/${p.t.dia}/${p.t.hora}`, 146, y0 + 54, { f: 'tx', t: 36, max: 700, cor: tinta });
    simbolo(c, p, 962, y0 + 78, 160);
    // 4 0 4 desenhado à medida
    txt(c, p.comp, 52, y0 + 150, { f: 'bd', t: 44, max: 810, cor: tinta });
    const ny = y0 + 196, nh = y1 - 400 - ny, w = 306, e = 100, gap = 31;
    const quatro = x => {
      c.fillStyle = tinta; c.beginPath();
      c.moveTo(x, ny); c.lineTo(x + e, ny); c.lineTo(x + e, ny + nh * .56 - e * .0); c.lineTo(x + w - e, ny + nh * .56); c.lineTo(x + w - e, ny); c.lineTo(x + w, ny);
      c.lineTo(x + w, ny + nh); c.lineTo(x + w - e, ny + nh); c.lineTo(x + w - e, ny + nh * .56 + e); c.lineTo(x, ny + nh * .56 + e); c.fill();
    };
    quatro(50); quatro(50 + 2 * (w + gap));
    const zx = 50 + w + gap, r = w / 2, i = 34;
    caixa(c, zx, ny, w, nh, r); c.fillStyle = tinta; c.fill();
    c.save(); caixa(c, zx + i, ny + i, w - 2 * i, nh - 2 * i, r - i); c.clip(); c.fillStyle = COR.folha; c.fillRect(zx, ny, w, nh);
    foto(c, p, zx + i, ny + i, w - 2 * i, nh - 2 * i, { aperto: 5 }); c.restore();
    // mensagem
    const a = y1 - 400;
    txt(c, 'Sofá não encontrado.', 46, a + 108, { f: 'xp', t: 90, max: 986, cor: tinta });
    par(c, p.frase, 50, a + 172, { f: 'tx', t: 40, max: 976, linhas: 1, cor: tinta });
    // botão principal com a informação
    caixa(c, 48, a + 212, 984, 190, 30); c.fillStyle = claro ? COR.verde : COR.branco; c.fill();
    const tb = claro ? COR.branco : COR.verde;
    const h = txt(c, p.t.hora, 996, a + 356, { f: 'xc', t: 170, a: 'right', cor: tb });
    const mx = 984 - h.w - 100;
    txt(c, p.jogo, 88, a + 282, { f: 'xc', t: 62, max: mx, cor: tb });
    txt(c, Cap(p.t.longa), 88, a + 328, { f: 'bd', t: 34, max: mx, cor: tb });
    txt(c, p.campo, 88, a + 372, { f: 'tx', t: 30, max: mx, cor: tb });
  }
});
