/* Os jogos do fim de semana: a agenda, antes, e os resultados, depois. Benjamins, traquinas e petizes têm a sua agenda, sem resultados.
   Os resultados são sempre sóbrios: o mesmo tom em todas as linhas, ganhe quem ganhar. */
{
  const { COR, txt, simbolo, Cap } = FSC, SEM = [''];
  const tema = p => p.v % 2 ? { fundo: COR.branco, tinta: COR.fundo, forte: COR.verde, fio: '#bfd8cc', num: COR.verde, dia: COR.verde, noDia: COR.branco } : { fundo: COR.fundo, tinta: COR.branco, forte: COR.branco, fio: '#2c6b53', num: COR.ouro, dia: COR.verde, noDia: COR.branco };
  const diasDe = l => [...new Set(l.map(j => j.data))].sort();
  /* «19 e 20 de dezembro», «18 a 20 de dezembro», «31 de janeiro e 1 de fevereiro» */
  FSC.intervalo = l => {
    const d = diasDe(l); if (!d.length) return ''; const a = FSC.data(d[0]), b = FSC.data(d.at(-1)); if (d.length === 1) return Cap(a.longa);
    const seguidos = Math.round((b.d - a.d) / 864e5) === 1; return `${a.num}${a.mes === b.mes ? '' : ` de ${a.mes}`} ${seguidos || d.length === 2 ? 'e' : 'a'} ${b.num} de ${b.mes}`;
  };
  FSC.fimDeSemana = l => { const d = diasDe(l).map(x => FSC.data(x).d); return !d.length || (d.every(x => [0, 5, 6].includes(x.getDay())) && d.at(-1) - d[0] < 3 * 864e5); };
  const n = x => /^\d+$/.test(String(x ?? '')) ? String(+x) : '';

  function folha(c, p, titulo, linha) {
    const T = tema(p), l = p.d.jogos || []; c.fillStyle = T.fundo; c.fillRect(0, 0, p.W, p.H);
    simbolo(c, p, 958, p.topo + 74, 168); txt(c, titulo, 45, p.topo + 112, { f: 'xc', t: 160, max: 820, cor: T.forte }); txt(c, FSC.intervalo(l), 48, p.topo + 168, { f: 'bd', t: 42, max: 800, cor: T.tinta });
    const y0 = p.topo + 204, alto = p.base + 10 - y0;
    if (!l.length) { txt(c, 'Acrescenta os jogos do fim de semana.', 540, y0 + alto / 2, { f: 'bd', t: 44, a: 'center', max: 900, cor: T.tinta }); return; }
    const dias = diasDe(l), hd = dias.length < 2 ? 0 : l.length > 6 ? 50 : 58, v = !hd ? 0 : l.length > 6 ? 8 : 16, R = Math.min(214, (alto - dias.length * (hd + v) ) / l.length); let y = y0 + Math.max(0, (alto - dias.length * (hd + v) - R * l.length) / 2);
    for (const d of dias) {
      if (hd) { c.fillStyle = T.dia; FSC.caixa(c, 48, y, 984, hd, 12); c.fill(); } if (hd) txt(c, Cap(FSC.data(d).longa), 70, y + hd * .69, { f: 'bd', t: hd * .6, max: 940, cor: T.noDia }); y += hd;
      const do_ = l.filter(j => j.data === d);
      do_.forEach((j, i) => { if (i) { c.fillStyle = T.fio; c.fillRect(48, y - 1.5, 984, 3); } linha(c, j, y, R, T); y += R; }); y += v;
    }
  }
  const nomes = j => { const a = j.adversario || 'Adversário'; return j.casa ? ['Fayal SC', a] : [a, 'Fayal SC']; };

  /* linha da agenda: hora, escalão, campo e equipas */
  const marcado = (c, j, y, R, T) => {
      const t1 = Math.min(40, R * .31), t2 = Math.min(82, R * .5), th = Math.min(98, R * .66), x = 262, total = t1 * .75 + t2 * .95, b1 = y + (R - total) / 2 + t1 * .75, b2 = b1 + t2 * .95;
      txt(c, FSC.data(j.data, j.hora).hora, 48, y + R / 2 + th * .36, { f: 'xc', t: th, max: 196, cor: T.num });
      const e = txt(c, j.escalao, x, b1, { f: 'bd', t: t1, max: 430, cor: T.num }); if (j.campo) txt(c, j.campo, 1030, b1, { f: 'tx', t: t1, a: 'right', max: 768 - e.w - 30, cor: T.tinta });
      txt(c, nomes(j).join(' × '), x - 1, b2, { f: 'xc', t: t2, max: 768, cor: T.tinta });
    };

  FSC.fixo({
    id: 'agenda', nome: 'Agenda do fim de semana', resumo: 'Os jogos de infantis para cima num só cartaz.', casa: SEM, fora: SEM, semFoto: true,
    desenhar(c, p) {
      folha(c, p, FSC.fimDeSemana(p.d.jogos || []) ? 'FIM DE SEMANA' : 'OS NOSSOS JOGOS', marcado);
    }
  });
  FSC.fixo({
    id: 'novos', nome: 'Os mais novos', resumo: 'Os jogos de benjamins, traquinas e petizes, sem resultados.', casa: SEM, fora: SEM, semFoto: true,
    desenhar(c, p) { folha(c, p, 'OS MAIS NOVOS', marcado); }
  });
  FSC.fixo({
    id: 'resultados', nome: 'Resultados do fim de semana', resumo: 'Os resultados de infantis para cima, sempre no mesmo tom.', casa: SEM, fora: SEM, semFoto: true,
    desenhar(c, p) {
      folha(c, p, 'RESULTADOS', (c, j, y, R, T) => {
        const t1 = Math.min(38, R * .29), t2 = Math.min(78, R * .47), tg = Math.min(100, R * .58), a = n(j.golos), b = n(j.golosAdv), nota = String(j.nota || '').trim(), total = t1 * .75 + t2 * 1.12, b1 = y + (R - total) / 2 + t1 * .75, b2 = b1 + t2 * 1.12, [e, d] = nomes(j);
        txt(c, j.escalao + (nota && a && b ? `, ${nota.toLowerCase()}` : ''), 540, b1, { f: 'bd', t: t1, a: 'center', max: 980, cor: T.num });
        if (nota && !(a && b)) { const w = Math.max(txt(c, nota, 540, b2 - t2 * .04, { f: 'bd', t: t2 * .62, a: 'center', max: 280, cor: T.tinta }).w / 2 + 26, 144); txt(c, e, 540 - w, b2, { f: 'xc', t: t2, a: 'right', max: 492 - w, cor: T.tinta }); txt(c, d, 540 + w, b2, { f: 'xc', t: t2, max: 492 - w, cor: T.tinta }); return; }
        const [g1, g2] = j.casa ? [a, b] : [b, a], bg = b2 + (tg - t2) * .18;
        c.fillStyle = T.tinta; c.fillRect(526, b2 - t2 * .4, 28, Math.max(5, t2 * .09)); txt(c, g1 || '·', 508, bg, { f: 'xc', t: tg, a: 'right', max: 96, cor: T.forte }); txt(c, g2 || '·', 572, bg, { f: 'xc', t: tg, max: 96, cor: T.forte });
        txt(c, e, 396, b2, { f: 'xc', t: t2, a: 'right', max: 348, cor: T.tinta }); txt(c, d, 684, b2, { f: 'xc', t: t2, max: 348, cor: T.tinta });
      });
    }
  });
}
