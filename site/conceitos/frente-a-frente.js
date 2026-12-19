/* Frente a frente: só os dois emblemas. Serve quando não há foto. O emblema do adversário junta-se em emblemas.js. */
FSC.conceito({
  id: 'frente-a-frente', nome: 'Frente a frente', resumo: 'Os dois emblemas lado a lado. Não precisa de foto.', permanente: true, semFoto: true,
  casa: ['Vemo-nos na bancada.', 'Crer e querer.', 'Há jogo em casa.'], fora: ['Vamos juntos.', 'Crer e querer.', 'O Fayal faz-se à estrada.'],
  desenhar(c, p) {
    const { COR, txt, simbolo, desenharEmblema, sombra, semSombra, Cap } = FSC, claro = p.v % 2 === 1, fim = p.story ? 1920 : p.H, y0 = p.topo, y1 = p.base, tinta = claro ? COR.fundo : COR.branco, M = s => s.toLocaleUpperCase('pt');
    const g = c.createLinearGradient(0, 0, 0, fim); g.addColorStop(0, '#00523a'); g.addColorStop(.5, COR.verde); g.addColorStop(1, '#00382a'); c.fillStyle = g; c.fillRect(0, 0, p.W, fim);
    // riscas em diagonal nos cantos, que se vão perdendo para o centro
    c.save(); for (const [s, ox, oy] of [[1, 0, 0], [-1, p.W, fim]]) for (let i = 0; i < (claro ? 5 : 12); i++) { const a = 60 + i * 62; c.globalAlpha = (1 - i / (claro ? 6 : 12)) * (claro ? .95 : .34); c.fillStyle = COR.branco; c.beginPath(); c.moveTo(ox + s * a, oy); c.lineTo(ox + s * (a + 34 - i * 2.2), oy); c.lineTo(ox, oy + s * (a + 34 - i * 2.2) * 1.25); c.lineTo(ox, oy + s * a * 1.25); c.fill(); } c.restore();
    const h = Math.min(430, (y1 - y0) * .37), cy = y0 + (y1 - y0) * .37, nos = p.d.casa ? 290 : 790, eles = 1080 - nos;
    txt(c, p.comp, 540, y0 + 60, { f: 'bd', t: 40, a: 'center', max: claro ? 560 : 640 });
    sombra(c, 40 * p.escala, 14 * p.escala, .45); simbolo(c, p, nos, cy, h); if (p.emblema) desenharEmblema(c, p, eles, cy, 390, h * .96); semSombra(c); if (!p.emblema) desenharEmblema(c, p, eles, cy, 390, h * .94);
    txt(c, '×', 540, cy + 34, { f: 'xc', t: 110, a: 'center', cor: COR.ouro });
    const E = p.equipas.map(M), t = Math.min(...E.map(s => txt(c, s, 0, 0, { f: 'xc', t: 112, max: 900, medir: 1 }).t)), k = Math.max(t, 64), base = y1 - 190;
    txt(c, E[0], 540, base - k * .7 - 26, { f: 'xc', t: k, max: 900, a: 'center' }); txt(c, E[1], 540, base, { f: 'xc', t: k, max: 900, a: 'center' });
    c.fillStyle = COR.ouro; c.fillRect(480, y1 - 152, 120, 6);
    txt(c, `${Cap(p.t.longa)}  |  ${p.t.hora}`, 540, y1 - 88, { f: 'bd', t: 46, a: 'center', max: claro ? 660 : 860 }); txt(c, p.campo, 540, y1 - 38, { f: 'tx', t: 36, a: 'center', max: claro ? 640 : 800 }); txt(c, p.frase, 540, y1 + 10, { f: 'tx', t: 32, a: 'center', max: claro ? 560 : 760, cor: COR.claro });
  }
});
