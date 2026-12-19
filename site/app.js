{
  const $ = i => document.getElementById(i);
  const CHAVE = 'fsc-cartazes-v1';
  const CLUBES = { 'FC Flamengos': 'Campo do Vale', 'Vitória FC': 'Campo do Vitória', 'Angústias Atlético Clube': '', 'GD Cedrense': '', 'GD Salão': '', 'FC da Madalena': 'Municipal da Madalena', 'CD Lajense': '', 'Boavista SC (São Mateus)': '', 'Prainha FC': '' };
  const MOTIVOS = ['Não tem graça', 'É confuso', 'É feio', 'Não é o Fayal'];
  const ESCALOES = ['Seniores masculinos', 'Seniores femininos', 'Juniores', 'Juvenis', 'Iniciados', 'Infantis', 'Benjamins', 'Traquinas', 'Petizes'];
  const CASA = 'Estádio da Alagoa';
  const CONTA_DESDE = '2026-12-25'; // até aqui foram testes: não marca conceitos como usados (igual na função "cartazes")
  const PICO = /\b(pico|madalena|laje(s|nse)|sao roque|santo amaro|prainha|sao mateus|candelaria|piedade|ribeirense|boavista (sc|sport)|vitoria (fc|futebol clube))\b|campo do vitoria|^vitoria$/;
  const FORA_DO_PICO = /pico da pedra|lajes das flores|guimaraes|setubal|praia da vitoria|graciosa/;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const proximoDomingo = () => { const d = new Date(); d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7)); return iso(d); };

  /* No aparelho fica só o rascunho do último jogo. Tudo o resto está na base de dados do clube. */
  const guarda = {
    ler() { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { return {}; } },
    gravar() { try { localStorage.setItem(CHAVE, JSON.stringify({ dados: E.jogo })); } catch { /* sem armazenamento, a app funciona na mesma */ } }
  };
  const lido = guarda.ler();
  const E = {
    modo: 'jogo', layout: null, aniv: { nome: '', papel: '', idade: '', data: iso(new Date()), casa: true },
    jogo: { escalao: lido.dados?.equipa === 'f' ? ESCALOES[1] : ESCALOES[0], casa: true, adversario: '', competicao: 'Campeonato AFH', data: proximoDomingo(), hora: '15:00', campo: CASA, ...lido.dados },
    planteis: {}, banco: {}, orientacoes: '', eu: null,
    fotos: {}, get dados() { return this.modo === 'aniv' ? this.aniv : Agenda.e(this.momento) ? Agenda.dados() : this.jogo; }, get foto() { return this.fotos[this.modo] || null; }, set foto(v) { this.fotos[this.modo] = v; },
    simbolo: null, formato: 'post', propostas: [], sel: 0
  };
  const aniv = () => E.modo === 'aniv';
  /* Um jogo com data passada abre já no resultado, durante uma semana. Depois disso, começa-se outro. */
  const haDias = s => Math.round((new Date(iso(new Date())) - new Date(s)) / 864e5);
  const LIMPAR = { golos: '', golosAdv: '', marcadores: '', nota: '', onze: '', suplentes: '', patros: null };
  E.momento = 'anuncio'; let jogado = null;
  if (haDias(E.jogo.data) > 0) { if (E.jogo.adversario && haDias(E.jogo.data) <= 7) E.momento = 'resultado'; else Object.assign(E.jogo, LIMPAR, { data: proximoDomingo() }); }
  const semana = () => !aniv() && Agenda.e(E.momento); Agenda.preparar({ escaloes: ESCALOES, clubes: CLUBES, casa: CASA });
  const fixo = () => !aniv() && E.momento !== 'anuncio';
  const ficha = id => E.banco[id] ||= {};
  /* Conceitos da atualização semanal trazem proposta: 'AAAA-MM-DD' e só contam depois de aprovados.
     Com substitui: 'id', tiram esse conceito do banco se ele já tiver sido usado. */
  const aprovado = k => !ficha(k.id).apagado && (!k.proposta || ficha(k.id).aprovado);
  /* Os da linha fotográfica (linha: 'foto') ficam sempre no banco: o que muda é a foto. Há sempre um nas três propostas. */
  const substituido = k => k.linha !== 'foto' && !k.permanente && !!ficha(k.id).usos?.length && FSC.conceitos.some(n => n.substitui === k.id && aprovado(n));
  const vivos = () => FSC.conceitos.filter(k => aprovado(k) && !substituido(k));
  const porAprovar = () => FSC.conceitos.filter(k => k.proposta && !ficha(k.id).aprovado && !ficha(k.id).apagado);
  const noPico = d => {
    if (d.casa) return false; if (typeof d.pico === 'boolean') return d.pico;
    const s = [d.campo, d.adversario].map(x => (x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()); return s.some(x => PICO.test(x)) && !s.some(x => FORA_DO_PICO.test(x));
  };
  const serve = k => (!k.soSeniores || E.dados.escalao.startsWith('Seniores')) && (!k.soPico || noPico(E.jogo));
  const con = id => [...FSC.conceitos, ...FSC.aniversarios, ...FSC.fixos].find(k => k.id === id);

  const enviar = async (acao, dados) => { try { await Sessao.pedir(acao, dados); return true; } catch (e) { if (e.estado !== 401) avisar(e.message); return false; } };
  const admin = () => E.eu?.papel === 'admin';

  // ---------- propostas ----------
  function propor() {
    if (aniv()) {
      const l = FSC.aniversarios.filter(k => !E.layout || k.id === E.layout), antes = E.propostas.find(p => p.mensagem !== undefined);
      E.propostas = (l.length ? l : FSC.aniversarios).map(k => ({ id: k.id, v: 0, n: antes?.n || 0, texto: antes?.texto ?? null, mensagem: 1 })); E.sel = 0; $('aviso').textContent = ''; montar(); return;
    }
    if (fixo()) { const v = E.propostas.find(p => p.fixo)?.v || 0; E.propostas = [{ id: E.momento, v, n: 0, texto: null, fixo: 1 }]; E.sel = 0; $('aviso').textContent = ''; montar(); return; }
    const antes = new Set(E.propostas.map(p => p.id));
    const peso = k => (ficha(k.id).usos?.length ? 4 + ficha(k.id).usos.length : 0) + (antes.has(k.id) ? 2 : 0) - (ficha(k.id).gosto ? .3 : 0) + Math.random();
    const ord = vivos().filter(serve).map(k => [peso(k), k]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    // no Pico, primeiro duas propostas da ilha; depois vai alternando, para não repetir
    const ilha = ord.filter(k => k.soPico).slice(0, [...antes].some(i => con(i)?.soPico) ? 1 : 2), sempre = ord.filter(k => k.linha === 'foto').slice(0, 1), outros = ord.filter(k => !sempre.includes(k));
    E.propostas = [...sempre, ...ilha, ...outros.filter(k => !k.soPico), ...outros.filter(k => k.soPico && !ilha.includes(k))].slice(0, 3)
      .map(k => ({ id: k.id, v: Math.random() < .5 ? 0 : 1, n: Math.floor(Math.random() * 3), texto: null }));
    E.sel = 0; $('aviso').textContent = ''; montar();
  }
  const fraseDe = p => p.texto ?? FSC.frases(con(p.id), E.dados)[p.n % 3];
  function montar() {
    const z = $('propostas'); z.replaceChildren(); z.classList.toggle('so', E.propostas.length === 1);
    $('outras').hidden = aniv() || fixo(); $('cores').hidden = aniv() || semana(); $('zona-frase').hidden = fixo(); $('mudar-layout').hidden = !(aniv() && E.layout && admin()); $('fixar').hidden = !(aniv() && !E.layout && admin()); $('mesa').hidden = !E.propostas.length;
    if (!E.propostas.length) {
      const d = document.createElement('div'); d.className = 'vazio';
      d.innerHTML = '<h2>Não há conceitos no banco</h2><p>Recupera um dos que apagaste para voltares a criar cartazes.</p><button type="button" class="forte">Ver apagados</button>';
      d.querySelector('button').onclick = () => ver('conceitos'); z.append(d); return;
    }
    E.propostas.forEach((p, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'prop';
      const c = document.createElement('canvas'); b.append(c); p.canvas = c;
      const usos = aniv() || p.fixo ? null : ficha(p.id).usos;
      if (usos?.length) { const s = document.createElement('span'); s.textContent = 'Já usado'; b.append(s); }
      b.onclick = () => { escolher(i); if (innerWidth <= 900) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); };
      z.append(b);
    });
    escolher(0); desenhar(); z.scrollLeft = 0;
  }
  function escolher(i) {
    E.sel = i;
    [...$('propostas').children].forEach((b, n) => { b.setAttribute('aria-pressed', n === i); b.setAttribute('aria-label', `Cartaz ${con(E.propostas[n].id).nome}`); });
    mesa();
  }
  function mesa() { const p = E.propostas[E.sel]; if (!p) return; $('qual').textContent = `do cartaz ${con(p.id).nome}`; if (document.activeElement !== $('frase')) $('frase').value = fraseDe(p); }
  let pedido = 0;
  function desenhar() {
    cancelAnimationFrame(pedido);
    pedido = requestAnimationFrame(() => {
      document.documentElement.style.setProperty('--r', E.formato === 'story' ? 1080 / 1920 : 1080 / 1350);
      for (const p of E.propostas) pintar(p.canvas, p, .75);
      mesa();
    });
  }
  const pintar = (c, p, escala) => FSC.render(c, con(p.id), { dados: E.dados, foto: E.foto, simbolo: E.simbolo, frase: fraseDe(p), variante: p.v, formato: E.formato, escala, patrocinadores: patros(E.dados) });
  const patros = d => aniv() ? [] : window.Patrocinadores?.imagens(Patrocinadores.doJogo()) || [];

  let t = 0;
  $('propostas').addEventListener('scroll', () => {
    if (innerWidth > 900) return; clearTimeout(t);
    t = setTimeout(() => {
      const z = $('propostas'), m = z.getBoundingClientRect(), meio = m.left + m.width / 2; let k = 0, d = 1e9;
      [...z.children].forEach((b, i) => { const r = b.getBoundingClientRect(), q = Math.abs(r.left + r.width / 2 - meio); if (q < d) { d = q; k = i; } });
      if (k !== E.sel && E.propostas[k]) escolher(k);
    }, 90);
  });
  $('outras').onclick = propor;
  $('fixar').onclick = async () => { const l = E.propostas[E.sel].id; if (!await enviar('layout', { valor: l })) return; E.layout = l; propor(); $('aviso').textContent = `O layout ${con(E.layout).nome} fica para todos os aniversários. Podes trocar em Mudar layout.`; };
  $('mudar-layout').onclick = async () => { if (!await enviar('layout', { valor: '' })) return; E.layout = null; propor(); };
  $('cores').onclick = () => { E.propostas[E.sel].v++; desenhar(); };
  $('outra-frase').onclick = () => { const p = E.propostas[E.sel]; p.texto = null; p.n++; $('frase').value = fraseDe(p); desenhar(); };
  $('frase').oninput = e => { E.propostas[E.sel].texto = e.target.value || null; desenhar(); };
  $('frase').onblur = mesa;
  document.querySelectorAll('[data-formato]').forEach(b => b.onclick = () => {
    E.formato = b.dataset.formato; document.querySelectorAll('[data-formato]').forEach(x => x.setAttribute('aria-pressed', x === b)); desenhar();
  });

  // ---------- ficha do jogo ----------
  const garantirEscalao = v => { if (v && ![...$('escalao').options].some(o => o.value === v)) $('escalao').append(new Option(v, v)); };
  const EXTRA = ['golos', 'golosAdv', 'marcadores', 'nota', 'onze', 'suplentes', 'treinador', 'tatica'];
  const futebol = () => !/basquet|v[oó]lei/i.test(E.jogo.escalao), permite = m => m !== 'onze' || futebol();
  const quantos = () => FSC.quantos(E.jogo.tatica), sistemaBase = () => { const e = E.jogo.escalao; return /feminin|infantis/i.test(e) ? '3-3-2 (futebol 9)' : /benjamins/i.test(e) ? '3-2-1 (futebol 7)' : /traquinas|petizes/i.test(e) ? '1-2-1 (futebol 5)' : FSC.TATICAS[0]; }; // seniores femininas, infantis e benjamins como no registo de equipas do Score
  function mostrarMomento() {
    const m = E.momento, s = FSC.seniores(E.jogo), sem = Agenda.e(m);
    $('f-semana').hidden = !sem; $('f-jogo').hidden = sem; document.querySelectorAll('[data-ambito]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.ambito === 'semana') === sem)); if (sem) Agenda.mostrar(m);
    document.querySelectorAll('[data-momento]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.momento === m); b.disabled = !permite(b.dataset.momento); });
    window.Patrocinadores?.mostrar(); $('so-futebol').hidden = futebol(); $('menores').hidden = s; for (const k of ['resultado', 'onze']) $('f-' + k).hidden = k !== m;
    $('menores-golos').hidden = s; if (m === 'resultado') marcadores(); $('zona-foto').hidden = !aniv() && !!con(m)?.semFoto; $('erro-momento').hidden = true;
    $('r-adv').textContent = E.jogo.adversario || 'Adversário'; $('par-golos').append(...(E.jogo.casa ? [$('g-nos'), $('g-adv')] : [$('g-adv'), $('g-nos')]));
    if (m === 'onze') { $('plantel').value = E.planteis[E.jogo.escalao] || ''; $('z-plantel').open = admin() && !$('plantel').value; $('sem-plantel').hidden = admin() || !!$('plantel').value; fichas(); }
  }
  let doJogo = null; // ao voltar do fim de semana, abre no mesmo cartaz do jogo
  function momento(m) {
    if (m === E.momento || !permite(m)) return;
    // o resultado é de um jogo já feito; os outros cartazes são do próximo
    if (Agenda.e(m) || semana()) { if (!semana()) doJogo = E.momento; }
    else if (E.momento === 'resultado' && haDias(E.jogo.data) > 0) { jogado = { data: E.jogo.data, adversario: E.jogo.adversario }; E.jogo.data = proximoDomingo(); }
    else if (m === 'resultado' && jogado && jogado.adversario === E.jogo.adversario) { E.jogo.data = jogado.data; jogado = null; }
    E.momento = m; mostrarDados(); guarda.gravar(); propor();
  }
  document.querySelectorAll('[data-momento]').forEach(b => b.onclick = () => momento(b.dataset.momento));
  document.querySelectorAll('[data-ambito]').forEach(b => b.onclick = () => { const s = b.dataset.ambito === 'semana'; if (s === semana()) return; if (s) { momento(Agenda.inicial()); Agenda.atualizar(); } else { Agenda.gravar(); momento(doJogo || 'anuncio'); } });
  $('tatica').append(...FSC.TATICAS.map(x => new Option(x, x))); E.jogo.tatica ||= sistemaBase();
  for (const k of EXTRA) $(k).addEventListener('input', e => {
    if (k === 'golos' || k === 'golosAdv') e.target.value = e.target.value.replace(/\D/g, '');
    E.jogo[k] = e.target.value; $('erro-momento').hidden = true; if (k === 'onze' || k === 'suplentes' || k === 'tatica') fichas(); if (k === 'golos' || k === 'golosAdv' || k === 'marcadores') marcadores(); guarda.gravar(); desenhar();
  });
  /* O plantel como botões: os primeiros toques fazem a equipa inicial, pela ordem do sistema; os seguintes são suplentes. Tocar outra vez tira. */
  const linhas = s => String(s || '').split(/\n/).map(x => x.trim()).filter(Boolean);
  function porEquipa(o, s) { E.jogo.onze = $('onze').value = o.join('\n'); E.jogo.suplentes = $('suplentes').value = s.join('\n'); $('erro-momento').hidden = true; fichas(); guarda.gravar(); desenhar(); }
  function fichas() {
    const l = linhas(E.planteis[E.jogo.escalao]), o = linhas(E.jogo.onze), s = linhas(E.jogo.suplentes), d = +(E.jogo.tatica || '4')[0], N = quantos(); $('z-escolher').hidden = !l.length; $('recomecar').hidden = !o.length && !s.length;
    $('vez').textContent = o.length >= N ? `Equipa completa. Toca nos suplentes${s.length ? ` (${s.length})` : ', se os quiseres mostrar'}.` : !o.length ? 'Toca no guarda-redes.' : o.length <= d ? d === 1 ? 'Toca no defesa.' : `Toca no ${o.length}.º de ${d} defesas, da esquerda para a direita.` : `${N - o.length === 1 ? 'Falta 1' : `Faltam ${N - o.length}`}. Médios e depois avançados, da esquerda para a direita.`;
    $('escolher').replaceChildren(...l.map(x => {
      const b = document.createElement('button'), no = o.includes(x), su = s.includes(x); b.type = 'button'; b.textContent = x + (su ? ', sup.' : ''); b.setAttribute('aria-pressed', no || su); b.classList.toggle('sup', su);
      b.onclick = () => {
        const k = [...$('escolher').children].indexOf(b);
        porEquipa(no ? o.filter(y => y !== x) : !su && o.length < N ? [...o, x] : o, su ? s.filter(y => y !== x) : !no && o.length >= N ? [...s, x] : s); $('escolher').children[k]?.focus({ preventScroll: true });
      }; return b;
    }));
  }
  $('recomecar').onclick = () => porEquipa([], []);
  let tp = 0, porGravar = null;
  const gravarPl = async () => { clearTimeout(tp); const p = porGravar; if (!p) return; porGravar = null; if (await enviar('plantel', p)) avisar('Plantel guardado.'); else porGravar ||= p; };
  $('plantel').oninput = e => { E.planteis[E.jogo.escalao] = e.target.value; porGravar = { escalao: E.jogo.escalao, valor: e.target.value }; fichas(); clearTimeout(tp); tp = setTimeout(gravarPl, 1500); };
  $('plantel').onblur = gravarPl;
  /* Cada toque num nome soma um golo. Mostra quem jogou, se a equipa inicial foi feita; senão, o plantel. */
  const golosDe = () => String(E.jogo.marcadores || '').split(/[,;]+/).map(x => x.trim()).filter(Boolean).map(x => { const m = /^(.+?)\s*\((\d+)\)$/.exec(x); return m ? { nome: m[1], n: +m[2] } : { nome: x, n: 1 }; });
  function marcadores() {
    $('regra-v').hidden = !FSC.goleada(E.jogo);
    const jogou = [...FSC.lista(E.jogo.onze), ...FSC.lista(E.jogo.suplentes)], l = (jogou.length ? jogou : FSC.lista(E.planteis[E.jogo.escalao])).map(x => x.nome), g = golosDe(), total = g.reduce((a, x) => a + x.n, 0), nossos = +E.jogo.golos || 0;
    $('conta-golos').textContent = total > nossos ? `Tens ${total} golos atribuídos, mas o resultado diz ${nossos}.` : total && total < nossos ? `${nossos - total === 1 ? 'Falta 1 golo' : `Faltam ${nossos - total} golos`} por atribuir.` : l.length && nossos && !total ? 'Toca em quem marcou. Dois toques são dois golos.' : '';
    $('escolher-golos').replaceChildren(...(l.length ? [...l, 'Autogolo'] : []).map(nome => {
      const b = document.createElement('button'), q = g.find(x => x.nome === nome); b.type = 'button'; b.textContent = nome + (q && q.n > 1 ? ` (${q.n})` : ''); b.setAttribute('aria-pressed', !!q);
      b.onclick = () => {
        const h = golosDe(), y = h.find(x => x.nome === nome), k = [...$('escolher-golos').children].indexOf(b);
        if (total >= nossos && y) h.splice(h.indexOf(y), 1); else if (y) y.n++; else h.push({ nome, n: 1 }); // com os golos todos atribuídos, tocar em quem já marcou tira-o
        E.jogo.marcadores = $('marcadores').value = h.map(x => x.nome + (x.n > 1 ? ` (${x.n})` : '')).join(', '); marcadores(); $('escolher-golos').children[k]?.focus({ preventScroll: true }); guarda.gravar(); desenhar();
      }; return b;
    }));
  }
  function mostrarDados() {
    garantirEscalao(E.jogo.escalao);
    for (const k of ['adversario', 'competicao', 'data', 'hora', 'campo', ...EXTRA]) $(k).value = E.jogo[k] || '';
    mostrarMomento();
    $('escalao').value = E.jogo.escalao;
    document.querySelectorAll('[data-casa]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.casa === '1') === E.jogo.casa)); mostrarPico();
  }
  const mostrarPico = () => { $('linha-pico').hidden = E.jogo.casa || E.momento !== 'anuncio'; $('no-pico').checked = noPico(E.jogo); };
  const mudou = antes => { guarda.gravar(); mostrarPico(); (!fixo() && antes !== undefined && antes !== noPico(E.jogo)) ? propor() : desenhar(); };
  const campoAuto = () => E.dados.casa ? CASA : CLUBES[E.dados.adversario] || '';
  for (const k of ['adversario', 'competicao', 'data', 'hora', 'campo']) $(k).addEventListener('input', e => {
    const pico = noPico(E.jogo); if (k === 'adversario' || k === 'campo') delete E.jogo.pico;
    const auto = campoAuto(), livre = !E.dados.campo || E.dados.campo === auto;
    if ((k === 'data' || k === 'hora') && !e.target.value) return;
    E.dados[k] = e.target.value.trimStart(); if (k === 'adversario') E.dados.referencia = ''; // deixou de ser o jogo que veio da FSC Digital
    if (k === 'adversario') { E.jogo.patros = null; window.Patrocinadores?.mostrar(); for (const g of ['golos', 'golosAdv', 'marcadores', 'nota']) $(g).value = E.jogo[g] = ''; $('r-adv').textContent = E.jogo.adversario || 'Adversário'; if (E.momento === 'resultado') marcadores(); $('adversario').removeAttribute('aria-invalid'); $('erro-adv').hidden = true; if (!E.dados.casa && livre) { E.dados.campo = campoAuto(); $('campo').value = E.dados.campo; } }
    mudou(pico);
  });
  $('escalao').onchange = e => { gravarPl(); E.dados.escalao = e.target.value; E.jogo.patros = null; E.jogo.tatica = sistemaBase(); E.jogo.onze = E.jogo.suplentes = E.jogo.marcadores = E.jogo.treinador = ''; for (const k of EXTRA) $(k).value = E.jogo[k] || ''; if (!permite(E.momento)) { E.momento = 'anuncio'; mostrarMomento(); mostrarPico(); guarda.gravar(); propor(); return; } mostrarMomento(); guarda.gravar(); E.propostas.every(p => serve(con(p.id))) ? desenhar() : propor(); };
  document.querySelectorAll('[data-casa]').forEach(b => b.onclick = () => {
    const c = b.dataset.casa === '1'; if (c === E.dados.casa) return;
    const pico = noPico(E.jogo); delete E.jogo.pico; E.dados.casa = c; E.dados.campo = campoAuto(); mostrarDados(); mudou(pico);
  });
  $('no-pico').onchange = e => { const pico = noPico(E.jogo); E.jogo.pico = e.target.checked; mudou(pico); };
  $('ficha').onsubmit = e => e.preventDefault();
  for (const [id, k] of [['nome', 'nome'], ['papel', 'papel'], ['dia', 'data'], ['idade', 'idade']]) $(id).addEventListener('input', e => {
    if (k === 'data' && !e.target.value) return; E.aniv[k] = e.target.value.trimStart(); if (k === 'nome') E.aniv.referencia = ''; $('nome').removeAttribute('aria-invalid'); $('erro-nome').hidden = true; desenhar();
  });
  $('dia').value = E.aniv.data;
  const opcoes = (id, l) => $(id).append(...l.map(v => Object.assign(document.createElement('option'), { value: v })));
  opcoes('escalao', ESCALOES.map(String)); for (const o of $('escalao').options) o.textContent = o.value;
  opcoes('papeis', [...ESCALOES, 'Treinador', 'Treinadora', 'Diretor', 'Diretora', 'Sócio', 'Sócia']);
  opcoes('clubes', Object.keys(CLUBES)); opcoes('competicoes', ['Campeonato AFH', 'Taça Ilha do Faial', 'Taça de Portugal', 'Supertaça']); opcoes('campos', [CASA, 'Campo do Vale', 'Campo do Vitória', 'Municipal da Madalena']);

  // ---------- foto ----------
  async function carregar(f) {
    if (!f) return;
    $('nota-foto').textContent = 'A carregar a foto…';
    const url = URL.createObjectURL(f);
    try {
      const i = new Image(); i.src = url; await i.decode();
      const k = Math.min(1, 2600 / Math.max(i.naturalWidth, i.naturalHeight));
      let c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
      const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height);
      const lado = Math.min(i.naturalWidth, i.naturalHeight), r = recorte(c, x);
      pararRecorte(); E.foto = { img: r || c, x: .5, y: .35, zoom: 1, recorte: !!r, original: r ? null : c, nota: '' };
      E.foto.nota = lado < 1000 ? 'Esta foto é pequena e pode ficar desfocada. Se tiveres o original da câmara, usa esse.' : '';
      mostrarFoto(); desenhar();
    } catch { $('nota-foto').textContent = 'Este ficheiro não abre aqui. Guarda a foto em JPG ou PNG e carrega-a outra vez.'; }
    finally { URL.revokeObjectURL(url); $('ficheiro').value = ''; }
  }
  /* PNG sem fundo: corta as margens vazias. Devolve null se a foto for opaca. */
  function recorte(c, x) {
    const { width: w, height: h } = c, d = x.getImageData(0, 0, w, h).data; let a = w, b = h, e = 0, f = 0, vazio = 0, n = 0;
    for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) { n++; if (d[(j * w + i) * 4 + 3] > 16) { if (i < a) a = i; if (i > e) e = i; if (j < b) b = j; if (j > f) f = j; } else vazio++; }
    if (vazio / n < .04 || e <= a) return null;
    const r = document.createElement('canvas'); r.width = e - a + 2; r.height = f - b + 2; r.getContext('2d').drawImage(c, -a, -b); return r;
  }
  function mostrarFoto() {
    const f = E.foto; $('largar').hidden = !!f; $('enquadrar').hidden = !f; $('nota-foto').textContent = f?.nota || ''; if (!f) return;
    $('zoom').value = f.zoom; $('sem-fundo').hidden = !f.original; $('fundo').checked = f.recorte; $('progresso').hidden = true; $('nota-fundo').textContent = 'A foto não sai do teu aparelho.'; miniatura();
  }

  // ---------- tirar o fundo, dentro do aparelho ----------
  let trab = null;
  function pararRecorte() { trab?.terminate(); trab = null; }
  function trocar(f, img, caixa, sem) {
    const o = f.original, b = f.corte || [0, 0, o.width, o.height], ax = sem ? f.x * o.width : b[0] + f.x * b[2], ay = sem ? f.y * o.height : b[1] + f.y * b[3];
    f.x = lim((ax - caixa[0]) / caixa[2]); f.y = lim((ay - caixa[1]) / caixa[3]); f.img = img; f.recorte = sem;
  }
  $('fundo').onchange = e => {
    const f = E.foto; if (!f) return;
    if (!e.target.checked) { pararRecorte(); $('progresso').hidden = true; $('nota-fundo').textContent = 'A foto não sai do teu aparelho.'; if (f.recorte) { trocar(f, f.original, [0, 0, f.original.width, f.original.height], false); miniatura(); desenhar(); } return; }
    if (f.sem) { trocar(f, f.sem, f.corte, true); miniatura(); desenhar(); return; }
    const falha = t => { pararRecorte(); if (E.foto === f) { $('fundo').checked = false; $('progresso').hidden = true; $('nota-fundo').textContent = t; } };
    const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(f.original, 0, 0, 1024, 1024);
    const barra = $('progresso').querySelector('b'); $('progresso').hidden = false; $('progresso').className = 'espera'; $('nota-fundo').textContent = 'A preparar…';
    const manual = 'Não foi possível tirar o fundo neste aparelho. Tenta no computador, ou carrega um PNG já sem fundo.';
    try { trab = new Worker('recorte/trabalhador.js', { type: 'module', name: '61588988' }); } catch { falha(manual); return; }
    const t = trab; t.onerror = () => falha(manual);
    t.onmessage = ({ data: d }) => {
      if (t !== trab) return;
      if (d.lidos) { $('progresso').className = ''; barra.style.width = Math.min(100, d.lidos / d.total * 100) + '%'; $('nota-fundo').textContent = `A descarregar a ferramenta, só na primeira vez: ${Math.round(d.lidos / 1e6)} de ${Math.round(d.total / 1e6)} MB`; }
      else if (d.fase) { $('progresso').className = 'espera'; $('nota-fundo').textContent = 'A tirar o fundo. Pode demorar até um minuto.'; }
      else if (d.erro) falha(d.erro === 'rede' || /fetch|network/i.test(d.erro) ? 'A ferramenta não descarregou. Verifica a ligação e tenta outra vez.' : manual);
      else if (d.mascara) {
        pararRecorte(); const o = f.original, m = document.createElement('canvas'); m.width = m.height = 1024; const mx = m.getContext('2d'), im = mx.createImageData(1024, 1024); let a = 1024, b = 1024, r = 0, s = 0;
        for (let i = 0; i < d.mascara.length; i++) { const v = d.mascara[i]; im.data[i * 4 + 3] = v; if (v > 90) { const px = i & 1023, py = i >> 10; if (px < a) a = px; if (px > r) r = px; if (py < b) b = py; if (py > s) s = py; } }
        if (!d.cheio || r - a < 40 || s - b < 40) { falha('Não encontrei ninguém destacado nesta foto. Experimenta outra, com a pessoa mais perto.'); return; }
        mx.putImageData(im, 0, 0); const kx = o.width / 1024, ky = o.height / 1024, cx = [Math.floor(a * kx), Math.floor(b * ky), Math.ceil((r - a + 1) * kx), Math.ceil((s - b + 1) * ky)];
        const q = document.createElement('canvas'); q.width = cx[2]; q.height = cx[3]; const qx = q.getContext('2d'); qx.imageSmoothingQuality = 'high'; qx.drawImage(m, -cx[0], -cx[1], o.width, o.height); qx.globalCompositeOperation = 'source-in'; qx.drawImage(o, -cx[0], -cx[1]);
        f.corte = null; trocar(f, q, cx, true); f.corte = cx; f.sem = q;
        if (E.foto === f) { $('progresso').hidden = true; $('nota-fundo').textContent = 'Fundo retirado. Confirma as mãos e o cabelo antes de descarregar.'; miniatura(); } desenhar();
      }
    };
    t.postMessage({ pixels: x.getImageData(0, 0, 1024, 1024).data });
  };
  function miniatura() {
    const m = $('mini'), i = E.foto.img; m.width = 640; m.height = Math.round(640 * i.height / i.width);
    const x = m.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, m.width, m.height); mira();
  }
  function mira() { const p = $('mira').querySelector('i'); p.style.left = E.foto.x * 100 + '%'; p.style.top = E.foto.y * 100 + '%'; }
  const lim = v => Math.max(0, Math.min(1, v));
  const apontar = e => { const r = $('mini').getBoundingClientRect(); E.foto.x = lim((e.clientX - r.left) / r.width); E.foto.y = lim((e.clientY - r.top) / r.height); mira(); desenhar(); };
  $('mira').onpointerdown = e => { $('mira').setPointerCapture(e.pointerId); apontar(e); };
  $('mira').onpointermove = e => { if (e.buttons) apontar(e); };
  $('mira').onkeydown = e => { const m = { ArrowLeft: [-.03, 0], ArrowRight: [.03, 0], ArrowUp: [0, -.03], ArrowDown: [0, .03] }[e.key]; if (!m) return; e.preventDefault(); E.foto.x = lim(E.foto.x + m[0]); E.foto.y = lim(E.foto.y + m[1]); mira(); desenhar(); };
  $('zoom').oninput = e => { E.foto.zoom = +e.target.value; desenhar(); };
  $('tirar').onclick = () => { pararRecorte(); E.foto = null; mostrarFoto(); desenhar(); };
  $('ficheiro').onchange = e => carregar(e.target.files[0]);
  addEventListener('dragover', e => { e.preventDefault(); $('largar').classList.add('sobre'); });
  addEventListener('dragleave', e => { if (!e.relatedTarget) $('largar').classList.remove('sobre'); });
  addEventListener('drop', e => { e.preventDefault(); $('largar').classList.remove('sobre'); carregar([...e.dataTransfer.files].find(f => f.type.startsWith('image/'))); });

  // ---------- descarregar ----------
  let transf = null; window.claude?.use?.('downloads').then(d => transf = d).catch(() => {});
  const limpo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const falta = () => {
    if (aniv() && !E.aniv.nome.trim()) { $('nome').setAttribute('aria-invalid', 'true'); $('erro-nome').hidden = false; $('nome').focus(); return true; }
    if (semana()) return Agenda.falta() || !!window.Patrocinadores?.porEscolher();
    if (!aniv() && !E.dados.adversario.trim()) { $('adversario').setAttribute('aria-invalid', 'true'); $('erro-adv').hidden = false; $('adversario').focus(); return true; }
    const erro = !fixo() ? '' : E.momento === 'resultado' ? (haDias(E.jogo.data) < 0 ? 'A data deste jogo ainda não chegou. Confirma-a antes de publicares o resultado.' : !/^\d+$/.test(E.jogo.golos || '') || !/^\d+$/.test(E.jogo.golosAdv || '') ? 'Preenche o resultado das duas equipas.' : '')
      : (n => n === quantos() ? '' : `A equipa tem ${n} ${n === 1 ? 'nome' : 'nomes'}. São precisos ${quantos()}.`)(FSC.lista(E.jogo.onze).length);
    if (erro) { $('erro-momento').textContent = erro; $('erro-momento').hidden = false; $('erro-momento').scrollIntoView({ block: 'center' }); return true; }
    if (!aniv() && window.Patrocinadores?.porEscolher()) return true;
    return false;
  };
  const contaUso = () => iso(new Date()) >= CONTA_DESDE;
  const marcarUso = (id, d) => { if (!contaUso()) return; const f = ficha(id), j = `${d.data} ${d.adversario}`; f.usos ||= []; if (!f.usos.includes(j)) f.usos.push(j); };
  /* Os dois formatos ficam prontos ao abrir a janela: os telemóveis só deixam partilhar logo a seguir ao toque. */
  let pronta = null;
  const cxG = $('guardar-caixa'), marcados = () => [...document.querySelectorAll('[name=g-formato]:checked')].map(x => x.value);
  const botoesG = () => { const s = !pronta?.ficheiros || !marcados().length; $('baixar').disabled = $('partilhar').disabled = s; };
  document.querySelectorAll('[name=g-formato]').forEach(x => x.onchange = botoesG);
  $('guardar-nao').onclick = () => cxG.close(); cxG.onclose = () => pronta = null;
  $('descarregar').onclick = async () => {
    const a = Cartazes.atual(); if (!a) return;
    const eu = pronta = { a, ficheiros: null }; botoesG(); $('guardar-nota').textContent = 'A preparar os dois formatos…';
    for (const f of ['post', 'story']) Cartazes.pintar($('g-' + f), { ...a, formato: f }, .5);
    cxG.showModal(); await new Promise(r => setTimeout(r, 60));
    try {
      const fs = {};
      for (const f of ['post', 'story']) {
        const c = document.createElement('canvas'); Cartazes.pintar(c, { ...a, formato: f }, 2);
        const b = await new Promise((r, x) => c.toBlob(v => v ? r(v) : x(new Error('png')), 'image/png')); c.width = c.height = 0; if (pronta !== eu) return;
        fs[f] = new File([b], `FSC-${a.tipo === 'aniversario' ? 'aniversario-' : ''}${a.dados.data}-${limpo(a.dados.nome || a.dados.adversario)}-${a.conceito}-${f === 'story' ? 'story' : 'publicacao'}.png`, { type: 'image/png' });
      }
      eu.ficheiros = fs; $('partilhar').hidden = !(navigator.canShare?.({ files: [fs.post] })); $('baixar').className = $('partilhar').hidden ? 'forte' : 'leve'; $('guardar-nota').textContent = '';
    } catch { $('guardar-nota').textContent = 'Não foi possível preparar o cartaz neste aparelho. Fecha e tenta outra vez.'; }
    botoesG();
  };
  function registar(a, formatos) {
    for (const f of formatos) Cartazes.usado({ ...a, formato: f });
  }
  $('baixar').onclick = async () => {
    const { a, ficheiros } = pronta, l = marcados(); $('baixar').disabled = true;
    try {
      for (const [i, f] of l.entries()) {
        if (i) await new Promise(r => setTimeout(r, 500)); const b = ficheiros[f];
        if (transf) await transf.save({ filename: b.name, data: b });
        else { const x = document.createElement('a'); x.href = URL.createObjectURL(b); x.download = b.name; document.body.append(x); x.click(); x.remove(); setTimeout(() => URL.revokeObjectURL(x.href), 60000); }
      }
      registar(a, l); $('guardar-nota').textContent = (l.length > 1 ? 'Dois cartazes descarregados.' : 'Cartaz descarregado.') + (a.tipo === 'jogo' && !con(a.conceito).fixo && contaUso() ? ` ${con(a.conceito).nome} fica marcado como usado.` : '');
    } catch { $('guardar-nota').textContent = 'O cartaz não foi guardado. Tenta outra vez.'; }
    botoesG();
  };
  $('partilhar').onclick = async () => {
    const { a, ficheiros } = pronta, l = marcados(), files = l.map(f => ficheiros[f]);
    if (!navigator.canShare({ files })) { $('guardar-nota').textContent = 'Este aparelho só partilha uma imagem de cada vez. Deixa só um formato escolhido.'; return; }
    try { await navigator.share({ files }); registar(a, l); $('guardar-nota').textContent = 'Partilhado.'; }
    catch (e) { if (e.name !== 'AbortError') $('guardar-nota').textContent = 'Não foi possível partilhar. Descarrega e partilha a partir da galeria.'; }
  };
  $('copiar-legenda').onclick = async () => { try { await navigator.clipboard.writeText(Envios.legenda(pronta.a)); $('guardar-nota').textContent = 'Legenda copiada.'; } catch { $('guardar-nota').textContent = 'Este aparelho não deixou copiar a legenda.'; } };

  // ---------- conceitos ----------
  function ver(qual) {
    const modo = qual === 'aniv' ? 'aniv' : 'jogo', trocou = modo !== E.modo && qual !== 'conceitos'; if (qual === 'utilizadores' || qual === 'envios') { pararRecorte(); $('criar').hidden = true; for (const n of ['criar', 'aniv', 'conceitos']) $('ir-' + n).removeAttribute('aria-current'); $('conceitos').hidden = true; $('utilizadores').hidden = qual !== 'utilizadores'; $('envios').hidden = qual !== 'envios'; scrollTo(0, 0); return; }
    if (qual === 'conceitos' || trocou) pararRecorte();
    if (trocou || qual === 'conceitos') E.modo = modo;
    $('ficha-jogo').hidden = aniv(); $('ficha-aniv').hidden = !aniv(); $('zona-patro').hidden = aniv(); mostrarMomento(); mostrarFoto();
    $('criar').hidden = qual === 'conceitos'; $('conceitos').hidden = qual !== 'conceitos'; $('utilizadores').hidden = $('envios').hidden = true;
    for (const n of ['criar', 'aniv', 'conceitos']) n === qual ? $('ir-' + n).setAttribute('aria-current', 'page') : $('ir-' + n).removeAttribute('aria-current');
    if (qual === 'conceitos') listar(); else if (trocou || aniv() !== !!E.propostas[0]?.mensagem || fixo() !== !!E.propostas[0]?.fixo || !E.propostas.length || E.propostas.some(p => ficha(p.id).apagado || !serve(con(p.id)))) propor(); else desenhar();
    scrollTo(0, 0);
  }
  $('ir-criar').onclick = () => ver('criar'); $('ir-aniv').onclick = () => ver('aniv'); $('ir-conceitos').onclick = () => ver('conceitos');
  const el = (tag, o = {}, ...f) => { const e = Object.assign(document.createElement(tag), o); e.append(...f); return e; };
  const dataCurta = s => { const t = FSC.data(s.slice(0, 10)); return `${t.num} ${t.mes.slice(0, 3)}, ${s.slice(11)}`; };
  /* Os conceitos do Pico mostram-se sempre com um jogo no Pico. */
  const exemplo = k => k.soPico && !noPico(E.jogo) ? { ...E.jogo, casa: false, adversario: 'FC da Madalena', campo: 'Municipal da Madalena' } : E.jogo;
  const amostra = (k, i) => { const c = el('canvas'); FSC.render(c, k, { dados: exemplo(k), foto: E.foto, simbolo: E.simbolo, variante: i, formato: 'post', escala: .6 }); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Exemplo do cartaz ${k.nome}`); return c; };
  const contarNovos = () => { const n = admin() ? porAprovar().length : 0; $('conceitos-novos').textContent = n ? ` (${n})` : ''; return n; };
  function listarNovos() {
    $('zona-novos').hidden = !contarNovos(); if ($('zona-novos').hidden) return $('novos').replaceChildren();
    $('novos').replaceChildren(...porAprovar().map(k => {
      const sim = el('button', { type: 'button', className: 'forte', textContent: 'Aprovar' }), nao = el('button', { type: 'button', className: 'leve apagar', textContent: 'Recusar' }), acoes = el('div', { className: 'linha' }, sim, nao);
      sim.setAttribute('aria-label', `Aprovar ${k.nome}`); nao.setAttribute('aria-label', `Recusar ${k.nome}`);
      sim.onclick = async () => { sim.disabled = true; if (await enviar('aprovar', { conceito: k.id })) { ficha(k.id).aprovado = true; listar(); } else sim.disabled = false; };
      nao.onclick = () => { const m = motivo(k, () => { m.replaceWith(acoes); nao.focus(); }, 'Recusar conceito'); acoes.replaceWith(m); m.querySelector('input').focus(); };
      const v = con(k.substitui); return el('article', { className: 'con' }, amostra(k, 0), el('h3', { textContent: k.nome }), el('p', { textContent: k.resumo }), ...(v ? [el('p', { className: 'uso', textContent: `Substitui: ${v.nome}, já usado` })] : []), acoes);
    }));
  }
  function listar() {
    listarNovos(); const trocados = FSC.conceitos.filter(k => aprovado(k) && substituido(k)); $('substituidos').hidden = !trocados.length; $('substituidos').textContent = 'Já usados e substituídos: ' + trocados.map(k => k.nome).join(', ') + '.';
    const v = vivos(), livres = v.filter(k => !ficha(k.id).usos?.length).length;
    $('contagem').textContent = `${v.length} ${v.length === 1 ? 'conceito' : 'conceitos'}, ${livres} por usar.`;
    $('lista').replaceChildren(...v.map((k, i) => {
      const f = ficha(k.id), c = amostra(k, i);
      const acoes = el('div', { className: 'linha' });
      const g = el('button', { type: 'button', className: 'leve gosto', textContent: 'Mais assim' }); g.setAttribute('aria-pressed', !!f.gosto);
      g.onclick = async () => { if (!await enviar('gosto', { conceito: k.id, ligar: !f.gosto })) return; f.gosto = !f.gosto; g.setAttribute('aria-pressed', f.gosto); };
      const a = el('button', { type: 'button', className: 'leve apagar', textContent: 'Apagar' }); a.setAttribute('aria-label', `Apagar ${k.nome}`);
      const art = el('article', { className: 'con' }, c, el('h3', { textContent: k.nome }), el('p', { textContent: k.resumo }), acoes);
      acoes.append(g); if (admin()) acoes.append(a); if (f.usos?.length) art.insertBefore(el('p', { className: 'uso', textContent: 'Usado: ' + f.usos.map(dataCurta).join('; ') }), acoes);
      a.onclick = () => { const m = motivo(k, () => { m.replaceWith(acoes); a.focus(); }); acoes.replaceWith(m); m.querySelector('input').focus(); };
      return art;
    }));
    const ap = FSC.conceitos.filter(k => ficha(k.id).apagado); $('zona-apagados').hidden = !ap.length || !admin();
    $('apagados').replaceChildren(...ap.map(k => {
      const b = el('button', { type: 'button', className: 'leve', textContent: 'Recuperar' }); b.setAttribute('aria-label', `Recuperar ${k.nome}`);
      b.onclick = async () => { if (await enviar('recuperar', { conceito: k.id })) { delete ficha(k.id).apagado; listar(); } };
      return el('li', {}, el('div', {}, el('strong', { textContent: k.nome }), el('p', { className: 'dica', textContent: 'Motivo: ' + ficha(k.id).apagado.motivo })), b);
    }));
  }
  function motivo(k, fechar, verbo = 'Apagar conceito') {
    const s = el('fieldset', { className: 'motivo' }, el('legend', { textContent: 'Porque é que não serve?' }));
    const outro = el('input', { placeholder: 'Escreve o motivo', maxLength: 200 }); outro.hidden = true; outro.setAttribute('aria-label', 'Motivo');
    const ok = el('button', { type: 'button', className: 'perigo', textContent: verbo, disabled: true }); let m = '';
    const rever = () => ok.disabled = !(m === 'outro' ? outro.value.trim() : m);
    for (const x of [...MOTIVOS, 'outro']) { const r = el('input', { type: 'radio', name: 'm-' + k.id }); r.onchange = () => { m = x; outro.hidden = x !== 'outro'; if (x === 'outro') outro.focus(); rever(); }; s.append(el('label', {}, r, x === 'outro' ? 'Outro motivo' : x)); }
    outro.oninput = rever;
    ok.onclick = async () => { const t = m === 'outro' ? outro.value.trim() : m; ok.disabled = true; if (await enviar('apagar', { conceito: k.id, motivo: t })) { ficha(k.id).apagado = { motivo: t }; listar(); } else ok.disabled = false; };
    const n = el('button', { type: 'button', className: 'leve', textContent: 'Cancelar' }); n.onclick = fechar;
    s.append(outro, el('div', { className: 'linha' }, ok, n)); return s;
  }
  let to = 0; $('orientacoes').maxLength = 4000;
  const gravarOr = async () => { clearTimeout(to); to = 0; const v = $('orientacoes').value; if (v === E.orientacoes) return; if (await enviar('orientacoes', { valor: v })) { E.orientacoes = v; avisar('Orientações guardadas.'); } };
  $('orientacoes').oninput = () => { clearTimeout(to); to = setTimeout(gravarOr, 1500); }; $('orientacoes').onblur = gravarOr;

  // ---------- arranque ----------
  mostrarDados();
  const img = new Image(); img.src = 'img/simbolo.png';
  const pronto = Promise.all([img.decode().then(() => E.simbolo = FSC.prepararSimbolo(img)).catch(() => {}), ...['Cond', 'Larga', 'Texto', 'Forte', 'Mono', 'Mono Forte'].map(f => document.fonts.load(`40px "FSC ${f}"`, 'aéç').catch(() => {}))]);
  window.Cartazes = {
    escaloes: () => semana() ? Agenda.escaloes() : [E.jogo.escalao], momento: (m, forcar) => { if (m) { if (forcar || m !== E.momento) momento(m); } return E.momento; }, jogoAtual: () => E.jogo, redesenhar: () => { if (E.propostas.length) desenhar(); },
    /* patrocinadores deste cartaz: cada cartaz do jogo ou do fim de semana tem a sua escolha; sem escolha, undefined */
    patrocinados: l => { if (semana()) { if (l !== undefined) desenhar(); return Agenda.patros(E.momento, l); } if (l) { E.jogo.patros = { ...E.jogo.patros, [E.momento]: l }; guarda.gravar(); } if (l !== undefined) desenhar(); return E.jogo.patros?.[E.momento]; },
    ver, eu: () => E.eu, semFoto: id => !!con(id)?.semFoto,
    /* cartaz escolhido, congelado, para enviar */
    atual() {
      if (falta() || !E.propostas.length) return null; const p = E.propostas[E.sel];
      return { tipo: aniv() ? 'aniversario' : 'jogo', conceito: p.id, variante: p.v, frase: fraseDe(p), formato: E.formato, foto: E.foto && { ...E.foto }, dados: { ...E.dados, ...(aniv() ? {} : { patros: undefined, patrocinadores: Patrocinadores.doJogo() }) } };
    },
    pintar: (c, a, escala) => FSC.render(c, con(a.conceito), { dados: a.dados, foto: a.foto, simbolo: E.simbolo, frase: a.frase, variante: a.variante, formato: a.formato, escala, patrocinadores: a.tipo === 'jogo' ? window.Patrocinadores?.imagens(a.dados.patrocinadores) : [] }),
    usado(a) {
      if (a.tipo === 'jogo' && !con(a.conceito).fixo) marcarUso(a.conceito, a.dados);
      enviar('uso', { conceito: a.conceito, tipo: a.tipo, data: a.dados.data, descricao: a.tipo === 'jogo' ? a.dados.adversario : '', formato: a.formato });
    },
    jogo(d) { E.momento = 'anuncio'; jogado = null; E.jogo = { ...E.jogo, ...LIMPAR, campo: '', pico: undefined, ...d }; if (E.jogo.adversario && haDias(E.jogo.data) > 0) E.momento = 'resultado'; if (!E.jogo.campo) E.jogo.campo = E.jogo.casa ? CASA : CLUBES[E.jogo.adversario] || ''; ver('criar'); mostrarDados(); guarda.gravar(); E.propostas = []; propor(); },
    /* abrirFoto: devolve o endereço da foto enviada pela FSC Digital; só entra se entretanto ninguém mudou de pessoa nem carregou outra */
    async fotoDe(ref, abrirFoto) {
      const ainda = () => aniv() && E.aniv.referencia === ref && !E.foto; $('nota-foto').textContent = 'A carregar a foto da FSC Digital…';
      try { const r = await fetch(await abrirFoto()); if (!r.ok) throw new Error(); const b = await r.blob(); if (ainda()) await carregar(b); }
      catch { if (ainda()) $('nota-foto').textContent = 'A foto da FSC Digital não abriu. Carrega uma à mão.'; }
    },
    aniversario(d) { Object.assign(E.aniv, d); for (const [i, k] of [['nome', 'nome'], ['papel', 'papel'], ['dia', 'data'], ['idade', 'idade']]) $(i).value = E.aniv[k] ?? ''; if (E.fotos.aniv) $('tirar').click(); $('nota-foto').textContent = ''; $('erro-nome').hidden = true; desenhar(); },
    async arrancar(e) {
      Agenda.entrar(e.config.agenda);
      E.eu = e.eu; E.banco = {}; E.orientacoes = e.config.orientacoes || ''; E.layout = e.config.layout_aniversario || null; E.planteis = {}; for (const [k, v] of Object.entries(e.config)) if (k.startsWith('plantel:')) E.planteis[k.slice(8)] = v; $('orientacoes').value = E.orientacoes;
      for (const x of e.apagados) ficha(x.conceito).apagado = { motivo: x.motivo }; for (const a of e.aprovados || []) ficha(a).aprovado = true; for (const g of e.gostos) ficha(g).gosto = true; for (const u of e.usos) (ficha(u.conceito).usos ||= []).push(u.jogo);
      contarNovos(); await pronto; E.propostas = []; ver('criar');
    }
  };
}
