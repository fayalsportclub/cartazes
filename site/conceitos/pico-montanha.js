FSC.conceito({
  id: 'pico-montanha', nome: 'Subida à montanha', resumo: 'Do mar aos 2351 metros, com paragem na bancada. Só para jogos no Pico.', soPico: true,
  casa: ['Subida exigente. Não se vai sozinho.', 'Leva água, cachecol e pulmões.', 'O ar é rarefeito. A voz não.'],
  fora: ['Subida exigente. Não se vai sozinho.', 'Leva água, cachecol e pulmões.', 'O ar é rarefeito. A voz não.'],
  desenhar(c, p) {
    const { COR, txt, caixa, sombra, semSombra, foto, simbolo, Cap } = FSC;
    const cl = p.v % 2 === 1, y0 = p.topo, y1 = p.base, rec = p.foto?.recorte, ceu = cl ? '#d3ecdf' : COR.verde, mont = cl ? COR.verde : COR.fundo, tit = cl ? COR.verde : COR.branco;
    c.fillStyle = ceu; c.fillRect(0, 0, p.W, p.H);
    const a = txt(c, '2351 M', 0, 0, { f: 'xc', t: 400, encher: 992, medir: 1 }), by = y0 + a.t * .7;
    const base = y1 - 262, cume = by + (rec ? (p.story ? 420 : 330) : 70), h = base - cume;
    const contorno = () => { const X = 560, e = p.W * 1.02 / 1.9; c.beginPath(); c.moveTo(X - e * 1.25, base + 2); c.bezierCurveTo(X - e * .72, base - h * .25, X - e * .45, base - h * .55, X - e * .23, base - h * .86); c.lineTo(X - e * .1, base - h * .86); c.lineTo(X, base - h); c.lineTo(X + e * .1, base - h * .85); c.lineTo(X + e * .21, base - h * .83); c.bezierCurveTo(X + e * .45, base - h * .5, X + e * .7, base - h * .22, X + e * 1.2, base + 2); c.closePath(); };
    txt(c, '2351 M', 42, by, { f: 'xc', t: 400, encher: 992, cor: tit });
    if (rec) { foto(c, p, 130, by - 70, 860, cume + h * .55 - by + 70, { aperto: 1.2, solto: true }); contorno(); c.fillStyle = mont; c.fill(); }
    else { contorno(); c.fillStyle = mont; c.fill(); c.save(); contorno(); c.clip(); if (p.foto) foto(c, p, 0, cume, p.W, h); c.restore();
      c.save(); contorno(); c.clip(); const g = c.createLinearGradient(0, base - h * .42, 0, base); g.addColorStop(0, 'rgba(0,74,50,0)'); g.addColorStop(1, 'rgba(0,74,50,.95)'); c.fillStyle = g; c.fillRect(0, base - h * .42, p.W, h * .42 + 4); c.restore(); }
    c.fillStyle = cl ? COR.verde : COR.fundo; c.fillRect(0, base, p.W, p.H - base);
    // o trilho, com paragens
    const P = [[110, base - 34, 'Faial', 1], [400, base - h * (rec ? .3 : .2), 'Canal', 1], [700, base - h * (rec ? .46 : .3), p.campoCurto, -1]];
    c.strokeStyle = COR.ouro; c.lineWidth = 10; c.lineCap = 'round'; c.setLineDash([4, 24]); c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.bezierCurveTo(250, base - 10, 290, P[1][1] + 30, P[1][0], P[1][1]); c.bezierCurveTo(520, P[1][1] - 40, 560, P[2][1] + 60, P[2][0], P[2][1]); c.stroke(); c.setLineDash([]);
    P.forEach(([x, y, n], i) => {
      const f = i === 2; c.font = FSC.fonte('bd', f ? 44 : 36); const w = Math.min(c.measureText(n).width, 260) + 44, hh = f ? 70 : 58, ex = f ? x - 20 : x - 40; sombra(c, 18, 6, .3); caixa(c, ex, y - hh - 26, w, hh, 14); c.fillStyle = f ? COR.ouro : COR.branco; c.fill(); semSombra(c);
      txt(c, n, ex + 22, y - 26 - hh / 2 + (f ? 15 : 12), { f: 'bd', t: f ? 44 : 36, max: w - 44, cor: COR.fundo }); c.fillStyle = COR.branco; c.beginPath(); c.arc(x, y, 17, 0, 7); c.fill(); c.fillStyle = f ? COR.rubro : COR.verde; c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill();
    });
    // o jogo
    const z = base + 8, t = txt(c, p.t.hora, 1034, z + 148, { f: 'xc', t: 190, a: 'right', cor: COR.ouro }), mx = 984 - t.w - 34;
    txt(c, p.jogo, 48, z + 72, { f: 'xc', t: 82, max: mx }); txt(c, `${Cap(p.t.longa)}`, 50, z + 124, { f: 'bd', t: 40, max: mx }); txt(c, p.campo, 50, z + 168, { f: 'tx', t: 36, max: mx });
    txt(c, p.comp, 50, z + 216, { f: 'bd', t: 38, max: 980 }); txt(c, p.frase, 50, z + 262, { f: 'tx', t: 36, max: 980 });
    simbolo(c, p, 944, by + 112, 170);
  }
});
