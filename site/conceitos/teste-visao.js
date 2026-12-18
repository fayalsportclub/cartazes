FSC.conceito({
  id: 'teste-visao', nome: 'Teste de visão', resumo: 'O quadro das letras. Se custa a ler, estás longe do campo.',
  casa: ['Se custa a ler, estás longe do campo.', 'Vê-se melhor da bancada.', 'Receita: 90 minutos, ao ar livre.'],
  fora: ['Se custa a ler, estás longe do campo.', 'Ao perto vê-se melhor. Vem connosco.', 'Receita: 90 minutos em {campo}.'],
  desenhar(c, p) {
    const { COR, txt, par, foto, simbolo, Cap } = FSC;
    const inv = p.v % 2 === 1, fundo = inv ? COR.claro : COR.branco, tinta = COR.fundo, y0 = p.topo, y1 = p.base, by = y1 - 270;
    c.fillStyle = fundo; c.fillRect(0, 0, p.W, p.H);
    // coluna da foto
    const fx = 620; c.fillStyle = inv ? COR.folha : COR.verde; c.fillRect(fx, 0, p.W - fx, by); foto(c, p, fx, p.story ? 150 : 0, p.W - fx, by - (p.story ? 150 : 0), { aperto: 2.9 });
    // quadro
    const L = [['F', 250], ['AYA', 158], ['LSPO', 118], ['RTCLUB', 78], ['CRERE', 56], ['QUERER', 38]], alt = L.reduce((s, l) => s + l[1] * .72, 0), vao = (by - 70 - y0 - alt) / (L.length); let y = y0 - 6;
    L.forEach(([s, t], i) => {
      y += t * .72; c.font = FSC.fonte('xp', t); const ls = [...s], ws = ls.map(q => c.measureText(q).width), soma = ws.reduce((a, b) => a + b, 0), esp = ls.length > 1 ? Math.min(t * .5, (470 - soma) / (ls.length - 1)) : 0; let k = 1; if (ls.length > 1 && esp < 8) k = 470 / (soma + 12 * (ls.length - 1));
      const e = ls.length > 1 && esp < 8 ? 12 * k : esp, tot = soma * k + e * (ls.length - 1); let x = 296 - tot / 2; ls.forEach((q, n) => { txt(c, q, x, y, { f: 'xp', t: t * k, cor: i === 3 ? COR.verde : tinta }); x += ws[n] * k + e; });
      txt(c, i + 1, 572, y, { f: 'bd', t: 28, cor: COR.verde, a: 'center' });
      if (i === 2 || i === 4) { c.fillStyle = i === 2 ? COR.folha : COR.rubro; c.fillRect(56, y + vao / 2 - 5, 480, 10); }
      y += vao;
    });
    par(c, p.frase, 296, by - 34, { f: 'bd', t: 30, a: 'center', max: 500, linhas: 1, cor: tinta });
    // o jogo
    c.fillStyle = COR.fundo; c.fillRect(0, by, p.W, p.H - by); simbolo(c, p, 950, by + 146, 200);
    txt(c, p.jogo, 50, by + 106, { f: 'xc', t: 100, max: 790 }); txt(c, `${Cap(p.t.media)}, ${p.t.hora}`, 50, by + 196, { f: 'xc', t: 84, max: 790, cor: COR.ouro });
    txt(c, p.comp, 52, by + 244, { f: 'bd', t: 38, max: 790 }); txt(c, p.campo, 52, by + 288, { f: 'tx', t: 36, max: 790 });
  }
});
