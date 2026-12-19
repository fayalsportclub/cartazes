/* Os jogos do fim de semana, no modelo que o clube já usava: fundo claro e um cartão por jogo.
   Competição (iniciados para cima) e formação (até infantis, com a AlagoaFut), cada uma com agenda e resultados. Os resultados têm o mesmo tom em todos os cartões, ganhe quem ganhar. */
{
  const { COR, txt, caixa, simbolo, sombra, semSombra, Cap } = FSC, SEM = [''];
  const K = { escuro: '#00331f', verde: '#2aa336', lima: '#72d13a', papel: '#fafcf9', linha: '#e3ece6', cinza: '#66746c' };
  const af = new Image(); af.onload = () => window.Cartazes?.redesenhar(); af.src = new URL('../img/alagoafut.png', document.currentScript.src).href;
  const diasDe = l => [...new Set(l.map(j => j.data))].sort(), M = s => String(s || '').toLocaleUpperCase('pt');
  /* «19 e 20 de dezembro», «18 a 20 de dezembro», «31 de janeiro e 1 de fevereiro» */
  FSC.intervalo = l => {
    const d = diasDe(l); if (!d.length) return ''; const a = FSC.data(d[0]), b = FSC.data(d.at(-1)); if (d.length === 1) return Cap(a.longa);
    return `${a.num}${a.mes === b.mes ? '' : ` de ${a.mes}`} ${d.length === 2 ? 'e' : 'a'} ${b.num} de ${b.mes}`;
  };
  FSC.fimDeSemana = l => { const d = diasDe(l).map(x => FSC.data(x).d); return !d.length || (d.every(x => [0, 5, 6].includes(x.getDay())) && d.at(-1) - d[0] < 3 * 864e5); };
  const n = x => /^\d+$/.test(String(x ?? '')) ? String(+x) : '';
  FSC.equipasDe = j => { const a = (j.adversario || '').trim() || 'Adversário', f = 'Fayal SC' + (j.nossa ? ' ' + j.nossa : ''); return j.casa ? [f, a] : [a, f]; };

  function icone(c, qual, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s / 24, s / 24); c.strokeStyle = COR.fundo; c.lineWidth = 2.4; c.lineCap = c.lineJoin = 'round'; c.beginPath();
    if (qual === 'data') { c.rect(-9, -8, 18, 17); c.moveTo(-9, -3); c.lineTo(9, -3); c.moveTo(-4.5, -11); c.lineTo(-4.5, -6); c.moveTo(4.5, -11); c.lineTo(4.5, -6); }
    else if (qual === 'hora') { c.arc(0, 0, 9.5, 0, 7); c.moveTo(0, -5.5); c.lineTo(0, 0); c.lineTo(4, 2.5); }
    else { c.moveTo(0, 11); c.bezierCurveTo(-5, 5, -8.5, 1, -8.5, -3); c.arc(0, -3, 8.5, Math.PI, 0); c.bezierCurveTo(8.5, 1, 5, 5, 0, 11); c.moveTo(2.6, -3); c.arc(0, -3, 2.6, 0, 7); }
    c.stroke(); c.restore();
  }
  function poli(c, cor, ...p) { c.fillStyle = cor; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); }
  /* Nome de equipa centrado, em uma ou duas linhas, sempre dentro da sua metade. */
  function equipa(c, s, x, y, t, max) {
    const a = txt(c, s, 0, 0, { f: 'bd', t, medir: 1 }); if (a.w <= max * 1.42 || !s.includes(' ')) { txt(c, s, x, y + t * .34, { f: 'bd', t, a: 'center', max, cor: K.escuro }); return; }
    let q = t * .86, l; for (;;) { l = FSC.quebrar(c, s, 'bd', q, max); if ((l.length < 3 && l.every(i => c.measureText(i).width <= max)) || q < 12) break; q *= .95; }
    l.forEach((i, k) => txt(c, i, x, y + q * .36 + (k - (l.length - 1) / 2) * q * 1.06, { f: 'bd', t: q, a: 'center', cor: K.escuro }));
  }

  function folha(c, p, seccao, titulo, resultados, parceiro) {
    const l = p.d.jogos || [], W = p.W, fimP = p.story ? p.base - 8 : p.H, hp = p.story ? 0 : p.H < 1350 ? 62 : 86;
    c.fillStyle = K.papel; c.fillRect(0, 0, W, p.H);
    // campo ao fundo, muito leve
    const y1 = p.story ? 1920 : fimP - hp, cy = p.story ? 960 : (p.topo + y1) / 2 + 60; c.strokeStyle = K.linha; c.lineWidth = 3; c.strokeRect(25, 25, W - 50, y1 + 40); c.beginPath(); c.moveTo(540, 25); c.lineTo(540, y1); c.stroke(); c.beginPath(); c.arc(540, cy, 130, 0, 7); c.stroke();
    poli(c, K.escuro, [0, 0], [150, 0], [0, 176]); poli(c, K.lima, [78, 0], [132, 0], [0, 154], [0, 92]);
    if (p.story) { poli(c, K.escuro, [W, 1920], [W, 1920 - 205], [W - 180, 1920]); poli(c, K.lima, [W, 1920 - 178], [W, 1920 - 112], [W - 98, 1920], [W - 156, 1920]); txt(c, 'CRER & QUERER', 48, 1866, { f: 'xp', t: 34, cor: K.escuro }); }
    else { poli(c, K.escuro, [0, y1], [W - 102, y1], [W, y1 - (hp < 80 ? 44 : 92)], [W, p.H], [0, p.H]); txt(c, 'CRER & QUERER', 540, y1 + hp * .5 + 13, { f: 'xp', t: hp < 80 ? 30 : 36, a: 'center', cor: COR.branco }); }
    // cabeçalho
    const cheio = l.length > 7, hs = cheio ? 96 : 124, t0 = p.story ? p.topo - 10 : cheio ? 28 : 36;
    simbolo(c, p, parceiro ? 438 : 540, t0 + hs / 2, hs);
    if (parceiro && af.naturalWidth) { const h = hs * .98, w = h * af.naturalWidth / af.naturalHeight; c.save(); c.globalCompositeOperation = 'multiply'; c.imageSmoothingQuality = 'high'; c.drawImage(af, 640 - w / 2, t0 + (hs - h) / 2, w, h); c.restore(); }
    let y = t0 + hs + (cheio ? 46 : 54); txt(c, 'FAYAL SPORT CLUB', 540, y, { f: 'xp', t: cheio ? 46 : 52, a: 'center', max: 860, cor: K.escuro }); y += cheio ? 32 : 38; txt(c, seccao, 540, y, { f: 'bd', t: cheio ? 27 : 31, a: 'center', cor: COR.fundo }); y += cheio ? 14 : 20;
    const hb = cheio ? 62 : 76; c.fillStyle = K.escuro; c.fillRect(74, y, W - 148, hb); const q = FSC.intervalo(l), a = txt(c, titulo, 102, y + hb * .5 + (cheio ? 14 : 16), { f: 'xp', t: cheio ? 38 : 44, cor: COR.branco }); if (q) txt(c, q, W - 102, y + hb * .5 + 11, { f: 'bd', t: 32, a: 'right', max: W - 204 - a.w - 40, cor: K.lima });
    y += hb + (cheio ? 14 : 24);
    const ate = p.story ? fimP : y1 - (cheio ? 12 : 22), alto = ate - y;
    if (!l.length) { txt(c, 'Acrescenta os jogos deste cartaz.', 540, y + alto / 2, { f: 'bd', t: 40, a: 'center', max: 900, cor: K.cinza }); return; }
    const g = cheio ? 9 : 16, H = Math.min(l.length < 4 ? 206 : 184, (alto - g * (l.length - 1)) / l.length), resto = alto - H * l.length - g * (l.length - 1), gx = l.length > 1 ? g + Math.min(22, resto / (l.length + 1)) : g; y += (alto - H * l.length - gx * (l.length - 1)) / 2;
    for (const j of l) { cartao(c, j, y, H, resultados); y += H + gx; }
  }

  function cartao(c, j, y, H, resultados) {
    const r = Math.min(22, H * .18), m = Math.min(14, H * .1), z = H / 118, d = FSC.data(j.data, j.hora), meio = y + H / 2, [e, f] = FSC.equipasDe(j).map(M), prova = M(j.competicao);
    sombra(c, 16, 4, .13); caixa(c, 48, y, 984, H, r); c.fillStyle = COR.branco; c.fill(); semSombra(c);
    caixa(c, 48 + m, y + m, 186, H - m * 2, r * .75); c.fillStyle = K.verde; c.fill();
    const esc = M(j.escalao), te = Math.min(34, 27 * z); if (esc.includes(' ')) { const [a, ...b] = esc.split(' '), q = Math.min(te * .95, (H - m * 2) * .36); txt(c, a, 141 + m, meio - q * .12, { f: 'bd', t: q, a: 'center', max: 168, cor: COR.branco }); txt(c, b.join(' '), 141 + m, meio + q * .95, { f: 'bd', t: q, a: 'center', max: 168, cor: COR.branco }); } else txt(c, esc, 141 + m, meio + te * .36, { f: 'bd', t: te, a: 'center', max: 168, cor: COR.branco });
    // equipas
    const x = 508, yc = prova ? meio + H * .13 : meio, t = Math.min(38, 31 * z), a = n(j.golos), b = n(j.golosAdv), nota = String(j.nota || '').trim(), marc = resultados && a && b, so = marc && FSC.goleada(j);
    if (prova) txt(c, prova + (marc && nota ? ` · ${M(nota)}` : ''), x, y + H * .3, { f: 'bd', t: Math.min(25, 19 * z), a: 'center', max: 450, cor: K.cinza });
    else if (marc && nota) txt(c, M(nota), x, y + H * .24, { f: 'bd', t: Math.min(25, 19 * z), a: 'center', max: 450, cor: K.cinza });
    if (so) { const R = Math.min(32, 25 * z), lado = j.casa === so > 0 ? -1 : 1; for (const [q, k, cor] of [['V', lado, K.verde], ['D', -lado, K.cinza]]) { const vx = x + k * (R + 5); c.fillStyle = cor; c.beginPath(); c.arc(vx, yc, R, 0, 7); c.fill(); txt(c, q, vx, yc + R * .5, { f: 'bd', t: R * 1.4, a: 'center', cor: COR.branco }); } }
    else if (marc) { const [g1, g2] = j.casa ? [a, b] : [b, a], tg = Math.min(68, 54 * z); txt(c, g1, x - 16, yc + tg * .36, { f: 'xc', t: tg, a: 'right', max: 62, cor: K.escuro }); txt(c, g2, x + 16, yc + tg * .36, { f: 'xc', t: tg, max: 62, cor: K.escuro }); c.fillStyle = K.escuro; c.fillRect(x - 8, yc - 2, 16, 4); }
    else txt(c, resultados && nota ? M(nota) : 'VS', x, yc + t * .36, { f: 'bd', t: resultados && nota ? t * .7 : t, a: 'center', max: 118, cor: resultados ? K.cinza : COR.fundo });
    const livre = marc ? 82 : resultados && nota ? 66 : 42, mx = 246 - livre; equipa(c, e, x - livre - mx / 2, yc, t, mx); equipa(c, f, x + livre + mx / 2, yc, t, mx);
    // quando e onde
    c.fillStyle = '#d5ded8'; c.fillRect(768, y + H * .17, 2.5, H * .66);
    const L = [['data', `${Cap(d.curto)}, ${d.num} ${d.mes.slice(0, 3)}`], ...(resultados ? [] : [['hora', d.hora]]), ...(j.campo ? [['campo', j.campo]] : [])], ti = Math.min(29, (H - 12) / 3 * .68), passo = Math.min(ti * 1.6, (H - 8) / 3); let v = meio - passo * (L.length - 1) / 2;
    for (const [q, s] of L) { icone(c, q, 796, v, ti * 1.02); const w = txt(c, s, 0, 0, { f: 'bd', t: ti, max: 202, medir: 1 }); txt(c, s, 820, v + w.t * .35, { f: 'bd', t: w.t, cor: COR.fundo }); v += passo; }
  }

  const fixo = (id, nome, resumo, ...a) => FSC.fixo({ id, nome, resumo, casa: SEM, fora: SEM, semFoto: true, desenhar: (c, p) => folha(c, p, ...a) });
  fixo('agenda', 'Agenda da competição', 'Os jogos do fim de semana, de iniciados para cima.', 'COMPETIÇÃO', 'AGENDA', false, false);
  fixo('resultados', 'Resultados da competição', 'Os resultados do fim de semana, sempre no mesmo tom.', 'COMPETIÇÃO', 'RESULTADOS', true, false);
  fixo('novos', 'Agenda da formação', 'Os jogos até infantis, com a AlagoaFut.', 'FORMAÇÃO', 'AGENDA', false, true);
  fixo('novosres', 'Resultados da formação', 'Os resultados até infantis, sempre no mesmo tom.', 'FORMAÇÃO', 'RESULTADOS', true, true);
}
