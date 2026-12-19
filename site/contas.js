/* Ecrã de entrada, convites e gestão de utilizadores. */
{
  const $ = i => document.getElementById(i), el = (t, o = {}, ...f) => { const e = Object.assign(document.createElement(t), o); e.append(...f); return e; };
  const quando = s => s ? new Date(s).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  let tempo = 0;
  window.avisar = t => { const a = $('toast'); a.textContent = t; a.hidden = false; clearTimeout(tempo); tempo = setTimeout(() => a.hidden = true, 6000); };

  // ---------- parede de cartazes no ecrã de entrada ----------
  async function parede() {
    const i = new Image(); i.src = 'img/simbolo.png';
    await Promise.all([i.decode(), ...['Cond', 'Larga', 'Texto', 'Forte', 'Mono', 'Mono Forte'].map(f => document.fonts.load(`40px "FSC ${f}"`, 'aéç'))]);
    const s = FSC.prepararSimbolo(i), h = new Date(); h.setDate(h.getDate() + ((7 - h.getDay()) % 7 || 7));
    const d = { escalao: 'Seniores masculinos', competicao: 'Crer e querer', adversario: 'Adversário', data: `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`, hora: '15:00', campo: 'Estádio da Alagoa', casa: true };
    ['talao', 'modo-bancada', 'chamada', 'erro-404', 'encomenda', 'deu-match'].forEach((id, n) => { const c = document.createElement('canvas'); FSC.render(c, FSC.conceitos.find(k => k.id === id), { dados: d, foto: null, simbolo: s, variante: n % 2, formato: 'post', escala: .5 }); $('parede').append(c); });
  }

  function mostrarPorta(msg) {
    document.body.classList.remove('dentro'); $('porta').hidden = false; $('erro-entrada').textContent = msg || '';
    if (!$('parede').children.length) parede().catch(() => {});
  }
  const ocupado = (f, sim, t) => { const b = f.querySelector('button.forte'); b.disabled = sim; b.textContent = t; };
  async function abrir(entrada) {
    const e = await Sessao.pedir('estado', { entrada });
    $('porta').hidden = true; document.body.classList.add('dentro'); document.body.classList.toggle('e-admin', e.eu.papel === 'admin');
    $('conta').textContent = e.eu.nome.split(/\s+/).filter((_, i, a) => i === 0 || i === a.length - 1).map(p => p[0]).join('').toUpperCase(); $('conta').setAttribute('aria-label', `Conta de ${e.eu.nome}`);
    $('conta-nome').textContent = e.eu.nome; $('conta-papel').textContent = e.eu.papel === 'admin' ? 'Administrador' : 'Utilizador básico';
    await window.Cartazes.arrancar(e); window.Envios.entrar();
  }
  Sessao.aoSair(mostrarPorta);
  $('f-entrar').onsubmit = async ev => {
    ev.preventDefault(); const f = ev.target, u = $('utilizador').value, p = $('senha').value; $('erro-entrada').textContent = '';
    if (!u.trim() || !p) { $('erro-entrada').textContent = 'Escreve o utilizador e a palavra-passe.'; return; }
    ocupado(f, true, 'A entrar…');
    try { await Sessao.entrar(u, p); $('senha').value = ''; await abrir(true); } catch (e) { $('erro-entrada').textContent = e.message; }
    ocupado(f, false, 'Entrar');
  };

  // ---------- convite ----------
  async function convite(t) {
    mostrarPorta(); $('f-entrar').hidden = true; $('f-convite').hidden = false;
    try { const d = await Sessao.publico('convite_ver', { token: t }); $('convite-nome').textContent = `Olá, ${d.nome.split(' ')[0]}`; $('convite-user').textContent = d.username; $('convite-u').value = d.username; $('convite-campos').hidden = false; }
    catch (e) { $('convite-nome').textContent = 'Convite inválido'; $('convite-txt').textContent = e.message; $('voltar-entrar').hidden = false; }
    $('f-convite').onsubmit = async ev => {
      ev.preventDefault(); const a = $('nova').value, b = $('nova2').value, er = $('erro-convite'); er.textContent = '';
      if (a.length < 10) { er.textContent = 'Usa pelo menos 10 caracteres.'; return; } if (a !== b) { er.textContent = 'As duas palavras-passe não são iguais.'; return; }
      ocupado(ev.target, true, 'A guardar…');
      try { const d = await Sessao.publico('convite_aceitar', { token: t, senha: a }); $('nova').value = $('nova2').value = ''; history.replaceState(null, '', location.pathname); await Sessao.entrar(d.username, a); await abrir(true); }
      catch (e) { er.textContent = e.message; } ocupado(ev.target, false, 'Guardar e entrar');
    };
  }
  $('voltar-entrar').onclick = () => { history.replaceState(null, '', location.pathname); $('f-convite').hidden = true; $('f-entrar').hidden = false; };

  // ---------- menu da conta ----------
  const menu = a => { $('menu-conta').hidden = !a; $('conta').setAttribute('aria-expanded', a); };
  $('conta').onclick = e => { e.stopPropagation(); menu($('menu-conta').hidden); };
  document.addEventListener('click', e => { if (!$('menu-conta').contains(e.target)) menu(false); }); document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('menu-conta').hidden) { menu(false); $('conta').focus(); } });
  $('sair').onclick = () => { Sessao.sair(); location.reload(); };
  $('ir-utilizadores').onclick = () => { menu(false); window.Cartazes.ver('utilizadores'); listar(); };

  // ---------- utilizadores ----------
  const tentar = async f => { try { return await f(); } catch (e) { if (e.estado !== 401) avisar(e.message); return null; } };
  function mostrarLink(nome, token) {
    const l = `${location.origin}${location.pathname}#convite=${token}`; $('link-nome').textContent = nome; $('link').value = l; $('caixa-link').hidden = false; $('copiar').textContent = 'Copiar link'; $('caixa-link').scrollIntoView({ block: 'center' });
  }
  $('copiar').onclick = async () => { try { await navigator.clipboard.writeText($('link').value); $('copiar').textContent = 'Copiado'; } catch { $('link').select(); avisar('Copia o link selecionado.'); } };
  $('novo-nome').oninput = e => { if ($('novo-user').dataset.livre) return; const p = e.target.value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z\s]/g, '').trim().split(/\s+/); $('novo-user').value = p.length > 1 ? `${p[0]}.${p[p.length - 1]}` : p[0]; };
  $('novo-user').oninput = e => e.target.dataset.livre = e.target.value ? '1' : '';
  $('f-novo').onsubmit = async ev => {
    ev.preventDefault(); const nome = $('novo-nome').value.trim(), username = $('novo-user').value.trim(); if (nome.length < 2 || username.length < 3) { avisar('Escreve o nome e o utilizador (3 letras ou mais).'); return; }
    const r = await tentar(() => Sessao.pedir('utilizador_criar', { nome, username, papel: document.querySelector('input[name=novo-papel]:checked').value })); if (!r) return;
    ev.target.reset(); delete $('novo-user').dataset.livre; await listar(); mostrarLink(nome, r.convite);
  };
  async function listar() {
    const d = await tentar(() => Sessao.pedir('utilizadores')); if (!d) return;
    $('tabela-u').replaceChildren(...d.lista.map(u => {
      const estado = !u.ativo ? 'Suspenso' : u.entrou ? (u.ultima_entrada ? 'Última entrada a ' + quando(u.ultima_entrada) : 'Ainda não entrou') : u.convite_valido ? 'Convite por aceitar' : 'Convite fora de prazo';
      const li = el('li', { className: u.ativo ? '' : 'suspenso' }, el('div', { className: 'quem' }, el('strong', { textContent: u.nome }), el('span', { textContent: u.username })), el('p', { className: 'dica', textContent: estado })), a = el('div', { className: 'linha' });
      const papel = el('select'); papel.setAttribute('aria-label', `Perfil de ${u.nome}`); papel.append(new Option('Básico', 'basico'), new Option('Administrador', 'admin')); papel.value = u.papel; papel.disabled = u.protegido || !u.ativo || u.id === window.Cartazes.eu().id;
      papel.onchange = async () => { const ok = await tentar(() => Sessao.pedir('utilizador_papel', { id: u.id, papel: papel.value })); if (ok) avisar(`${u.nome} passou a ${papel.value === 'admin' ? 'administrador' : 'utilizador básico'}.`); else papel.value = u.papel; listar(); };
      a.append(papel);
      if (u.ativo && (!u.protegido || u.id === window.Cartazes.eu().id)) { const b = el('button', { type: 'button', className: 'leve', textContent: u.entrou ? 'Nova palavra-passe' : 'Novo convite' }); b.onclick = async () => { const r = await tentar(() => Sessao.pedir('utilizador_convite', { id: u.id })); if (r) mostrarLink(u.nome, r.convite); }; a.append(b); }
      if (!u.protegido && u.id !== window.Cartazes.eu().id) { const b = el('button', { type: 'button', className: 'leve ' + (u.ativo ? 'apagar' : ''), textContent: u.ativo ? 'Suspender' : 'Reativar' }); b.onclick = async () => { if (await tentar(() => Sessao.pedir('utilizador_ativo', { id: u.id, ativo: !u.ativo }))) { avisar(u.ativo ? `${u.nome} já não entra na app.` : `${u.nome} pode voltar a entrar.`); listar(); } }; a.append(b); }
      li.append(a); return li;
    }));
    const nome = id => [...FSC.conceitos, ...FSC.aniversarios, ...FSC.fixos].find(k => k.id === id)?.nome || id;
    $('zona-registo').hidden = !d.registo.length;
    $('registo').replaceChildren(...d.registo.map(r => el('li', {}, el('strong', { textContent: r.tipo === 'jogo' ? r.descricao : 'Aniversário' }), el('span', { textContent: `${nome(r.conceito)}, ${r.formato === 'story' ? 'story' : 'publicação'}` }), el('span', { className: 'dica', textContent: `${r.por}, ${new Date(r.em).toLocaleString('pt-PT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` }))));
  }

  const t = /^#convite=([\w-]{20,100})$/.exec(location.hash)?.[1];
  addEventListener('hashchange', () => { if (/^#convite=/.test(location.hash)) location.reload(); });
  if (t) convite(t); else if (Sessao.ha()) abrir(true).catch(e => mostrarPorta(e.message)); else mostrarPorta();
}
