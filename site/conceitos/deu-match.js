FSC.conceito({
  id: 'deu-match', nome: 'Deu match', resumo: 'O clube como perfil numa app de encontros. Só para seniores.', soSeniores: true,
  casa: ['O primeiro encontro é na bancada.', 'Procura: voz forte e lugar na bancada.', 'Sem conversa fiada. Vemo-nos na bancada.'],
  fora: ['O primeiro encontro é fora de casa.', 'Faz quilómetros por ti. Faz tu por nós.', 'Relação à distância? Só até {dia}.'],
  desenhar(c, p) {
    const { COR, txt, par, caixa, rodar, sombra, semSombra, foto, simbolo, Cap } = FSC;
    const claro = p.v % 2 === 1, fundo = claro ? COR.branco : COR.verde, tinta = claro ? COR.verde : COR.branco;
    c.fillStyle = fundo; c.fillRect(0, 0, p.W, p.H);
    const y0 = p.topo, y1 = p.base, infoY = y1 - 196;
    const deu = txt(c, 'DEU', 50, 0, { f: 'xc', t: 330, encher: 388, medir: 1 });
    txt(c, 'DEU', 50, y0 + deu.t * .70, { f: 'xc', t: deu.t, cor: tinta });
    // carta de trás e carta do perfil
    const cw = 548, fundoCarta = infoY - 150, ch = fundoCarta - y0, cx = 738, cy = y0 + ch / 2;
    rodar(c, cx, cy, 8, () => { sombra(c, 40, 18, .25); caixa(c, -cw / 2, -ch / 2, cw, ch, 44); c.fillStyle = claro ? COR.claro : COR.fundo; c.fill(); semSombra(c); });
    rodar(c, cx, cy, -3, () => {
      sombra(c, 60, 26, .38); caixa(c, -cw / 2, -ch / 2, cw, ch, 44); c.fillStyle = COR.folha; c.fill(); semSombra(c);
      c.save(); caixa(c, -cw / 2, -ch / 2, cw, ch, 44); c.clip();
      foto(c, p, -cw / 2, -ch / 2, cw, ch, { aperto: 2.6 });
      const g = c.createLinearGradient(0, ch / 2 - 420, 0, ch / 2 - 120); g.addColorStop(0, 'rgba(0,74,50,0)'); g.addColorStop(1, 'rgba(0,74,50,.92)');
      c.fillStyle = g; c.fillRect(-cw / 2, ch / 2 - 420, cw, 420); c.restore();
      const n = txt(c, 'Fayal, ', -cw / 2 + 44, ch / 2 - 206, { f: 'bd', t: 62 });
      txt(c, p.t.anosClube, -cw / 2 + 44 + n.w, ch / 2 - 206, { f: 'tx', t: 62 });
      c.save(); c.translate(cw / 2 - 34, -ch / 2 + 66); c.rotate(.2); sombra(c, 24, 8, .3); c.fillStyle = COR.branco; c.beginPath(); c.arc(0, 0, 74, 0, 7); c.fill(); semSombra(c);
      c.fillStyle = COR.rubro; c.beginPath(); c.moveTo(0, 40); c.bezierCurveTo(-62, -2, -40, -48, 0, -18); c.bezierCurveTo(40, -48, 62, -2, 0, 40); c.fill(); c.restore();
    });
    const baixo = p.H < 1200, li = baixo ? 1 : 2; // faixa alta de patrocinadores: menos linhas
    const ye = par(c, p.equipa, 54, y0 + deu.t * .70 + 66, { f: 'bd', t: 42, max: 345, linhas: li, cor: tinta, e: 1.12 });
    if (p.prova) par(c, p.prova, 54, ye + 6, { f: 'tx', t: 38, max: 345, linhas: baixo && p.prova.length < 22 ? 1 : 2, cor: tinta, e: 1.15 });
    par(c, p.frase, 54, infoY - (baixo ? 344 : 372), { f: 'bd', t: baixo ? 44 : 50, max: 350, linhas: baixo ? 3 : 5, base: 'baixo', cor: tinta, e: 1.12 });
    sombra(c, 34, 6, claro ? 0 : .35);
    if (claro) { c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = COR.branco; const m = txt(c, 'MATCH', 0, 0, { f: 'xc', t: 400, encher: 976, medir: 1 }); c.textAlign = 'left'; c.strokeText('MATCH', 50, infoY - 34); }
    txt(c, 'MATCH', 50, infoY - 34, { f: 'xc', t: 400, encher: 976, cor: tinta }); semSombra(c);
    // ficha do encontro
    txt(c, `${Cap(p.t.media)}, ${p.t.hora}`, 52, infoY + 84, { f: 'xc', t: 118, max: 820, cor: claro ? COR.fundo : COR.ouro });
    txt(c, p.jogo, 54, infoY + 144, { f: 'bd', t: 42, max: 820, cor: tinta });
    txt(c, p.campo, 54, infoY + 190, { f: 'tx', t: 34, max: 820, cor: tinta });
    simbolo(c, p, 958, infoY + 102, 172);
  }
});
