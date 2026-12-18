FSC.conceito({
  id: 'placa', nome: 'Placa de estrada', resumo: 'Todos os caminhos vão dar ao jogo. O sofá não tem saída.',
  casa: ['Segue em frente até ouvires a bancada.', 'Na rotunda, qualquer saída serve.', 'Reduz a velocidade. Aumenta a voz.'],
  fora: ['Segue em frente até {campo}.', 'Leva companhia. Há lugar no carro.', 'Reduz a velocidade. Aumenta a voz.'],
  desenhar(c, p) {
    const { COR, txt, par, caixa, sombra, semSombra, foto, simbolo, Cap } = FSC;
    const alt = p.v % 2 === 1, y0 = p.topo, y1 = p.base, rec = p.foto?.recorte || !p.foto, sx = 50, sw = 980, sh = p.story ? 770 : 722, ceu = alt ? COR.verde : '#cfe9dc';
    const chapa = alt ? COR.branco : COR.verde, tin = alt ? COR.verde : COR.branco;
    c.fillStyle = ceu; c.fillRect(0, 0, p.W, p.H);
    const fy = y0 + sh - 60;
    // estrada
    const hy = y0 + sh + 70; c.fillStyle = alt ? COR.fundo : COR.folha; c.fillRect(0, hy, p.W, p.H - hy);
    c.fillStyle = alt ? '#00331f' : COR.fundo; c.beginPath(); c.moveTo(470, hy); c.lineTo(610, hy); c.lineTo(1240, p.H); c.lineTo(-160, p.H); c.fill();
    c.fillStyle = COR.branco; for (const [a, b] of [[.06, .14], [.24, .38], [.54, .78]]) { const Y = t => hy + (p.H - hy) * t, L = t => 6 + 26 * t; c.beginPath(); c.moveTo(540 - L(a), Y(a)); c.lineTo(540 + L(a), Y(a)); c.lineTo(540 + L(b), Y(b)); c.lineTo(540 - L(b), Y(b)); c.fill(); }
    if (!rec) foto(c, p, 0, fy, p.W, p.H - fy);
    if (rec) c.fillStyle = '#8ba89b', c.fillRect(170, y0 + sh - 10, 34, hy - y0 - sh + 70), c.fillRect(876, y0 + sh - 10, 34, hy - y0 - sh + 70);
    sombra(c, 40, 16, .35); caixa(c, sx, y0, sw, sh, 40); c.fillStyle = chapa; c.fill(); semSombra(c);
    caixa(c, sx + 16, y0 + 16, sw - 32, sh - 32, 28); c.strokeStyle = tin; c.lineWidth = 9; c.stroke();
    const seta = (x, y, s, g) => { c.save(); c.translate(x, y); c.rotate(g); c.scale(s, s); c.fillStyle = tin; c.beginPath(); c.moveTo(0, -60); c.lineTo(52, -4); c.lineTo(20, -4); c.lineTo(20, 60); c.lineTo(-20, 60); c.lineTo(-20, -4); c.lineTo(-52, -4); c.fill(); c.restore(); };
    const m = sx + 56, w = sw - 112, k = p.story ? 1.1 : 1;
    txt(c, p.comp, m, y0 + 88 * k, { f: 'bd', t: 44, max: w - 160, cor: tin }); simbolo(c, p, sx + sw - 96, y0 + 92 * k, 124);
    let y = y0 + 312 * k; seta(m + 62, y - 78, 1.3, 0);
    txt(c, 'BANCADA', m + 156, y, { f: 'xc', t: 226, max: w - 156, cor: tin });
    y += 66; txt(c, p.campo, m + 160, y, { f: 'bd', t: 48, max: w - 160, cor: tin });
    y += 34; c.fillStyle = tin; c.fillRect(sx + 16, y, sw - 32, 7);
    // linha do jogo
    const h = txt(c, p.t.hora, m + w, y + 152, { f: 'xc', t: 168, a: 'right', cor: alt ? COR.fundo : COR.ouro });
    txt(c, p.jogo, m, y + 92, { f: 'xc', t: 76, max: w - h.w - 36, cor: tin }); txt(c, Cap(p.t.longa), m, y + 146, { f: 'bd', t: 42, max: w - h.w - 36, cor: tin });
    y += 184; c.fillStyle = tin; c.fillRect(sx + 16, y, sw - 32, 7);
    const sc = y + (y0 + sh - 16 - y) / 2; seta(m + 46, sc, .62, -Math.PI / 2);
    const so = txt(c, 'Sofá', m + 120, sc + 22, { f: 'bd', t: 62, cor: tin }); c.strokeStyle = COR.rubro; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(m + 108, sc + 24); c.lineTo(m + 134 + so.w, sc - 24); c.stroke();
    caixa(c, m + w - 258, sc - 34, 258, 68, 12); c.fillStyle = COR.rubro; c.fill(); txt(c, 'Sem saída', m + w - 129, sc + 14, { f: 'bd', t: 42, a: 'center' });
    if (!p.foto) simbolo(c, p, 540, (y0 + sh + y1 - 70) / 2, y1 - y0 - sh - 130); else if (rec) foto(c, p, 180, y0 + sh - 20, 720, p.H - y0 - sh + 20, { aperto: 1.7, solto: true });
    const gy = y1 - 120, g = c.createLinearGradient(0, gy - 120, 0, gy + 80); g.addColorStop(0, 'rgba(0,74,50,0)'); g.addColorStop(1, 'rgba(0,74,50,.95)'); c.fillStyle = g; c.fillRect(0, gy - 120, p.W, p.H - gy + 120);
    par(c, p.frase, 540, y1 - 8, { f: 'bd', t: 56, a: 'center', max: 980, linhas: 1 });
  }
});
