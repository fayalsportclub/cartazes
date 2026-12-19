/* Cartazes de layout fixo, iguais em todos os jogos: onze inicial e resultado.
   O resultado é sempre sóbrio e igual na vitória, no empate e na derrota: sem frases nem cores que mudem com o marcador. */
{
  const { COR, txt, par, caixa, foto, simbolo, Cap } = FSC, SEM = [''];
  const tema = p => p.v % 2 ? { fundo: COR.branco, tinta: COR.fundo, forte: COR.verde, fio: '#bfd8cc', num: COR.verde } : { fundo: COR.fundo, tinta: COR.branco, forte: COR.branco, fio: '#2c6b53', num: COR.ouro };
  /* Regra do clube: com mais de 10 golos de diferença não se publica o marcador, só um V na equipa que venceu.
     Devolve 1 se venceu o Fayal, -1 se venceu o adversário, 0 se o marcador se publica. Só no futebol. */
  FSC.goleada = d => { const a = +d.golos, b = +d.golosAdv; return /basquet|v[oó]lei/i.test(d.escalao || '') || !/^\d+$/.test(String(d.golos ?? '')) || !/^\d+$/.test(String(d.golosAdv ?? '')) || Math.abs(a - b) <= 10 ? 0 : a > b ? 1 : -1; };
  /* «7 João Silva» → {n: '7', nome: 'João Silva'} */
  const lista = s => String(s || '').split(/[\n;]+/).map(x => x.trim()).filter(Boolean).map(x => { const m = /^(\d{1,2})\s*[.\-–):]?\s+(.+)$/.exec(x); return m ? { n: m[1], nome: m[2] } : { n: '', nome: x }; });
  /* rodapé comum: o jogo, a data, a hora e o campo */
  function pe(c, p, T) {
    const y = p.base - 196; c.fillStyle = T.fio; c.fillRect(48, y, 984, 4);
    const h = txt(c, p.t.hora, 1034, y + 176, { f: 'xc', t: 184, max: 380, a: 'right', cor: T.num }), m = 984 - h.w - 36;
    txt(c, p.jogo, 47, y + 88, { f: 'xc', t: 82, max: m, cor: T.tinta }); txt(c, Cap(p.t.longa), 48, y + 138, { f: 'bd', t: 40, max: m, cor: T.tinta }); txt(c, p.campo, 48, y + 184, { f: 'tx', t: 38, max: m, cor: T.tinta }); return y;
  }
  function cabeca(c, p, T, s, y) { simbolo(c, p, 958, y + 74, 168); txt(c, s, 45, y + 112, { f: 'xc', t: 160, max: 820, cor: T.forte }); txt(c, p.comp, 48, y + 168, { f: 'bd', t: 42, max: 800, cor: T.tinta }); }

  const X = { 1: [.5], 2: [.33, .67], 3: [.2, .5, .8], 4: [.125, .375, .625, .875], 5: [.1, .3, .5, .7, .9] };
  const TATICAS = { '4-4-2 losango': [4, 1, [.2, .8], 1, 2], '4-4-2': [4, 4, 2], '4-3-3': [4, 3, 3], '4-2-3-1': [4, 2, 3, 1], '3-5-2': [3, 5, 2], '3-4-3': [3, 4, 3], '5-3-2': [5, 3, 2], '3-3-2 (futebol 9)': [3, 3, 2], '3-2-3 (futebol 9)': [3, 2, 3], '3-4-1 (futebol 9)': [3, 4, 1], '4-3-1 (futebol 9)': [4, 3, 1], '3-2-1 (futebol 7)': [3, 2, 1], '2-3-1 (futebol 7)': [2, 3, 1], '3-1-2 (futebol 7)': [3, 1, 2], '1-2-1 (futebol 5)': [1, 2, 1] };
  FSC.quantos = t => 1 + (TATICAS[t] || TATICAS['4-4-2 losango']).reduce((s, q) => s + (Array.isArray(q) ? q.length : q), 0);
  function camisola(c, x, y, s, cor) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = cor; c.beginPath(); c.moveTo(-18, -40); c.quadraticCurveTo(0, -24, 18, -40); c.lineTo(54, -22); c.lineTo(42, 8); c.lineTo(28, 2); c.lineTo(28, 42); c.lineTo(-28, 42); c.lineTo(-28, 2); c.lineTo(-42, 8); c.lineTo(-54, -22); c.closePath(); c.lineJoin = 'round'; c.fill(); c.restore(); }
  FSC.fixo({
    id: 'onze', nome: 'Equipa inicial', resumo: 'A equipa que começa o jogo, desenhada no campo.', casa: SEM, fora: SEM, semFoto: true,
    desenhar(c, p) {
      const T = tema(p); c.fillStyle = T.fundo; c.fillRect(0, 0, p.W, p.H); cabeca(c, p, T, FSC.quantos(p.d.tatica) === 11 ? 'ONZE INICIAL' : 'EQUIPA INICIAL', p.topo);
      const fim = pe(c, p, T), sup = lista(p.d.suplentes), tr = String(p.d.treinador || '').trim(); let y1 = fim - 24;
      const nota = [sup.length && `Suplentes: ${sup.map(x => x.nome).join(', ')}`, tr && `Treinador: ${tr}`].filter(Boolean);
      if (nota.length) { const hs = (sup.length ? 76 : 0) + (tr ? 40 : 0); y1 -= hs + 6; let y = y1 + 44; if (sup.length) { par(c, nota[0], 48, y, { f: 'tx', t: 31, max: 984, linhas: 2, cor: T.tinta, e: 1.18 }); y += 76; } if (tr) txt(c, `Treinador: ${tr}`, 48, y, { f: 'bd', t: 31, max: 984, cor: T.tinta }); }
      const y0 = p.topo + 200, x0 = 48, w = 984, h = y1 - y0;
      c.save(); caixa(c, x0, y0, w, h, 22); c.clip(); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? COR.verde : '#00865a'; c.fillRect(x0, y0 + i * h / 8, w, h / 8 + 1); }
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 4; c.strokeRect(x0 + 18, y0 + 18, w - 36, h - 36); c.beginPath(); c.moveTo(x0 + 18, y0 + h / 2); c.lineTo(x0 + w - 18, y0 + h / 2); c.stroke(); c.beginPath(); c.arc(540, y0 + h / 2, Math.min(110, h * .13), 0, 7); c.stroke();
      const ah = h * .15; c.strokeRect(540 - 235, y0 + 18, 470, ah); c.strokeRect(540 - 235, y0 + h - 18 - ah, 470, ah); c.strokeRect(540 - 110, y0 + 18, 220, ah * .4); c.strokeRect(540 - 110, y0 + h - 18 - ah * .4, 220, ah * .4); c.restore();
      const L = lista(p.d.onze), linhas = [[.5], ...(TATICAS[p.d.tatica] || TATICAS['4-4-2 losango']).map(q => Array.isArray(q) ? q : X[q])], a = (h - 34) / linhas.length, s = Math.min(a / 148, 1.25); let i = 0;
      linhas.forEach((q, k) => { const cy = y0 + h - 17 - a * (k + .5) - a * .1; for (const f of q) { const j = L[i++], cx = x0 + 10 + f * (w - 20), larg = Math.min((w - 20) / Math.max(q.length, 3) - 14, 310); c.globalAlpha = j ? 1 : .45; camisola(c, cx, cy, s, k ? COR.branco : COR.ouro); if (j?.n) txt(c, j.n, cx, cy + 24 * s, { f: 'xc', t: 50 * s, a: 'center', cor: COR.fundo }); txt(c, j?.nome || 'Nome', cx, cy + 80 * s, { f: 'bd', t: 40 * Math.min(s, 1.05), a: 'center', max: larg, cor: COR.branco }); c.globalAlpha = 1; } });
    }
  });

  FSC.fixo({
    id: 'resultado', nome: 'Resultado', resumo: 'O resultado final, sempre no mesmo tom.', casa: SEM, fora: SEM,
    desenhar(c, p) {
      const T = tema(p), d = p.d, v = x => /^\d+$/.test(String(x ?? '')) ? String(+x) : '–', so = FSC.goleada(d), nos = so ? (so > 0 ? 'V' : '') : v(d.golos), eles = so ? (so < 0 ? 'V' : '') : v(d.golosAdv), adv = p.adv;
      const E = d.casa ? [['Fayal SC', nos], [adv, eles]] : [[adv, eles], ['Fayal SC', nos]], golos = String(d.marcadores || '').split(/[\n;,]+/).map(x => x.trim()).filter(Boolean).join(', '), marc = !so && golos && `Marcadores do Fayal: ${golos}`, lm = marc ? Math.min(2, FSC.quebrar(c, marc, 'bd', 38, 976).length) : 0, nota = String(d.nota || '').trim();
      c.fillStyle = T.fundo; c.fillRect(0, 0, p.W, p.H);
      const extra = (lm ? 18 + 44 * lm : 0) + (nota ? 52 : 0), alto = 530 + extra, y0 = p.base - alto;
      if (p.foto) { c.fillStyle = COR.verde; c.fillRect(0, 0, p.W, y0); foto(c, p, 0, p.foto.recorte ? p.topo : 0, p.W, y0 - (p.foto.recorte ? p.topo : 0), { aperto: 1.2, solto: !!p.foto.recorte }); c.fillStyle = T.fundo; c.fillRect(0, y0, p.W, p.H - y0); simbolo(c, p, 958, p.topo + 74, 168); }
      else { c.fillStyle = COR.verde; c.fillRect(0, 0, p.W, y0); simbolo(c, p, 540, (p.topo - 20 + y0) / 2 + 8, (y0 - p.topo) * .74); }
      let y = y0 + 74; txt(c, 'Resultado final', 540, y, { f: 'bd', t: 46, a: 'center', cor: T.num });
      const k = y + 256; for (const [i, [n, g]] of E.entries()) { const x = i ? 786 : 294; txt(c, g, x, k, { f: 'xc', t: 300, a: 'center', max: 400, cor: T.forte }); txt(c, n, x, k + 76, { f: 'xc', t: 66, a: 'center', max: 452, cor: T.tinta }); }
      if (!so) { c.fillStyle = T.fio; c.fillRect(512, k - 112, 56, 14); } y = k + 76;
      if (nota) { y += 56; txt(c, nota, 540, y, { f: 'bd', t: 38, a: 'center', max: 960, cor: T.tinta }); }
      if (marc) { y += 60; par(c, marc, 540, y, { f: 'bd', t: 38, a: 'center', max: 976, linhas: 2, cor: T.tinta }); }
      c.fillStyle = T.fio; c.fillRect(48, p.base - 104, 984, 4); txt(c, p.comp, 540, p.base - 48, { f: 'bd', t: 42, a: 'center', max: 976, cor: T.tinta }); txt(c, `${Cap(p.t.longa)}, ${p.campo}`, 540, p.base + 2, { f: 'tx', t: 38, a: 'center', max: 976, cor: T.tinta });
    }
  });
  FSC.lista = lista; FSC.TATICAS = Object.keys(TATICAS);
}
