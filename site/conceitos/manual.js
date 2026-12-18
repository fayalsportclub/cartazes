FSC.conceito({
  id: 'manual', nome: 'Manual de instruções', resumo: 'Como montar uma bancada em quatro passos, sem peças a sobrar.',
  casa: ['Não são precisas ferramentas. Só voz.', 'Montagem recomendada: mais de duas pessoas.', 'Se sobrar lugar, falta alguém.'],
  fora: ['Não são precisas ferramentas. Só voz.', 'Também se monta em {campo}.', 'Montagem recomendada: carro cheio.'],
  desenhar(c, p) {
    const { COR, txt, par, caixa, foto, simbolo, Cap } = FSC;
    const inv = p.v % 2 === 1, fundo = inv ? COR.verde : COR.branco, tinta = inv ? COR.branco : COR.fundo, quadro = inv ? COR.fundo : COR.claro, y0 = p.topo, y1 = p.base;
    c.fillStyle = fundo; c.fillRect(0, 0, p.W, p.H);
    txt(c, 'BANCADA', 46, y0 + 150, { f: 'xc', t: 214, max: 800, cor: inv ? COR.branco : COR.verde }); simbolo(c, p, 956, y0 + 88, 176);
    const mi = txt(c, 'Manual de instruções.', 52, y0 + 212, { f: 'bd', t: 40, cor: inv ? COR.ouro : COR.verde }); txt(c, p.frase, 66 + mi.w, y0 + 212, { f: 'tx', t: 40, max: 962 - mi.w, cor: tinta });
    const gy = y0 + 246, gh = y1 - 258 - gy, e = 20, qw = (980 - e) / 2, qh = (gh - e) / 2;
    const Q = [[50, gy], [50 + qw + e, gy], [50, gy + qh + e], [50 + qw + e, gy + qh + e]];
    Q.forEach(([x, y], i) => {
      c.save(); caixa(c, x, y, qw, qh, 26); c.clip(); c.fillStyle = quadro; c.fillRect(x, y, qw, qh); if (i === 3) foto(c, p, x, y, qw, qh, { aperto: 1.4 });
      else { c.translate(x + qw / 2 + 24, y + qh / 2 + 8); const s = Math.min(qw / 480, qh / 370); c.scale(s, s); c.strokeStyle = tinta; c.fillStyle = tinta; c.lineWidth = 11; c.lineCap = c.lineJoin = 'round'; [passo1, passo2, passo3][i](); }
      c.restore(); c.fillStyle = inv ? COR.branco : COR.verde; c.beginPath(); c.arc(x + 54, y + 54, 36, 0, 7); c.fill(); txt(c, i + 1, x + 54, y + 73, { f: 'xc', t: 54, a: 'center', cor: inv ? COR.verde : COR.branco });
    });
    const a = y1 - 258, h = txt(c, p.t.hora, 1032, a + 184, { f: 'xc', t: 206, a: 'right', cor: inv ? COR.ouro : COR.verde }), mx = 984 - h.w - 36;
    txt(c, p.jogo, 48, a + 100, { f: 'xc', t: 88, max: mx, cor: tinta }); txt(c, Cap(p.t.longa), 50, a + 158, { f: 'bd', t: 44, max: mx, cor: tinta }); txt(c, p.campo, 50, a + 208, { f: 'tx', t: 38, max: mx, cor: tinta });
    txt(c, p.comp, 50, a + 258, { f: 'bd', t: 40, max: 980, cor: tinta });
    function L(...q) { c.beginPath(); q.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
    function cabeca(x, y, r = 34) { c.save(); c.fillStyle = fundo; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); c.restore(); }
    function passo1() { // levantar do sofá: cortado a vermelho
      caixa(c, -120, -20, 240, 110, 26); c.stroke(); caixa(c, -165, 24, 62, 96, 20); c.fillStyle = quadro; c.fill(); c.stroke(); caixa(c, 103, 24, 62, 96, 20); c.fill(); c.stroke(); L([-100, 74], [100, 74]);
      cabeca(0, -84); L([0, -50], [0, 46], [58, 52], [58, 112]); L([0, -20], [44, 14]);
      c.strokeStyle = COR.rubro; c.lineWidth = 20; L([-170, -110], [170, 130]); L([170, -110], [-170, 130]);
    }
    function passo2() { // vestir o cachecol
      cabeca(0, -96, 38); L([0, -56], [0, 50], [-44, 138]); L([0, 50], [44, 138]); L([0, -14], [-92, -84]); L([0, -14], [92, -84]);
      c.lineWidth = 34; c.strokeStyle = COR.folha; L([-138, -96], [-60, -44], [0, -34], [60, -44], [138, -96]); c.strokeStyle = COR.branco; c.lineWidth = 10; for (const s of [-1, 1]) { L([s * 112, -98], [s * 96, -54]); L([s * 74, -70], [s * 62, -28]); }
      c.strokeStyle = tinta; c.lineWidth = 8; L([-176, -10], [-206, -4]); L([176, -10], [206, -4]); L([-170, 30], [-194, 46]); L([170, 30], [194, 46]);
    }
    function passo3() { // ir ter à baliza
      c.save(); c.translate(-120, 12); cabeca(6, -90); L([4, -56], [-6, 34], [-50, 76], [-60, 126]); L([-6, 34], [44, 70], [32, 126]); L([2, -30], [48, 0], [78, -26]); L([2, -30], [-44, 2], [-66, 34]); c.restore();
      L([30, 138], [30, -60], [190, -60], [190, 138]); c.lineWidth = 4; for (let i = 1; i < 6; i++) L([30 + i * 26.6, -60], [30 + i * 26.6, 138]); for (let i = 1; i < 7; i++) L([30, -60 + i * 28], [190, -60 + i * 28]);
      c.lineWidth = 9; L([-220, 138], [220, 138]); c.fillStyle = COR.ouro; c.beginPath(); c.arc(-10, 118, 18, 0, 7); c.fill(); c.lineWidth = 7; c.stroke();
    }
  }
});
