FSC.conceito({
  id: 'chamada', nome: 'Chamada perdida', resumo: 'O campo está a ligar-te e tu não atendes.',
  casa: ['Atende. É importante.', 'Já ligou doze vezes. Vai lá.', 'Não deixes ir para o voicemail.'],
  fora: ['Chamada de fora. Atende.', 'Já ligou doze vezes. Vai lá.', 'Número conhecido. Atende.'],
  desenhar(c, p) {
    const { COR, txt, par, caixa, sombra, semSombra, foto, simbolo, Cap } = FSC;
    const y0 = p.topo, y1 = p.base, notif = p.v % 2 === 1;
    const g0 = c.createLinearGradient(0, 0, 0, p.H); g0.addColorStop(0, COR.verde); g0.addColorStop(1, COR.folha); c.fillStyle = g0; c.fillRect(0, 0, p.W, p.H);
    const fy = y0 + (notif ? 230 : 330), fh = (p.foto && p.foto.recorte ? p.H * .76 : p.H) - fy;
    foto(c, p, 0, fy, p.W, fh, { aperto: 2 });
    const g = c.createLinearGradient(0, fy, 0, fy + 260); g.addColorStop(0, 'rgba(0,74,50,1)'); g.addColorStop(.35, 'rgba(0,74,50,.72)'); g.addColorStop(1, 'rgba(0,74,50,0)');
    c.fillStyle = COR.fundo; c.fillRect(0, 0, p.W, fy + 1); c.fillStyle = g; c.fillRect(0, fy, p.W, 260);
    const b0 = y1 - 640, b = c.createLinearGradient(0, b0, 0, y1 - 290); b.addColorStop(0, 'rgba(0,74,50,0)'); b.addColorStop(.75, 'rgba(0,74,50,.88)'); b.addColorStop(1, 'rgba(0,74,50,1)');
    c.fillStyle = b; c.fillRect(0, b0, p.W, p.H - b0);
    const nome = p.campoCurto.toUpperCase();
    const fone = (x, y, s, giro, cor) => { c.save(); c.translate(x, y); c.rotate(giro); c.scale(s, s); c.fillStyle = cor; c.beginPath(); c.moveTo(-46, 18); c.bezierCurveTo(-50, -34, 50, -34, 46, 18); c.bezierCurveTo(46, 26, 40, 28, 34, 27); c.lineTo(20, 24); c.bezierCurveTo(13, 22, 13, 18, 14, 4); c.bezierCurveTo(6, 0, -6, 0, -14, 4); c.bezierCurveTo(-13, 18, -13, 22, -20, 24); c.lineTo(-34, 27); c.bezierCurveTo(-40, 28, -46, 26, -46, 18); c.fill(); c.restore(); };
    if (!notif) {
      simbolo(c, p, 540, y0 + 74, 164);
      txt(c, '12 chamadas perdidas', 540, y0 + 212, { f: 'bd', t: 44, a: 'center' });
      const n = txt(c, nome, 540, 0, { f: 'xc', t: 290, max: 970, medir: 1 });
      txt(c, nome, 540, y0 + 240 + n.t * .72, { f: 'xc', t: n.t, a: 'center' });
      // botões
      const r = 92, by = y1 - 352;
      const bot = (x, cor, ic, giro, l) => { sombra(c, 40, 12, .4); c.fillStyle = cor; c.beginPath(); c.arc(x, by, r, 0, 7); c.fill(); semSombra(c); fone(x, by, 1.15, giro, ic); txt(c, l, x, by + r + 46, { f: 'bd', t: 36, a: 'center' }); };
      bot(190, COR.rubro, COR.branco, 0, 'Sofá'); bot(890, COR.branco, COR.verde, -2.36, 'Já vou');
      txt(c, p.t.hora, 540, by + 70, { f: 'xc', t: 220, a: 'center', max: 430 });
      txt(c, Cap(p.t.longa), 540, by + r + 46, { f: 'bd', t: 36, a: 'center', max: 400 });
      txt(c, p.jogo, 540, y1 - 126, { f: 'xc', t: 78, a: 'center', max: 970 });
      txt(c, p.comp, 540, y1 - 62, { f: 'bd', t: 44, a: 'center', max: 960 });
      par(c, p.frase, 540, y1 - 2, { f: 'tx', t: 40, a: 'center', max: 960, linhas: 1 });
    } else {
      txt(c, p.comp, 540, y0 + 10, { f: 'bd', t: 44, a: 'center', max: 900 });
      txt(c, Cap(p.t.longa), 540, y0 + 66, { f: 'tx', t: 42, a: 'center', max: 900 });
      txt(c, p.t.hora, 540, y0 + 322, { f: 'xc', t: 330, a: 'center', max: 900 });
      const av = [[`${p.campoCurto}`, 'Chamada perdida (12)', 'agora'], [p.jogo, p.campo, p.t.hora], ['Fayal Sport Club', p.frase, 'agora']];
      const h = 166, e = 18; let y = y1 - (h + e) * 3 + e;
      av.forEach((a, i) => {
        sombra(c, 30, 10, .25); caixa(c, 50, y, 980, h, 40); c.fillStyle = i === 0 ? COR.branco : 'rgba(255,255,255,.94)'; c.fill(); semSombra(c);
        caixa(c, 78, y + 28, 110, 110, 28); c.fillStyle = i === 1 ? COR.branco : COR.verde; if (i !== 1 && i !== 2) c.fill();
        if (i === 0) fone(133, y + 83, .82, -2.36, COR.branco); else if (i === 1) { c.fillStyle = COR.claro; c.fill(); txt(c, p.t.num, 133, y + 108, { f: 'xc', t: 76, a: 'center', cor: COR.verde }); } else simbolo(c, p, 133, y + 83, 128);
        const q = txt(c, a[2], 996, y + 66, { f: 'tx', t: 30, a: 'right', cor: '#4d6a5e' });
        txt(c, a[0], 216, y + 72, { f: 'bd', t: 46, max: 760 - q.w, cor: COR.fundo });
        txt(c, a[1], 216, y + 124, { f: 'tx', t: 38, max: 780, cor: COR.fundo }); y += h + e;
      });
    }
  }
});
