/* Motor dos cartazes: tudo o que os conceitos partilham.
   Um conceito regista-se com FSC.conceito({id, nome, resumo, casa:[], fora:[], desenhar(c, p)}).
   c = contexto 2D já à escala de 1080 px de largura; p = dados do cartaz (ver FSC.render). */
(function () {
  const COR = { verde: '#00794f', fundo: '#004a32', folha: '#009a63', claro: '#dff1e8', branco: '#ffffff', ouro: '#fdb913', rubro: '#d9272e' };
  const FONTE = { xc: 'FSC Cond', xp: 'FSC Larga', tx: 'FSC Texto', bd: 'FSC Forte', mono: 'FSC Mono', monob: 'FSC Mono Forte' };
  const conceitos = [], aniversarios = [], fixos = [];
  const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  const fonte = (f, t) => `${t}px "${FONTE[f]}", Arial, sans-serif`;

  /* Escreve uma linha; encolhe até caber em max. Devolve {w, t}. */
  function txt(c, s, x, y, o) {
    let t = o.t; s = String(s);
    c.font = fonte(o.f || 'tx', t);
    let w = c.measureText(s).width;
    if (o.max && w > o.max) { t = t * o.max / w; c.font = fonte(o.f || 'tx', t); w = c.measureText(s).width; }
    if (o.encher) { t = t * o.encher / w; c.font = fonte(o.f || 'tx', t); w = o.encher; }
    c.textAlign = o.a || 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = o.cor || COR.branco;
    if (!o.medir) c.fillText(s, x, y);
    return { w, t };
  }
  function quebrar(c, s, f, t, max) {
    c.font = fonte(f, t);
    const l = []; let a = '';
    for (const p of String(s).split(/\s+/)) {
      const n = a ? a + ' ' + p : p;
      if (a && c.measureText(n).width > max) { l.push(a); a = p; } else a = n;
    }
    if (a) l.push(a);
    return l;
  }
  /* Parágrafo: encolhe até caber em max × linhas. Devolve o y a seguir à última linha. */
  function par(c, s, x, y, o) {
    let t = o.t, l;
    for (;;) {
      l = quebrar(c, s, o.f || 'tx', t, o.max);
      const largo = Math.max(...l.map(i => c.measureText(i).width), 0);
      if ((l.length <= (o.linhas || 2) && largo <= o.max) || t < 18) break;
      t *= 0.94;
    }
    const e = t * (o.e || 1.15);
    if (o.base === 'baixo') y -= (l.length - 1) * e;
    l.forEach((i, n) => txt(c, i, x, y + n * e, { f: o.f || 'tx', t, cor: o.cor, a: o.a }));
    return y + l.length * e;
  }
  function caixa(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  function rodar(c, x, y, g, f) { c.save(); c.translate(x, y); c.rotate(g * Math.PI / 180); f(); c.restore(); }
  function sombra(c, b, y, a) { c.shadowColor = `rgba(0,32,20,${a})`; c.shadowBlur = b; c.shadowOffsetY = y; }
  function semSombra(c) { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; }

  /* Foto dentro de um retângulo. Fotografias enchem; recortes sem fundo assentam na base. */
  function foto(c, p, x, y, w, h, o = {}) {
    const f = p.foto;
    c.save();
    if (!o.solto) { c.beginPath(); c.rect(x, y, w, h); c.clip(); }
    if (!f) { semFoto(c, p, x, y, w, h); c.restore(); return; }
    const z = f.zoom || 1, fx = f.x ?? 0.5, fy = f.y ?? 0.4, iw = f.img.width, ih = f.img.height;
    let s, dx, dy;
    if (f.recorte) {
      const enche = Math.max(w / iw, h / ih), cabe = Math.min(w / iw, h / ih);
      s = Math.min(enche, cabe * (o.aperto || 1.5)) * z;
      dx = x + w / 2 - fx * iw * s;
      if (iw * s > w) dx = Math.min(x, Math.max(x + w - iw * s, dx)); else dx = x + (w - iw * s) / 2;
      dy = y + h - ih * s;
      if (ih * s > h) dy = Math.min(y + (o.folga || 0), dy + (ih * s - h) * (1 - fy) );
    } else {
      s = Math.max(w / iw, h / ih) * z;
      dx = Math.min(x, Math.max(x + w - iw * s, x + w * (o.cx || .5) - fx * iw * s));
      dy = Math.min(y, Math.max(y + h - ih * s, y + h * 0.42 - fy * ih * s));
    }
    c.imageSmoothingQuality = 'high';
    c.drawImage(f.img, dx, dy, iw * s, ih * s);
    c.restore();
  }
  function semFoto(c, p, x, y, w, h) {
    c.fillStyle = COR.folha; c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(255,255,255,.13)';
    const r = Math.max(w, h) / 9;
    for (let i = -h; i < w + h; i += r * 2) { c.beginPath(); c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); c.lineTo(x + i + h + r, y); c.lineTo(x + i + r, y + h); c.fill(); }
    const a = Math.min(h * 0.5, w * 0.6);
    simbolo(c, p, x + w / 2, y + h * 0.44, a);
  }

  /* Símbolo centrado em (x, y) com altura h e contorno branco. */
  function simbolo(c, p, x, y, h) {
    const s = p.simbolo; if (!s) return;
    const w = h * s.width / s.height;
    c.imageSmoothingQuality = 'high';
    c.drawImage(s, x - w / 2, y - h / 2, w, h);
  }
  function prepararSimbolo(img) {
    const m = 7, k = 4, W = (img.width + m * 2) * k, H = (img.height + m * 2) * k;
    const a = document.createElement('canvas'); a.width = W; a.height = H;
    const b = a.cloneNode(), x = a.getContext('2d'), y = b.getContext('2d');
    y.imageSmoothingQuality = 'high';
    y.drawImage(img, m * k, m * k, img.width * k, img.height * k);
    y.globalCompositeOperation = 'source-in'; y.fillStyle = '#fff'; y.fillRect(0, 0, W, H);
    for (let g = 0; g < 32; g++) x.drawImage(b, Math.cos(g * Math.PI / 16) * 5 * k, Math.sin(g * Math.PI / 16) * 5 * k);
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, m * k, m * k, img.width * k, img.height * k);
    return a;
  }

  function codigoBarras(c, x, y, w, h, s, cor) {
    let n = 7; for (const i of s) n = (n * 31 + i.charCodeAt(0)) >>> 0;
    const b = []; let total = 0;
    while (total < 96) { n = (n * 1103515245 + 12345) >>> 0; const k = 1 + ((n >>> 16) % 3); b.push(k); total += k; }
    if (b.length % 2 === 0) { total -= b.pop(); }
    const u = w / total; let q = x;
    c.fillStyle = cor;
    b.forEach((k, i) => { if (i % 2 === 0) c.fillRect(q, y, k * u, h); q += k * u; });
  }

  function data(iso, hora) {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || '');
    const d = m ? new Date(+m[1], m[2] - 1, +m[3]) : new Date();
    const dia = DIAS[d.getDay()];
    return {
      d, dia, curto: dia.slice(0, 3), num: d.getDate(), mes: MESES[d.getMonth()],
      longa: `${dia}, ${d.getDate()} de ${MESES[d.getMonth()]}`,
      media: `${dia.slice(0, 3)} ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`,
      pontos: `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`,
      anosClube: d.getFullYear() - 1909 - (d.getMonth() < 1 || (d.getMonth() === 1 && d.getDate() < 2) ? 1 : 0),
      hora: (hora || '15:00').replace(':', 'h')
    };
  }
  const Cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  function campoCurto(s) {
    return String(s || '').replace(/^(estádio|campo de jogos|campo|complexo desportivo|parque desportivo|municipal|pavilhão)\s+(municipal\s+)?(de |do |da |dos |das )?/i, '').trim() || 'Campo';
  }
  const escalao = d => d.escalao || (d.equipa === 'f' ? 'Seniores femininos' : 'Seniores masculinos');
  function frases(k, d) { return (d.casa ? k.casa : k.fora).map(f => preencher(f, d)); }
  function preencher(f, d) {
    const t = data(d.data, d.hora);
    return f.replace(/\{(\w+)\}/g, (_, n) => ({ dia: t.dia, hora: t.hora, campo: campoCurto(d.campo), adv: d.adversario || 'adversário' })[n] ?? '');
  }

  /* Desenha um conceito. op = {dados, foto, simbolo, frase, variante, formato, escala} */
  function render(canvas, k, op) {
    const W = 1080, H = op.formato === 'story' ? 1920 : 1350, e = op.escala || 1;
    if (canvas.width !== W * e) canvas.width = W * e;
    if (canvas.height !== H * e) canvas.height = H * e;
    const c = canvas.getContext('2d');
    c.setTransform(e, 0, 0, e, 0, 0); c.clearRect(0, 0, W, H);
    const pat = (op.patrocinadores || []).slice(0, 5), post = H === 1350, poucos = pat.length < 3, faixa = !pat.length ? 0 : post ? (poucos ? 168 : 126) : poucos ? 180 : 140; // 1 ou 2 patrocinadores: faixa mais alta, logótipos maiores
    const d = op.dados, adv = d.adversario || 'Adversário';
    const p = {
      W, H: post ? H - faixa : H, story: !post, aperto: !post && !!faixa, // story com patrocinadores: a faixa tapa abaixo de base
      topo: !post ? 230 : faixa ? 54 : 64, base: !post ? 1920 - 270 - (faixa ? 166 : 0) : 1350 - (faixa ? faixa + 40 : 64), // com patrocinadores, o conceito tem menos altura
      d, nome: d.nome || 'Nome do aniversariante', papel: d.papel || '', t: data(d.data, d.hora), v: op.variante || 0, foto: op.foto, simbolo: op.simbolo, escala: e,
      frase: op.frase || frases(k, d)[0], adv, emblema: op.emblema || window.FSC.emblema?.(adv) || null,
      campo: d.campo || 'Estádio da Alagoa', campoCurto: campoCurto(d.campo || 'Estádio da Alagoa'),
      comp: escalao(d) + (d.competicao ? ', ' + d.competicao : ''), prova: d.competicao || '', jogo: d.casa ? `Fayal SC × ${adv}` : `${adv} × Fayal SC`,
      equipas: d.casa ? ['Fayal Sport Club', adv] : [adv, 'Fayal Sport Club'],
      equipa: escalao(d)
    };
    c.save(); if (faixa && post) { c.beginPath(); c.rect(0, 0, W, p.H); c.clip(); } k.desenhar(c, p); c.restore();
    if (faixa) patrocinios(c, pat, post ? [0, p.H, W, faixa, 0] : [40, 1920 - 270 - 140, W - 80, faixa, 26]);
  }

  /* Faixa dos patrocinadores: sempre branca, para qualquer logótipo se ler, e todos com o mesmo peso visual. */
  function patrocinios(c, l, [x, y, w, h, r]) {
    c.save(); semSombra(c); c.globalAlpha = 1; caixa(c, x, y, w, h, r); c.fillStyle = COR.branco; c.fill(); if (!r) { c.fillStyle = COR.verde; c.fillRect(x, y, w, 6); y += 6; h -= 6; }
    txt(c, 'Com o', x + 36, y + h / 2 - 5, { f: 'bd', t: 27, cor: COR.fundo }); txt(c, 'apoio de', x + 36, y + h / 2 + 25, { f: 'bd', t: 27, cor: COR.fundo });
    const x0 = x + 160, lw = x + w - 24 - x0, cw = lw / l.length, poucos = l.length < 3, mh = h - (poucos ? 30 : 26), mw = Math.min(cw - (poucos ? 50 : 22), poucos ? 560 : 330), area = poucos ? (l.length < 2 ? 62000 : 42000) : Math.min(mw * mh * .8, 21000);
    c.imageSmoothingQuality = 'high';
    l.forEach((i, n) => { const a = i.width / i.height, s = Math.min(Math.sqrt(area / a), mh, mw / a); c.drawImage(i, x0 + cw * (n + .5) - s * a / 2, y + h / 2 - s / 2, s * a, s); });
    c.restore();
  }

  /* Emblema do adversário, se alguém o juntou neste aparelho; se não, um escudo neutro com as iniciais. */
  function emblema(c, p, x, y, w, h) {
    const i = p.emblema;
    if (i) { const s = Math.min(w / i.width, h / i.height); c.imageSmoothingQuality = 'high'; c.drawImage(i, x - i.width * s / 2, y - i.height * s / 2, i.width * s, i.height * s); return; }
    const l = h * .74, a = y - h / 2; c.save(); c.beginPath(); c.moveTo(x - l / 2, a + h * .06); c.quadraticCurveTo(x - l * .2, a + h * .07, x, a); c.quadraticCurveTo(x + l * .2, a + h * .07, x + l / 2, a + h * .06); c.lineTo(x + l / 2, a + h * .56); c.quadraticCurveTo(x + l * .46, a + h * .86, x, a + h); c.quadraticCurveTo(x - l * .46, a + h * .86, x - l / 2, a + h * .56); c.closePath();
    c.fillStyle = 'rgba(255,255,255,.10)'; c.fill(); c.strokeStyle = COR.branco; c.lineWidth = h * .022; c.lineJoin = 'round'; c.stroke(); c.restore();
    const q = p.adv.split(/\s+/).filter(s => !/^(d[aeo]s?|e)$/i.test(s)), n = q.length > 1 ? q.map(s => /^[A-Z]{2,4}$/.test(s) ? s : s[0]).join('').slice(0, 4) : p.adv.slice(0, 3), t = txt(c, n.toUpperCase(), 0, 0, { f: 'xc', t: h * .38, max: l * .74, medir: 1 }).t;
    txt(c, n.toUpperCase(), x, y + t * .33, { f: 'xc', t, a: 'center' });
  }

  window.FSC = {
    COR, fonte, txt, par, quebrar, caixa, rodar, sombra, semSombra, foto, simbolo, desenharEmblema: emblema, prepararSimbolo, codigoBarras, data, Cap, campoCurto, frases, render,
    seniores: d => escalao(d).startsWith('Seniores'), fixos, fixo: k => fixos.push({ ...k, fixo: true }),
    conceitos, aniversarios, aniversario: k => aniversarios.push(k), conceito: k => conceitos.push(k)
  };
})();
