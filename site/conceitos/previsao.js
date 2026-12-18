FSC.conceito({
  id: 'previsao', nome: 'Previsão do tempo', resumo: 'O boletim meteorológico da bancada: 100 % garantido.',
  casa: ['Vento forte, soprado da bancada.', 'Trovoada de palmas a partir das {hora}.', 'Aviso verde em toda a ilha.'],
  fora: ['Frente verde a chegar a {campo}.', 'Trovoada de palmas a partir das {hora}.', 'Vento verde, forte, vindo do Faial.'],
  desenhar(c, p) {
    const { COR, txt, par, caixa, sombra, semSombra, foto, simbolo, Cap } = FSC;
    const claro = p.v % 2 === 1, y0 = p.topo, y1 = p.base, opaca = p.foto && !p.foto.recorte;
    const g = c.createLinearGradient(0, 0, 0, p.H); if (claro) { g.addColorStop(0, COR.branco); g.addColorStop(1, '#b9e0cd'); } else { g.addColorStop(0, COR.fundo); g.addColorStop(1, COR.folha); }
    c.fillStyle = g; c.fillRect(0, 0, p.W, p.H);
    const cy = y1 - 452, cab = claro && !opaca ? COR.fundo : COR.branco, num = claro && !opaca ? COR.verde : COR.branco;
    if (opaca) { // fotografia inteira, com o número à frente
      const larg = p.story ? 992 : 640, by = cy - 92, T = y0 + 40;
      c.save(); c.beginPath(); c.rect(0, 0, p.W, cy + 20); c.clip(); foto(c, p, 0, T, p.W, cy + 20 - T); c.restore();
      c.fillStyle = COR.fundo; c.fillRect(0, 0, p.W, T + 1); const s = c.createLinearGradient(0, T, 0, y0 + 250); s.addColorStop(0, 'rgba(0,74,50,1)'); s.addColorStop(.5, 'rgba(0,74,50,.6)'); s.addColorStop(1, 'rgba(0,74,50,0)'); c.fillStyle = s; c.fillRect(0, T, p.W, y0 + 250 - T);
      fundoTexto(); sombra(c, 40, 8, .45); txt(c, '100%', 44, by, { f: 'xc', t: 500, encher: larg }); semSombra(c);
    } else { // a pessoa sem fundo à frente do número
      const a = txt(c, '100%', 44, 0, { f: 'xc', t: 500, encher: 992, medir: 1 }), by = y0 + 206 + a.t * .7;
      txt(c, '100%', 40, by, { f: 'xc', t: 500, encher: 992, cor: num });
      if (p.foto) foto(c, p, 90, y0 + 290, 900, cy + 40 - y0 - 290, { aperto: 1.12, solto: true });
      fundoTexto();
    }
    simbolo(c, p, 962, y0 + 80, 164);
    txt(c, p.campo, 52, y0 + 48, { f: 'bd', t: 56, max: 800, cor: cab });
    txt(c, Cap(p.t.longa), 52, y0 + 104, { f: 'tx', t: 42, max: 800, cor: cab });
    txt(c, p.comp, 52, y0 + 156, { f: 'tx', t: 38, max: 800, cor: cab });
    function fundoTexto() { const q = c.createLinearGradient(0, cy - 190, 0, cy + 10), qf = claro ? '0,121,79' : '0,74,50'; q.addColorStop(0, `rgba(${qf},0)`); q.addColorStop(1, `rgba(${qf},.95)`); c.fillStyle = q; c.fillRect(0, cy - 190, p.W, 200); c.fillStyle = `rgb(${qf})`; c.fillRect(0, cy + 8, p.W, p.H - cy); }
    txt(c, 'de probabilidade de bancada cheia', 540, cy - 14, { f: 'bd', t: 60, a: 'center', max: 976 });
    // hora a hora
    caixa(c, 40, cy + 26, 1000, 224, 36); c.fillStyle = COR.branco; c.fill();
    const h0 = parseInt(p.t.hora, 10), mm = p.t.hora.slice(-2), cols = [[-2, 'A caminho'], [-1, 'A aquecer'], [0, 'Apito'], [1, 'A empurrar'], [2, 'Sem voz']];
    cols.forEach(([d, l], i) => {
      const x = 40 + 100 + i * 200, ag = d === 0, y = cy + 26; if (ag) { caixa(c, x - 100, y - 14, 200, 252, 32); c.fillStyle = COR.ouro; c.fill(); }
      txt(c, `${(h0 + d + 24) % 24}h${mm}`, x, y + 56, { f: ag ? 'xc' : 'bd', t: ag ? 60 : 36, a: 'center', cor: COR.fundo }); icone(i, x, y + 118);
      txt(c, l, x, y + 200, { f: ag ? 'bd' : 'tx', t: 31, a: 'center', max: 182, cor: COR.fundo });
    });
    txt(c, p.jogo, 48, cy + 356, { f: 'xc', t: 100, max: 984 });
    par(c, p.frase, 52, cy + 418, { f: 'tx', t: 42, max: 976, linhas: 1 });
    function icone(i, x, y) {
      c.save(); c.translate(x, y); c.fillStyle = COR.verde; c.strokeStyle = COR.verde; c.lineWidth = 8; c.lineCap = 'round';
      const nuvem = () => { c.beginPath(); c.arc(-20, 4, 18, 0, 7); c.arc(4, -8, 24, 0, 7); c.arc(28, 6, 16, 0, 7); c.rect(-20, 2, 48, 20); c.fill(); };
      const sol = (a, b, r) => { c.fillStyle = COR.ouro; c.strokeStyle = COR.ouro; c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); for (let k = 0; k < 8; k++) { const t = k * Math.PI / 4; c.beginPath(); c.moveTo(a + Math.cos(t) * (r + 9), b + Math.sin(t) * (r + 9)); c.lineTo(a + Math.cos(t) * (r + 16), b + Math.sin(t) * (r + 16)); c.stroke(); } c.fillStyle = c.strokeStyle = COR.verde; };
      if (i === 0) sol(0, 2, 20); if (i === 1) { sol(16, -10, 15); nuvem(); }
      if (i === 2) { c.strokeStyle = COR.fundo; c.fillStyle = COR.fundo; c.beginPath(); c.arc(-8, 8, 24, 0, 7); c.fill(); c.fillRect(-8, -16, 50, 18); c.fillStyle = COR.ouro; c.beginPath(); c.arc(-8, 8, 9, 0, 7); c.fill(); }
      if (i === 3) for (let k = -1; k < 2; k++) { c.beginPath(); c.moveTo(-34, k * 18); c.lineTo(14 + k * 6, k * 18); c.arc(14 + k * 6, k * 18 - 9, 9, Math.PI / 2, -Math.PI * .9, true); c.stroke(); }
      if (i === 4) { nuvem(); c.fillStyle = COR.ouro; c.beginPath(); c.moveTo(8, 12); c.lineTo(-10, 36); c.lineTo(2, 36); c.lineTo(-4, 54); c.lineTo(20, 28); c.lineTo(8, 28); c.lineTo(16, 12); c.fill(); }
      c.restore();
    }
  }
});
