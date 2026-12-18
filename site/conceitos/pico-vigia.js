FSC.conceito({
  id: 'pico-vigia', nome: 'Vigia da baleia', resumo: 'O binóculo da vigia avista a equipa a chegar. Só para jogos no Pico.', soPico: true,
  casa: ['Não é baleia. É a nossa bancada.', 'Sopra forte e vem a cantar.', 'Vigia em terra. Voz no mar.'],
  fora: ['Não é baleia. É a nossa bancada.', 'Sopra forte e vem a cantar.', 'Avista-se verde e branco no canal.'],
  desenhar(c, p) {
    const { COR, txt, par, foto, simbolo, Cap } = FSC;
    const cl = p.v % 2 === 1, y0 = p.topo, y1 = p.base, fundo = cl ? COR.verde : COR.fundo;
    c.fillStyle = fundo; c.fillRect(0, 0, p.W, p.H);
    const a = txt(c, 'AVISTADOS', 0, 0, { f: 'xc', t: 300, encher: 990, medir: 1 }), ty = y0 + a.t * .7; txt(c, 'AVISTADOS', 42, ty, { f: 'xc', t: 300, encher: 990 });
    txt(c, p.frase, 50, ty + 66, { f: 'bd', t: 50, max: 980, cor: cl ? COR.branco : COR.ouro });
    const topo = ty + 100, fim = y1 - 220, r = Math.min(318, (fim - topo) / 2 - 8), cy = (topo + fim) / 2, x1 = 540 - 512 + r, x2 = 540 + 512 - r;
    const lente = e => { c.beginPath(); c.arc(x1, cy, r + e, 0, 7); c.closePath(); c.moveTo(x2 + r + e, cy); c.arc(x2, cy, r + e, 0, 7); };
    c.fillStyle = cl ? COR.fundo : '#00331f'; lente(18); c.fill();
    c.save(); lente(0); c.clip();
    const g = c.createLinearGradient(0, cy - r, 0, cy + r); g.addColorStop(0, '#d3ecdf'); g.addColorStop(1, '#8ccbb0'); c.fillStyle = g; c.fillRect(0, cy - r, p.W, 2 * r);
    if (!p.foto || p.foto.recorte) {
      const m = r * .95, X = x2 + r * .42, Y = cy + r * .42; c.fillStyle = '#6db898'; c.beginPath(); c.moveTo(X - m * 1.7, Y); c.bezierCurveTo(X - m * .8, Y - m * .25, X - m * .4, Y - m * .6, X - m * .17, Y - m * .9); c.lineTo(X - m * .06, Y - m * .9); c.lineTo(X, Y - m); c.lineTo(X + m * .07, Y - m * .9); c.lineTo(X + m * .16, Y - m * .88); c.bezierCurveTo(X + m * .4, Y - m * .5, X + m * .8, Y - m * .2, X + m * 1.5, Y); c.fill();
      c.fillStyle = COR.folha; c.fillRect(0, Y - 2, p.W, r); if (p.foto) foto(c, p, 540 - r * 1.25, cy - r * .86, r * 2.5, r * 1.9, { aperto: 1.15, solto: true }); else { cauda(x1 + r * .1, Y + 10, r / 300); simbolo(c, p, 540, cy, r * .7); }
      c.fillStyle = COR.verde; c.beginPath(); c.moveTo(0, cy + r); for (let x = 0; x <= p.W; x += 8) c.lineTo(x, cy + r * .78 + Math.sin(x / 60) * 12); c.lineTo(p.W, cy + r); c.fill();
      if (p.foto) cauda(x1 - r * .52, cy + r * .8, r / 420);
    } else foto(c, p, 28, cy - r, 1024, 2 * r);
    // escala do binóculo
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4; const L = (a, b, d, e) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); };
    L(x1 - r, cy, x1 - r * .55, cy); L(x2 + r * .55, cy, x2 + r, cy); for (let i = 1; i < 8; i++) { const k = i % 2 ? 12 : 24; L(x1 - r + i * r * .058, cy - k, x1 - r + i * r * .058, cy + k); L(x2 + r - i * r * .058, cy - k, x2 + r - i * r * .058, cy + k); }
    c.restore(); c.strokeStyle = 'rgba(0,50,32,.35)'; c.lineWidth = 22; c.save(); lente(0); c.clip(); c.restore();
    simbolo(c, p, 966, y1 - 106, 166);
    const z = y1 - 196, h = txt(c, p.t.hora, 46, z + 140, { f: 'xc', t: 186, max: 350, cor: COR.branco }), tx = 46 + h.w + 28, tw = 874 - tx;
    txt(c, p.jogo, tx, z + 52, { f: 'xc', t: 66, max: tw }); txt(c, Cap(p.t.longa), tx, z + 98, { f: 'bd', t: 36, max: tw }); txt(c, p.campo, tx, z + 140, { f: 'tx', t: 34, max: tw }); txt(c, p.comp, 50, z + 198, { f: 'bd', t: 40, max: 790 });
    function cauda(x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = COR.fundo; c.beginPath(); c.moveTo(-58, 70); c.bezierCurveTo(-34, 30, -18, 0, -16, -34); c.bezierCurveTo(-60, -44, -130, -62, -172, -128); c.bezierCurveTo(-120, -112, -40, -122, 0, -82); c.bezierCurveTo(40, -122, 120, -112, 172, -128); c.bezierCurveTo(130, -62, 60, -44, 16, -34); c.bezierCurveTo(18, 0, 34, 30, 58, 70); c.fill(); c.restore(); }
  }
});
