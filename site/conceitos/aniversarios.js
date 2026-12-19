/* Layouts de aniversário. Um fica escolhido para a época e só muda de ano para ano. Só «O dia» mostra a idade, quando vem preenchida (decisão do Sandro, 19/12/2026). */
{
  const MSG = ['Um abraço da família verde e branca!', 'Hoje a bancada canta para ti.', 'Que o teu dia seja jogado em casa.'];
  const partir = s => { const w = s.trim().split(/\s+/); return w.length < 2 ? [s] : [w.slice(0, -1).join(' '), w[w.length - 1]]; };

  FSC.aniversario({
    id: 'dia', nome: 'O dia', resumo: 'O número do dia em gigante, com a pessoa à frente.', casa: MSG, fora: MSG,
    desenhar(c, p) {
      const { COR, txt, par, caixa, sombra, semSombra, foto, simbolo } = FSC, y0 = p.topo, y1 = p.base, anos = +p.d.idade || 0, sobe = anos ? 106 : 0;
      c.fillStyle = COR.verde; c.fillRect(0, 0, p.W, p.H);
      txt(c, 'PARABÉNS', 48, y0 + 112, { f: 'xp', t: 150, encher: 790 });
      simbolo(c, p, 956, y0 + 66, 170);
      const n = txt(c, p.t.num, 0, 0, { f: 'xc', t: p.story ? 1180 : 1010, max: 1000, medir: 1 });
      const alto = n.t * .70, ny = y0 + 176 + alto;
      if (p.foto && p.foto.recorte) txt(c, p.t.num, 540, ny, { f: 'xc', t: n.t, a: 'center', cor: COR.fundo });
      const pe = y1 - 250 - sobe;
      if (p.foto && p.foto.recorte) { c.save(); sombra(c, 50, 10, .45); foto(c, p, 60, y0 + 250, 960, pe + 90 - y0 - 250, { aperto: 1.35, solto: 1 }); c.restore(); }
      else {
        const x = 250, w = 782, y = y0 + 200, h = pe + 10 - y;
        sombra(c, 60, 24, .45); caixa(c, x, y, w, h, 36); c.fillStyle = COR.folha; c.fill(); semSombra(c); c.save(); caixa(c, x, y, w, h, 36); c.clip(); foto(c, p, x, y, w, h); c.restore();
        sombra(c, 30, 6, .45); const u = txt(c, p.t.num, 0, 0, { f: 'xc', t: 470, max: 440, medir: 1 }); txt(c, p.t.num, 44, y + 60 + u.t * .70, { f: 'xc', t: u.t }); semSombra(c);
      }
      const g = c.createLinearGradient(0, pe - 260, 0, pe + 10); g.addColorStop(0, 'rgba(0,121,79,0)'); g.addColorStop(1, 'rgba(0,121,79,1)');
      c.fillStyle = g; c.fillRect(0, pe - 260, p.W, 271); c.fillStyle = COR.verde; c.fillRect(0, pe + 9, p.W, p.H);
      sombra(c, 26, 4, .4); const q = txt(c, p.nome, 540, 0, { f: 'xc', t: 230, max: 984, medir: 1 });
      txt(c, p.nome, 540, y1 - 122 - sobe, { f: 'xc', t: q.t, a: 'center' }); semSombra(c);
      txt(c, `${p.papel ? p.papel + ', ' : ''}${p.t.num} de ${p.t.mes}`, 540, y1 - 58, { f: 'bd', t: anos ? 40 : 44, a: 'center', max: 960, cor: anos ? COR.branco : COR.ouro });
      if (anos) txt(c, anos === 1 ? '1 ANO' : `${anos} ANOS`, 540, y1 - 112, { f: 'xc', t: 78, a: 'center', cor: COR.ouro });
      txt(c, p.frase, 540, y1, { f: 'tx', t: 40, a: 'center', max: 960 });
    }
  });

  FSC.aniversario({
    id: 'cromo', nome: 'O cromo', resumo: 'Um cromo de caderneta, o mais raro do dia.', casa: MSG, fora: MSG,
    desenhar(c, p) {
      const { COR, txt, caixa, rodar, sombra, semSombra, foto, simbolo } = FSC, y0 = p.topo, y1 = p.base;
      c.fillStyle = COR.fundo; c.fillRect(0, 0, p.W, p.H);
      // caderneta: lugares por preencher
      const cy = p.H / 2 + 8, ch = p.story ? 1180 : 1010, cw = 730;
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 5; c.setLineDash([20, 15]);
      for (const x of [540 - cw - 40, 540, 540 + cw + 40]) for (const y of [cy - ch - 44, cy, cy + ch + 44]) { caixa(c, x - cw / 2, y - ch / 2, cw, ch, 26); c.stroke(); }
      c.setLineDash([]);
      rodar(c, 540, cy, -4, () => {
        const x = -cw / 2, y = -ch / 2, b = 26, pl = 262;
        sombra(c, 70, 28, .5); caixa(c, x, y, cw, ch, 30); c.fillStyle = COR.branco; c.fill(); semSombra(c);
        c.save(); caixa(c, x + b, y + b, cw - 2 * b, ch - pl - b, 14); c.clip();
        c.fillStyle = COR.verde; c.fillRect(x, y, cw, ch); c.fillStyle = COR.folha;
        for (let i = 0; i < 7; i += 2) c.fillRect(x + b + i * (cw - 2 * b) / 7, y, (cw - 2 * b) / 7, ch);
        foto(c, p, x + b, y + b + (p.foto && p.foto.recorte ? 60 : 0), cw - 2 * b, ch - pl - b - (p.foto && p.foto.recorte ? 60 : 0), { aperto: 1.9 }); c.restore();
        simbolo(c, p, x + 108, y + 124, 176);
        const l = partir(p.nome.toUpperCase()), w = cw - 2 * b - 8, yb = y + ch;
        if (l.length > 1) { txt(c, l[0], x + b + 4, yb - 188, { f: 'bd', t: 52, max: w - 190, cor: COR.fundo }); }
        txt(c, l[l.length - 1], x + b + 2, yb - 72, { f: 'xc', t: 150, max: w - 214, cor: COR.verde });
        txt(c, p.papel || 'Fayal Sport Club', x + b + 4, yb - 28, { f: 'tx', t: 34, max: w - 190, cor: COR.fundo });
        // dia, como número do cromo
        c.save(); c.translate(x + cw - 112, yb - pl + 42); c.rotate(.14); sombra(c, 22, 8, .3); c.fillStyle = COR.ouro; c.beginPath(); c.arc(0, 60, 104, 0, 7); c.fill(); semSombra(c);
        txt(c, p.t.num, 0, 92, { f: 'xc', t: 136, a: 'center', cor: COR.fundo }); txt(c, p.t.mes, 0, 128, { f: 'bd', t: 30, a: 'center', max: 160, cor: COR.fundo }); c.restore();
      });
      sombra(c, 30, 4, .6); txt(c, 'PARABÉNS', 540, y0 + 84, { f: 'xp', t: 150, encher: 976, a: 'center' }); semSombra(c);
      txt(c, p.frase, 540, y1 + 6, { f: 'bd', t: 44, a: 'center', max: 976 });
    }
  });

  FSC.aniversario({
    id: 'velas', nome: 'As velas', resumo: 'As riscas da camisola viram velas acesas.', casa: MSG, fora: MSG,
    desenhar(c, p) {
      const { COR, txt, caixa, sombra, semSombra, foto, simbolo } = FSC, y0 = p.topo, y1 = p.base, bolo = y1 - 372;
      c.fillStyle = COR.branco; c.fillRect(0, 0, p.W, p.H);
      const sobe = [70, 20, 96, 44, 0, 60, 8, 84, 30], lw = 72, passo = p.W / 9;
      sobe.forEach((s, i) => {
        const x = passo * (i + .5), t = y0 + 176 + s;
        c.fillStyle = COR.verde; caixa(c, x - lw / 2, t, lw, bolo + 60 - t, [14, 14, 0, 0]); c.fill();
        c.strokeStyle = COR.fundo; c.lineWidth = 6; c.beginPath(); c.moveTo(x, t); c.lineTo(x, t - 22); c.stroke();
        c.fillStyle = COR.ouro; c.beginPath(); c.moveTo(x, t - 104); c.bezierCurveTo(x + 14, t - 72, x + 30, t - 58, x + 24, t - 34); c.bezierCurveTo(x + 18, t - 12, x - 18, t - 12, x - 24, t - 34); c.bezierCurveTo(x - 28, t - 54, x - 8, t - 66, x, t - 104); c.fill();
        c.fillStyle = COR.branco; c.beginPath(); c.ellipse(x, t - 32, 8, 13, 0, 0, 7); c.fill();
      });
      if (p.foto && p.foto.recorte) { c.save(); sombra(c, 40, 8, .4); foto(c, p, 50, y0 + 270, 980, bolo + 70 - y0 - 270, { aperto: 1.4, solto: 1 }); c.restore(); }
      else { const r = Math.min(350, (bolo - y0 - 270) / 2 + 20), cy = bolo - r + 10; sombra(c, 50, 18, .4); c.fillStyle = COR.branco; c.beginPath(); c.arc(540, cy, r, 0, 7); c.fill(); semSombra(c); c.save(); c.beginPath(); c.arc(540, cy, r - 18, 0, 7); c.clip(); foto(c, p, 540 - r, cy - r, 2 * r, 2 * r); c.restore(); }
      // bolo com cobertura a escorrer
      c.fillStyle = COR.fundo; c.fillRect(0, bolo + 30, p.W, p.H);
      c.fillStyle = COR.fundo; c.beginPath(); c.moveTo(0, bolo + 40); const ond = 9; for (let i = 0; i < ond; i++) { const a = i * p.W / ond, w = p.W / ond; c.bezierCurveTo(a + w * .2, bolo - 24, a + w * .8, bolo - 24, a + w, bolo + 40); } c.fill();
      sombra(c, 24, 4, .3); const q = txt(c, p.nome, 540, 0, { f: 'xc', t: 190, max: 984, medir: 1 });
      txt(c, p.nome, 46, bolo + 78 + q.t * .58, { f: 'xc', t: q.t }); semSombra(c);
      const by = y1 - 112;
      txt(c, 'PARABÉNS', 48, by + 18, { f: 'xp', t: 66, max: 560, cor: COR.ouro });
      txt(c, `${p.papel ? p.papel + ', ' : ''}${p.t.num} de ${p.t.mes}`, 50, by + 66, { f: 'bd', t: 38, max: 800 });
      txt(c, p.frase, 50, by + 114, { f: 'tx', t: 36, max: 800 });
      simbolo(c, p, 950, by + 30, 170);
    }
  });
}
