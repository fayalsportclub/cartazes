FSC.conceito({
  id: 'pico-barco', nome: 'Todos a bordo', resumo: 'A travessia do canal num barco de papel. Só para jogos no Pico.', soPico: true,
  casa: ['Lotação: todos. Voz obrigatória.', 'Enjoa-se menos a cantar.', 'Ida com voz. Volta sem ela.'],
  fora: ['Lotação: todos. Voz obrigatória.', 'Enjoa-se menos a cantar.', 'Ida com voz. Volta sem ela.'],
  desenhar(c, p) {
    const { COR, txt, par, rodar, sombra, semSombra, foto, simbolo, Cap } = FSC;
    const esc = p.v % 2 === 1, y0 = p.topo, y1 = p.base, ceu = esc ? COR.fundo : '#d3ecdf', tit = esc ? COR.branco : COR.verde, mar = y1 - 400;
    c.fillStyle = ceu; c.fillRect(0, 0, p.W, p.H);
    txt(c, 'TODOS A BORDO', 42, y0 + 122, { f: 'xc', t: 300, encher: 992, cor: tit });
    txt(c, p.frase, 50, y0 + 196, { f: 'bd', t: 48, max: 780, cor: esc ? COR.branco : COR.fundo });
    simbolo(c, p, 950, y0 + 246, 180);
    // a montanha ao fundo
    c.fillStyle = esc ? COR.verde : '#a3d3bd'; montanha(1010, mar + 30, p.story ? 560 : 430);
    onda(mar - 70, 30, 0, esc ? COR.folha : '#5fb593');
    // barco de papel
    const s = p.story ? 1.12 : p.H < 1200 ? .76 : p.H < 1350 ? .84 : 1, bx = 500, by = mar - 4;
    rodar(c, bx, by, -4, () => {
      c.scale(s, s);
      if (p.foto?.recorte) foto(c, p, -250, -620, 500, 520, { aperto: 1.2, solto: true });
      else { c.fillStyle = esc ? COR.branco : COR.fundo; c.fillRect(0, -560, 16, 480); rodar(c, 30, -372, 2, () => { sombra(c, 30, 12, .3); c.fillStyle = COR.branco; c.fillRect(-222, -190, 470, 390); semSombra(c); foto(c, p, -206, -174, 438, 358, {}); }); }
      sombra(c, 34, 16, .3); c.fillStyle = COR.branco; c.beginPath(); c.moveTo(-430, -170); c.lineTo(430, -170); c.lineTo(270, 70); c.lineTo(-270, 70); c.fill(); semSombra(c);
      c.fillStyle = '#e3efe9'; c.beginPath(); c.moveTo(-430, -170); c.lineTo(0, -60); c.lineTo(-270, 70); c.fill(); c.fillStyle = '#cfe2d9'; c.beginPath(); c.moveTo(430, -170); c.lineTo(0, -60); c.lineTo(270, 70); c.fill();
      c.fillStyle = COR.branco; c.beginPath(); c.moveTo(-430, -170); c.lineTo(430, -170); c.lineTo(0, -56); c.fill(); c.strokeStyle = '#b3cfc2'; c.lineWidth = 4; c.beginPath(); c.moveTo(-430, -170); c.lineTo(0, -56); c.lineTo(430, -170); c.stroke();
      txt(c, 'FAIAL', -196, -18, { f: 'xc', t: 58, cor: COR.verde, a: 'center' }); txt(c, 'PICO', 196, -18, { f: 'xc', t: 58, cor: COR.verde, a: 'center' });
    });
    // mar e bilhete
    onda(mar + 26, 34, 1.7, esc ? '#006b45' : COR.folha); onda(mar + 92, 30, 3.1, esc ? '#00331f' : COR.verde);
    const h = txt(c, p.t.hora, 1034, y1 - 56, { f: 'xc', t: 200, a: 'right', cor: COR.ouro }), mx = 984 - h.w - 34, z = y1 - 178;
    txt(c, p.jogo, 48, z + 22, { f: 'xc', t: 84, max: mx }); txt(c, Cap(p.t.longa), 50, z + 76, { f: 'bd', t: 42, max: mx }); txt(c, p.campo, 50, z + 124, { f: 'tx', t: 38, max: mx });
    txt(c, p.comp, 50, z + 176, { f: 'bd', t: 40, max: 980 });
    function onda(y, al, f, cor) { c.fillStyle = cor; c.beginPath(); c.moveTo(0, p.H); for (let x = 0; x <= p.W; x += 8) c.lineTo(x, y + Math.sin(x / 88 + f) * al * .5 - Math.abs(Math.sin(x / 176 + f)) * al * .5); c.lineTo(p.W, p.H); c.fill(); }
    function montanha(x, y, h) { c.beginPath(); c.moveTo(x - h * 1.75, y); c.bezierCurveTo(x - h * .9, y - h * .22, x - h * .42, y - h * .55, x - h * .17, y - h * .9); c.lineTo(x - h * .07, y - h * .9); c.lineTo(x - h * .01, y - h); c.lineTo(x + h * .06, y - h * .9); c.lineTo(x + h * .15, y - h * .88); c.bezierCurveTo(x + h * .4, y - h * .5, x + h * .9, y - h * .2, x + h * 1.7, y); c.fill(); }
  }
});
