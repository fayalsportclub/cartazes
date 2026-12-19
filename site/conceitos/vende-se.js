FSC.conceito({
  id: 'vende-se', nome: 'Vende-se sofá', resumo: 'O anúncio de parede com tiras para arrancar. O motivo da venda é o jogo.',
  casa: ['Como novo. Em dia de jogo, ninguém lhe toca.', 'Só se mostra depois do jogo.', 'Troca-se por lugar na bancada.'],
  fora: ['Como novo. Em dia de jogo, ninguém lhe toca.', 'Só se mostra no regresso.', 'Troca-se por lugar no carro.'],
  desenhar(c, p) {
    const { COR, txt, par, rodar, sombra, semSombra, foto, simbolo, Cap } = FSC;
    const inv = p.v % 2 === 1, fundo = inv ? COR.claro : COR.verde, tinta = COR.fundo, forte = COR.verde;
    c.fillStyle = fundo; c.fillRect(0, 0, p.W, p.H);
    const pw = 964, ph = p.story ? 1440 : 1230, tira = 190, n = 8;
    rodar(c, 540, p.H / 2 + (p.story ? -10 : 8), -1.6, () => {
      if (p.aperto) { c.translate(0, -96); c.scale(.88, .88); } else if (!p.story && p.H < 1350) c.scale(p.H / 1350, p.H / 1350); c.translate(-pw / 2, -ph / 2);
      sombra(c, 46, 18, .35); c.fillStyle = COR.branco; c.fillRect(0, 0, pw, ph - tira); semSombra(c);
      // tiras, duas já arrancadas
      const tw = pw / n;
      for (let i = 0; i < n; i++) {
        const x = i * tw;
        if (i === 2 || i === 5) { c.fillStyle = COR.branco; c.beginPath(); c.moveTo(x, ph - tira - 2); c.lineTo(x + tw, ph - tira - 2); c.lineTo(x + tw, ph - tira + 12); c.lineTo(x + tw * .7, ph - tira + 26); c.lineTo(x + tw * .45, ph - tira + 10); c.lineTo(x + tw * .2, ph - tira + 22); c.lineTo(x, ph - tira + 8); c.fill(); continue; }
        c.save(); c.translate(x + tw / 2, ph - tira); c.rotate([.015, -.03, 0, .045, -.02, 0, .03, -.05][i]);
        sombra(c, 14, 8, .28); c.fillStyle = COR.branco; c.fillRect(-tw / 2 + 2, -3, tw - 4, tira); semSombra(c);
        c.rotate(-Math.PI / 2); txt(c, p.t.hora, -tira + 16, -4, { f: 'xc', t: 62, cor: forte }); txt(c, p.t.media, -tira + 16, 34, { f: 'bd', t: 27, max: tira - 30, cor: tinta }); c.restore();
        if (i) { c.strokeStyle = '#b9d3c7'; c.lineWidth = 3; c.setLineDash([9, 8]); c.beginPath(); c.moveTo(x, ph - tira - 44); c.lineTo(x, ph - tira); c.stroke(); c.setLineDash([]); }
      }
      // fita-cola
      c.fillStyle = 'rgba(253,185,19,.92)'; rodar(c, pw / 2, 4, 2, () => c.fillRect(-105, -30, 210, 60));
      const m = 48, w = pw - 2 * m;
      const a = txt(c, 'VENDE-SE', m, 0, { f: 'xc', t: 300, encher: w, medir: 1 }); let y = 62 + a.t * .7;
      txt(c, 'VENDE-SE', m - 4, y, { f: 'xc', t: 300, encher: w, cor: forte });
      y += 36; const fim = ph - tira - 336, fh = fim - y, fw = 430;
      c.fillStyle = COR.claro; c.fillRect(m, y, fw, fh); foto(c, p, m, y, fw, fh, { aperto: 2 });
      c.fillStyle = tinta; c.fillRect(m, fim - 54, 282, 54); txt(c, 'Motivo da venda', m + 16, fim - 17, { f: 'bd', t: 31 });
      const tx = m + fw + 40, tl = w - fw - 40;
      const s = txt(c, 'SOFÁ', tx, 0, { f: 'xc', t: 200, encher: tl, medir: 1 }); txt(c, 'SOFÁ', tx - 3, y + s.t * .7 + 18, { f: 'xc', t: 200, encher: tl, cor: tinta });
      // o sofá
      const k = tl / (p.story ? 400 : 590), sy = fim - 150 * k - 6; c.save(); c.translate(tx + (tl - 400 * k) / 2, sy); c.scale(k, k); c.fillStyle = forte;
      FSC.caixa(c, 42, -60, 316, 130, 30); c.fill(); c.fillStyle = tinta; FSC.caixa(c, 0, 0, 78, 118, 30); c.fill(); FSC.caixa(c, 322, 0, 78, 118, 30); c.fill(); c.fillStyle = COR.folha; FSC.caixa(c, 62, 44, 136, 58, 16); c.fill(); FSC.caixa(c, 202, 44, 136, 58, 16); c.fill();
      c.fillStyle = tinta; c.fillRect(60, 98, 280, 22); c.fillRect(30, 118, 18, 28); c.fillRect(352, 118, 18, 28); c.restore();
      const l0 = y + s.t * .7 + 72, vao = sy - 60 * k - 24 - l0; par(c, p.frase, tx, l0, { f: 'bd', t: 38, max: tl, linhas: Math.min(4, Math.max(2, Math.floor(vao / 42))), cor: tinta, e: 1.12 });
      // o jogo
      y = fim + 40; txt(c, p.comp, m, y + 24, { f: 'bd', t: 38, max: w - 170, cor: forte });
      txt(c, p.jogo, m - 2, y + 112, { f: 'xc', t: 94, max: w - 170, cor: tinta });
      txt(c, `${Cap(p.t.longa)}, ${p.t.hora}`, m, y + 170, { f: 'bd', t: 44, max: w - 170, cor: tinta });
      txt(c, p.campo, m, y + 218, { f: 'tx', t: 38, max: w - 170, cor: tinta });
      simbolo(c, p, pw - m - 62, y + 112, 170);
    });
  }
});
