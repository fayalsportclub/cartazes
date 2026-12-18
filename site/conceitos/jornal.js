FSC.conceito({
  id: 'jornal', nome: 'Última hora', resumo: 'A primeira página do dia do jogo, com a manchete que interessa.',
  casa: ['Testemunhas garantem que vão estar na bancada.', 'Especialistas recomendam levar cachecol.', 'Autoridades pedem: não fiques em casa.'],
  fora: ['Testemunhas garantem que também vão.', 'Há quem já tenha o depósito cheio.', 'Especialistas recomendam levar cachecol.'],
  desenhar(c, p) {
    const { COR, txt, par, foto, simbolo, Cap } = FSC;
    const inv = p.v % 2 === 1, papel = inv ? COR.fundo : '#f4faf7', tinta = inv ? COR.branco : COR.fundo, forte = inv ? COR.branco : COR.verde;
    c.fillStyle = papel; c.fillRect(0, 0, p.W, p.H);
    const y0 = p.topo - 16, y1 = p.base + 16, m = 54, w = p.W - 2 * m, fio = (y, e = 4) => { c.fillStyle = tinta; c.fillRect(m, y, w, e); };
    // cabeçalho
    simbolo(c, p, m + 62, y0 + 72, 148);
    txt(c, 'A Bancada', m + 148, y0 + 100, { f: 'xp', t: 150, encher: w - 148, cor: forte });
    fio(y0 + 152, 9); txt(c, Cap(p.t.longa), m, y0 + 200, { f: 'bd', t: 32, max: w * .44, cor: tinta }); txt(c, p.comp, m + w, y0 + 200, { f: 'bd', t: 34, a: 'right', max: w * .53, cor: tinta }); fio(y0 + 222);
    // manchete
    const l = p.d.casa ? ['FAYAL JOGA', 'EM CASA'] : ['FAYAL JOGA', 'FORA']; let y = y0 + 250;
    const a = txt(c, l[0], m, 0, { f: 'xc', t: 200, encher: w, medir: 1 }); y += a.t * .7; txt(c, l[0], m - 4, y, { f: 'xc', t: 200, encher: w, cor: tinta });
    const t2 = a.t; y += t2 * .7 + 26; const b = txt(c, l[1], m - 4, y, { f: 'xc', t: t2, cor: forte });
    par(c, p.frase, m + b.w + 34, y - t2 * .7 + 40, { f: 'bd', t: 46, max: w - b.w - 34, linhas: 4, cor: tinta, e: 1.1 });
    y += 34;
    // foto e coluna
    const fim = y1 - 226, fw = 640, fh = fim - y; c.fillStyle = inv ? COR.verde : COR.claro; c.fillRect(m, y, fw, fh); foto(c, p, m, y, fw, fh, { aperto: 1.5 });
    const cx = m + fw + 30, cw = w - fw - 30; c.fillStyle = forte; c.fillRect(cx, y, cw, 62); txt(c, 'Última hora', cx + cw / 2, y + 43, { f: 'bd', t: 38, a: 'center', max: cw - 24, cor: papel });
    let yy = y + 106; const cor = [p.d.casa ? 'O sofá foi visto sozinho e sem explicações.' : 'O sofá ficou em terra e não presta declarações.', 'A voz está em estágio desde segunda-feira.', 'Previsão: ninguém sentado depois do golo.', 'Cachecóis esgotam nas gavetas da ilha.'];
    for (const s of cor) { const n = FSC.quebrar(c, s, 'tx', 32, cw).length; if (yy + (n - 1) * 38 > fim - 4) break; yy = par(c, s, cx, yy, { f: 'tx', t: 32, max: cw, linhas: 6, cor: tinta, e: 1.18 }); c.fillStyle = tinta; if (yy < fim - 60) c.fillRect(cx, yy - 16, cw, 3); yy += 32; }
    // caixa do jogo
    const by = fim + 26; c.fillStyle = inv ? COR.branco : COR.verde; c.fillRect(m, by, w, y1 - by); const tb = inv ? COR.verde : COR.branco;
    const h = txt(c, p.t.hora, m + w - 34, by + 154, { f: 'xc', t: 176, a: 'right', cor: tb }), mx = w - h.w - 100;
    txt(c, p.jogo, m + 34, by + 88, { f: 'xc', t: 80, max: mx, cor: tb }); txt(c, p.campo, m + 34, by + 148, { f: 'bd', t: 42, max: mx, cor: tb });
  }
});
