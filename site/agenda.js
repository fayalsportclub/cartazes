/* Fim de semana: competição (iniciados para cima) e formação (até infantis, com a AlagoaFut), cada uma com agenda e resultados.
   A lista é do clube, não do aparelho: quem faz a agenda na quinta e quem põe os resultados no domingo podem ser pessoas diferentes. */
window.Agenda = (() => {
  const $ = i => document.getElementById(i), el = (t, o = {}, ...f) => { const e = Object.assign(document.createElement(t), o); e.append(...f); return e; };
  const NOVOS = ['Infantis', 'Benjamins', 'Traquinas', 'Petizes'], novo = j => NOVOS.includes(j.escalao), doCartaz = m => G.jogos.filter(j => novo(j) === eNovo(m));
  const eNovo = m => m === 'novos' || m === 'novosres', eRes = m => m === 'resultados' || m === 'novosres', juntar2 = (n, r) => n ? (r ? 'novosres' : 'novos') : r ? 'resultados' : 'agenda';
  const MAX = 10, NOVA = () => ({ jogos: [], patros: {} }), C = () => window.Cartazes, num = x => /^\d+$/.test(x || '');
  let G = NOVA(), cfg = { escaloes: [], clubes: {}, casa: '' }, aberto = null, tempo = 0, pendente = false, vista = 'agenda';
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, hoje = () => iso(new Date());
  const sabado = () => { const d = new Date(); d.setDate(d.getDate() + (d.getDay() === 0 ? 0 : 6 - d.getDay())); return iso(d); };
  const ordenar = () => G.jogos.sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora)), equipas = j => FSC.equipasDe(j);

  // ---------- guardar no clube ----------
  function ler(v) {
    let d; try { d = JSON.parse(v || 'null'); } catch { d = null; }
    const j = Array.isArray(d?.jogos) ? d.jogos : []; if (!j.length) return NOVA();
    const velho = new Date(); velho.setDate(velho.getDate() - 7); if (j.every(x => x.data < iso(velho))) return NOVA(); // fim de semana passado há mais de uma semana: começa outro
    return { jogos: j, patros: d.patros || {} };
  }
  async function gravar() {
    clearTimeout(tempo); if (!pendente) return; pendente = false;
    try { await Sessao.ligacao('agenda', { valor: JSON.stringify(G) }); } catch (e) { pendente = true; if (e.estado !== 401) avisar(`A agenda não ficou guardada. ${e.message}`); }
  }
  const mudou = estrutura => { pendente = true; clearTimeout(tempo); tempo = setTimeout(gravar, 900); $('erro-semana').hidden = true; if (estrutura) { lista(); window.Patrocinadores?.mostrar(); } C()?.redesenhar(); };
  addEventListener('visibilitychange', () => { if (document.hidden) gravar(); });
  async function atualizar() { // outra pessoa pode ter mexido entretanto
    if (pendente) return; let r; try { r = await Sessao.ligacao('agenda'); } catch { return; }
    if (pendente || typeof r.valor !== 'string') return; const n = ler(r.valor); if (JSON.stringify(n) === JSON.stringify(G)) return; G = n; aberto = null; lista(); window.Patrocinadores?.mostrar(); C()?.redesenhar();
  }

  // ---------- formulário ----------
  let conta = 0;
  function campo(rotulo, e) { const id = `ag-${++conta}`; e.id = id; return el('div', {}, el('label', { htmlFor: id, textContent: rotulo }), e); }
  function entrada(j, k, o = {}) { const e = el('input', { value: j[k] || '', autocomplete: 'off', ...o }); if (o.lista) e.setAttribute('list', o.lista); return e; }
  const resumo = j => `${FSC.Cap(FSC.data(j.data).curto)} ${FSC.data(j.data).num}, ${FSC.data(j.data, j.hora).hora}. ${equipas(j).join(' × ')}`;
  function cartaoJogo(j) {
    const s1 = el('strong', { textContent: j.escalao }), s2 = el('span', { textContent: resumo(j) }), d = el('details', { className: 'jogo', open: aberto === j }, el('summary', {}, el('span', {}, s1, s2)));
    const rever = () => { s1.textContent = j.escalao; s2.textContent = resumo(j); }, auto = () => j.casa ? cfg.casa : cfg.clubes[j.adversario] || '';
    d.ontoggle = () => { if (d.open) { aberto = j; document.querySelectorAll('#jogos-semana details[open]').forEach(x => { if (x !== d) x.open = false; }); } else if (aberto === j) aberto = null; };
    const e = el('select'); e.append(...[...new Set([...(novo(j) ? NOVOS : [...cfg.escaloes.filter(x => !NOVOS.includes(x)), 'Basquetebol', 'Voleibol']), j.escalao])].map(x => new Option(x, x))); e.value = j.escalao; e.onchange = () => { j.escalao = e.value; rever(); mudou(); window.Patrocinadores?.mostrar(); };
    const local = el('div', { className: 'seg local' }, ...[['Em casa', true], ['Fora', false]].map(([t, v]) => { const b = el('button', { type: 'button', textContent: t }); b.setAttribute('aria-pressed', j.casa === v); b.onclick = () => { if (j.casa === v) return; const livre = !j.campo || j.campo === auto(); j.casa = v; if (livre) cp.value = j.campo = auto(); [...local.children].forEach(x => x.setAttribute('aria-pressed', x === b)); rever(); mudou(); }; return b; })); local.setAttribute('role', 'group'); local.setAttribute('aria-label', 'Local');
    const adv = entrada(j, 'adversario', { lista: 'clubes', maxLength: 60, placeholder: 'Ex.: FC Flamengos' }), cp = entrada(j, 'campo', { lista: 'campos', maxLength: 60 }), dt = entrada(j, 'data', { type: 'date' }), hr = entrada(j, 'hora', { type: 'time' });
    adv.oninput = () => { const livre = !j.casa && (!j.campo || j.campo === auto()); j.adversario = adv.value.trimStart(); if (livre) cp.value = j.campo = auto(); adv.removeAttribute('aria-invalid'); rever(); mudou(); };
    cp.oninput = () => { j.campo = cp.value.trimStart(); mudou(); }; dt.oninput = () => { if (!dt.value) return; j.data = dt.value; rever(); mudou(); }; hr.oninput = () => { if (!hr.value) return; j.hora = hr.value; rever(); mudou(); };
    const pr = entrada(j, 'competicao', { lista: 'competicoes', maxLength: 60, placeholder: 'Ex.: Taça AFH, 3.ª jornada' }); pr.oninput = () => { j.competicao = pr.value.trimStart(); mudou(); };
    const ns = el('select'); ns.append(new Option('Fayal SC', ''), new Option('Fayal SC A', 'A'), new Option('Fayal SC B', 'B')); ns.value = j.nossa || ''; ns.onchange = () => { j.nossa = ns.value; rever(); mudou(); };
    const so = el('button', { type: 'button', className: 'leve', textContent: 'Cartaz só deste jogo' }); so.onclick = () => { gravar(); C().jogo({ escalao: j.escalao, casa: j.casa, adversario: j.adversario, data: j.data, hora: j.hora, campo: j.campo, golos: j.golos || '', golosAdv: j.golosAdv || '', nota: j.nota || '', referencia: '', ...(j.competicao ? { competicao: j.competicao } : {}) }); };
    const ap = el('button', { type: 'button', className: 'leve apagar', textContent: 'Tirar' }); ap.setAttribute('aria-label', `Tirar o jogo de ${j.escalao}`); ap.onclick = () => { G.jogos = G.jogos.filter(x => x !== j); aberto = null; mudou(true); $('mais-jogo').focus(); };
    d.append(el('div', { className: 'par' }, campo('Escalão', e), campo('A nossa equipa', ns)), campo('Prova', pr), local, campo('Adversário', adv), el('div', { className: 'par' }, campo('Data', dt), campo('Hora', hr)), campo('Campo', cp), el('div', { className: 'linha' }, so, ap)); d.jogo = j; return d;
  }
  function cartaoResultado(j) {
    const g = k => { const e = entrada(j, k, { inputMode: 'numeric', maxLength: 3 }); e.oninput = () => { e.value = j[k] = e.value.replace(/\D/g, ''); regra(); mudou(); }; return e; }, av = el('p', { className: 'dica', hidden: true, textContent: 'Mais de 10 golos de diferença: o cartaz mostra só V em quem venceu e D em quem perdeu.' }), regra = () => av.hidden = !FSC.goleada(j), nt = entrada(j, 'nota', { maxLength: 24, placeholder: 'Ex.: Adiado' }); nt.oninput = () => { j.nota = nt.value.trimStart(); mudou(); };
    const [a, b] = equipas(j), d = el('div', { className: 'jogo' }, el('strong', { textContent: `${j.escalao}, ${FSC.data(j.data).dia}` }), el('div', { className: 'par' }, campo(a, g(j.casa ? 'golos' : 'golosAdv')), campo(b, g(j.casa ? 'golosAdv' : 'golos'))), av, campo('Nota, se não houve resultado', nt)); regra(); d.jogo = j; return d;
  }
  function lista() {
    ordenar(); const res = eRes(vista), mn = eNovo(vista), l = doCartaz(vista); $('jogos-semana').replaceChildren(...l.map(res ? cartaoResultado : cartaoJogo));
    $('nota-semana').textContent = !l.length ? (res ? 'Ainda não há jogos. Acrescenta-os primeiro na Agenda.' : mn ? 'Acrescenta os jogos de infantis, benjamins, traquinas e petizes. Ficam guardados para todos os utilizadores e servem depois para os resultados.' : 'Acrescenta os jogos de iniciados para cima. Ficam guardados para todos os utilizadores e servem depois para os resultados.') : res ? 'Os jogos vêm da Agenda. Preenche só os resultados.' : l.length >= MAX ? `Já tens ${MAX} jogos, o máximo para se ler bem.` : mn && l.length === 1 ? 'Com um só jogo, fica melhor um cartaz próprio: abre o jogo e toca em «Cartaz só deste jogo».' : '';
    $('mais-jogo').hidden = res || l.length >= MAX; $('limpar-semana').hidden = !G.jogos.length;
    const j = C()?.jogoAtual(); $('juntar-jogo').hidden = res || l.length >= MAX || !j?.adversario || novo(j) !== mn || G.jogos.some(x => x.escalao === j.escalao && x.data === j.data && x.adversario === j.adversario); if (j?.adversario) $('juntar-jogo').textContent = `Juntar ${j.escalao} × ${j.adversario}`;
  }
  const juntar = j => { G.jogos.push(j); aberto = j; mudou(true); const d = [...$('jogos-semana').children].find(x => x.jogo === j); d?.scrollIntoView({ block: 'nearest' }); return d; };
  $('mais-jogo').onclick = () => { const l = doCartaz(vista), u = aberto || l.at(-1) || G.jogos.at(-1), usados = l.map(x => x.escalao), op = cfg.escaloes.filter(x => NOVOS.includes(x) === eNovo(vista)), e = op.find(x => !usados.includes(x)) || op[0]; juntar({ escalao: e, casa: true, adversario: '', data: u?.data || sabado(), hora: u?.hora || '15:00', campo: cfg.casa, competicao: '', nossa: '', golos: '', golosAdv: '', nota: '' })?.querySelector('select').focus({ preventScroll: true }); };
  $('juntar-jogo').onclick = () => { const j = C().jogoAtual(); juntar({ escalao: j.escalao, casa: j.casa, adversario: j.adversario, data: j.data, hora: j.hora, campo: j.campo || '', competicao: j.competicao || '', nossa: '', golos: j.golos || '', golosAdv: j.golosAdv || '', nota: '' }); aberto = null; lista(); };
  document.querySelectorAll('[data-grupo]').forEach(b => b.onclick = () => C().momento(juntar2(b.dataset.grupo === 'novos', eRes(vista))));
  document.querySelectorAll('[data-tipo]').forEach(b => b.onclick = () => C().momento(juntar2(eNovo(vista), b.dataset.tipo === 'res')));
  let certeza = 0; $('limpar-semana').onclick = e => { const b = e.target; if (!certeza) { b.textContent = 'Apagar os jogos dos dois cartazes?'; certeza = setTimeout(() => { certeza = 0; b.textContent = 'Novo fim de semana'; }, 5000); return; } clearTimeout(certeza); certeza = 0; b.textContent = 'Novo fim de semana'; G = NOVA(); aberto = null; mudou(true); if (eRes(vista)) C().momento(juntar2(eNovo(vista), false), true); };

  /* Só deixa guardar ou enviar com os jogos completos. */
  function falta() {
    const diz = (t, j, k) => { $('erro-semana').textContent = t; $('erro-semana').hidden = false; if (j) { aberto = j; lista(); const d = [...$('jogos-semana').children].find(x => x.jogo === j), i = d?.querySelector(k); i?.setAttribute('aria-invalid', 'true'); i?.focus({ preventScroll: true }); d?.scrollIntoView({ block: 'center' }); } else $('erro-semana').scrollIntoView({ block: 'center' }); return true; };
    const l = doCartaz(vista); if (!l.length) return diz(eNovo(vista) ? 'Ainda não há jogos da formação.' : 'Ainda não há jogos na agenda.');
    const s = l.find(j => !j.adversario.trim()); if (s) { if (eRes(vista)) return diz(`Falta o adversário do jogo de ${s.escalao}. Corrige-o na Agenda.`); return diz(`Falta o adversário do jogo de ${s.escalao}.`, s, 'input[list=clubes]'); }
    if (eRes(vista)) {
      const r = l.find(j => !(num(j.golos) && num(j.golosAdv)) && !j.nota?.trim()); if (r) return diz(`Falta o resultado do jogo de ${r.escalao}. Se não houve, escreve uma nota, por exemplo «Adiado».`, r, 'input');
      const f = l.find(j => j.data > hoje() && !j.nota?.trim()); if (f) return diz(`O jogo de ${f.escalao} ainda não se jogou. Confirma a data na Agenda.`);
    }
    return false;
  }
  function legenda(a) {
    const l = a.dados.jogos, bola = e => /basquet/i.test(e) ? '🏀' : /v[oó]lei/i.test(e) ? '🏐' : '⚽', apoio = (n => n ? `\n\n🤝 Com o apoio de ${n}` : '')(Patrocinadores.nomes(a.dados.patrocinadores)), res = eRes(a.conceito), nv = eNovo(a.conceito), fds = FSC.fimDeSemana(l);
    const linha = j => { const [x, y] = equipas(j), g = num(j.golos) && num(j.golosAdv), [m, n] = j.casa ? [j.golos, j.golosAdv] : [j.golosAdv, j.golos]; const so = FSC.goleada(j); return res ? `${bola(j.escalao)} ${j.escalao}: ${so ? `${x} × ${y}, vitória do ${j.casa === so > 0 ? x : y}` : g ? `${x} ${+m}–${+n} ${y}` : `${x} × ${y}`}${j.nota?.trim() ? ` (${j.nota.trim().toLowerCase()})` : ''}` : `${bola(j.escalao)} ${FSC.data(j.data, j.hora).hora}, ${j.escalao}: ${x} × ${y}${j.campo ? ` (${j.campo})` : ''}`; };
    return `${nv && res ? `Resultados da formação do Fayal e da AlagoaFut.` : nv ? `A formação do Fayal e a AlagoaFut ${fds ? 'jogam este fim de semana' : 'vão a jogo'}. Aparece para apoiar.` : res ? (fds ? 'Resultados do fim de semana.' : 'Os nossos resultados.') : fds ? 'Este fim de semana há Fayal. Escolhe o jogo e aparece.' : 'Os próximos jogos do Fayal. Escolhe o jogo e aparece.'}${[...new Set(l.map(j => j.data))].map(d => `\n\n📅 ${FSC.Cap(FSC.data(d).longa)}\n${l.filter(j => j.data === d).map(linha).join('\n')}`).join('')}${apoio}\n\n#FayalSportClub #CrerEQuerer`;
  }
  return {
    e: m => ['agenda', 'resultados', 'novos', 'novosres'].includes(m), preparar: o => Object.assign(cfg, o), falta, legenda, gravar,
    entrar(v) { G = ler(v); pendente = false; aberto = null; },
    mostrar(m) { const nova = m !== vista || !$('jogos-semana').children.length; vista = m; $('erro-semana').hidden = true; if (nova) aberto = null; document.querySelectorAll('[data-grupo]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.grupo === 'novos') === eNovo(m))); document.querySelectorAll('[data-tipo]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.tipo === 'res') === eRes(m))); lista(); }, atualizar,
    /* Abre no grupo que tem jogos (a competição, se houver nos dois). Depois de começar o primeiro jogo, abre nos resultados. */
    inicial: () => { const nv = !doCartaz('agenda').length && !!doCartaz('novos').length, j = doCartaz(nv ? 'novos' : 'agenda').sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora))[0], d = new Date(); return juntar2(nv, !!j && `${j.data}${j.hora}` < `${iso(d)}${d.toTimeString().slice(0, 5)}`); },
    dados: () => { ordenar(); const l = JSON.parse(JSON.stringify(doCartaz(C()?.momento()))); return { data: l[0]?.data || sabado(), hora: '', escalao: '', adversario: 'Fim de semana', competicao: '', campo: '', casa: true, jogos: l }; },
    escaloes: () => [...new Set(doCartaz(C()?.momento()).map(j => j.escalao))],
    patros(m, l) { if (l) { G.patros = { ...G.patros, [m]: l }; mudou(); } return G.patros[m]; },
    titulo: a => `${{ resultados: 'Resultados', novos: 'Agenda da formação', novosres: 'Resultados da formação' }[a.conceito] || 'Agenda'}: ${FSC.intervalo(a.dados.jogos)}`,
    envio: d => ({ jogos: d.jogos.map(j => ({ escalao: j.escalao, adversario: j.adversario, prova: j.competicao || '', equipa: j.nossa || '', data: j.data, hora: j.hora, campo: j.campo, emCasa: j.casa })) })
  };
})();
