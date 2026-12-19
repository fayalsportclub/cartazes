/* Ligação à FSC Digital: abrir um jogo a partir de um link, enviar cartazes, aprovar e gerir a chave. Formato em docs/api-fsc-digital.md */
{
  const $ = i => document.getElementById(i), el = (t, o = {}, ...f) => { const e = Object.assign(document.createElement(t), o); e.append(...f); return e; };
  const C = () => window.Cartazes, admin = () => C().eu()?.papel === 'admin', tentar = async (a, d) => { try { return await Sessao.ligacao(a, d); } catch (e) { if (e.estado !== 401) avisar(e.message); return null; } };
  const ESTADO = { por_aprovar: 'Por aprovar', pronto: 'Na FSC Digital, por publicar', publicado: 'Publicado' };

  // ---------- abrir um jogo a partir da FSC Digital: #jogo?escalao=…&prova=…&adversario=…&data=…&hora=…&campo=…&casa=1&jogoId=… ----------
  function escalao(q) {
    const livre = (q.get('escalao') || '').trim().slice(0, 60); if (livre) return livre;
    const id = (q.get('equipaId') || '').toLowerCase(); if (!id) return '';
    const e = ['seniores', 'juniores', 'juvenis', 'iniciados', 'infantis', 'benjamins', 'traquinas', 'petizes'].find(x => id.includes(x)); if (!e) return '';
    const mod = /^(basquetebol|voleibol)/.exec(id)?.[0], g = id.includes('feminin') ? ' femininos' : ' masculinos', n = e[0].toUpperCase() + e.slice(1);
    return n + (e === 'seniores' || mod ? g : '') + (mod ? `, ${mod}` : '');
  }
  function lerLink() {
    const m = /^#jogo\?(.+)$/.exec(location.hash); if (!m) return;
    const q = new URLSearchParams(m[1]), t = (k, n) => (q.get(k) || '').trim().slice(0, n), d = {};
    const e = escalao(q), data = t('data', 30).slice(0, 10), h = /^(\d{1,2})[:h](\d\d)/.exec(t('hora', 12)), j = t('jornada', 30);
    if (e) d.escalao = e; if (/^\d{4}-\d\d-\d\d$/.test(data)) d.data = data; if (h) d.hora = h[1].padStart(2, '0') + ':' + h[2];
    if (t('adversario', 80)) d.adversario = t('adversario', 80); if (t('campo', 80)) d.campo = t('campo', 80);
    if (t('prova', 60)) d.competicao = t('prova', 60) + (j ? `, ${/^\d+$/.test(j) ? j + '.ª jornada' : j}` : '');
    const c = t('casa', 10).toLowerCase(); if (c) d.casa = ['1', 'true', 'casa', 'sim'].includes(c);
    d.referencia = t('jogoId', 80);
    history.replaceState(null, '', location.pathname); C().jogo(d);
    avisar(d.adversario ? `Jogo com ${d.adversario} carregado da FSC Digital. Confirma os dados e junta a foto.` : 'O link da FSC Digital veio incompleto. Confirma os dados.');
  }
  addEventListener('hashchange', () => { if (document.body.classList.contains('dentro')) lerLink(); });

  // ---------- enviar ----------
  const caixa = $('enviar-caixa');
  function legenda(a) {
    const t = FSC.data(a.dados.data, a.dados.hora), d = a.dados;
    if (d.jogos) return Agenda.legenda(a);
    if (a.tipo === 'aniversario') return `Parabéns, ${d.nome}! 💚\n\n${a.frase}\n\n#FayalSportClub #CrerEQuerer`;
    const bola = /basquet/i.test(d.escalao) ? '🏀' : /v[oó]lei/i.test(d.escalao) ? '🏐' : '⚽', apoio = (n => n ? `\n\n🤝 Com o apoio de ${n}` : '')(Patrocinadores.nomes(d.patrocinadores)), prova = `🏆 ${[d.escalao, d.competicao].filter(Boolean).join(', ')}`, fim = apoio + '\n\n#FayalSportClub #CrerEQuerer';
    if (a.conceito === 'resultado') { // sempre o mesmo texto, ganhe quem ganhar
      const n = +d.golos, m = +d.golosAdv, so = FSC.goleada(d), g = !so && d.marcadores?.trim();
      return `Resultado final\n\n${bola} ${so ? `${d.casa ? `Fayal SC × ${d.adversario}` : `${d.adversario} × Fayal SC`}\nVitória do ${so > 0 ? 'Fayal SC' : d.adversario}` : d.casa ? `Fayal SC ${n}–${m} ${d.adversario}` : `${d.adversario} ${m}–${n} Fayal SC`}${d.nota?.trim() ? `\n${d.nota.trim()}` : ''}${g ? `\nMarcadores do Fayal: ${g}` : ''}\n${prova}\n📅 ${FSC.Cap(t.longa)}\n📍 ${d.campo}${fim}`;
    }
    return `${a.conceito === 'onze' ? (FSC.quantos(d.tatica) === 11 ? 'O nosso onze inicial.' : 'A nossa equipa inicial.') : a.frase}\n\n${/basquet/i.test(d.escalao) ? '🏀' : /v[oó]lei/i.test(d.escalao) ? '🏐' : '⚽'} ${d.casa ? `Fayal SC × ${d.adversario}` : `${d.adversario} × Fayal SC`}\n🏆 ${[d.escalao, d.competicao].filter(Boolean).join(', ')}\n📅 ${FSC.Cap(t.longa)}, ${t.hora}\n📍 ${d.campo}${fim}`;
  }
  let atual = null; const feitos = new Set(), escolhidos = () => [...document.querySelectorAll('[name=env-formato]:checked')].map(x => x.value);
  document.querySelectorAll('[name=env-formato]').forEach(x => x.onchange = () => $('enviar-ok').disabled = !escolhidos().length);
  $('enviar').onclick = () => {
    atual = C().atual(); if (!atual) return;
    const c = $('enviar-previa'); C().pintar(c, atual, .5); feitos.clear(); document.querySelectorAll('[name=env-formato]').forEach(x => { x.checked = true; x.disabled = false; }); $('enviar-ok').disabled = false; $('legenda').value = legenda(atual); $('enviar-erro').textContent = ''; $('sem-foto').hidden = !!atual.foto || C().semFoto(atual.conceito);
    $('enviar-nota').textContent = admin() ? 'O cartaz fica disponível na FSC Digital, que o publica nas redes sociais do clube.' : 'Um administrador aprova o cartaz antes de seguir para a FSC Digital.';
    $('enviar-ok').textContent = admin() ? 'Enviar para a FSC Digital' : 'Enviar para aprovação'; caixa.showModal();
  };
  $('enviar-nao').onclick = () => caixa.close();
  $('enviar-ok').onclick = async () => {
    const b = $('enviar-ok'), a = atual, rot = b.textContent, d = a.dados; b.disabled = true; b.textContent = 'A enviar…'; $('enviar-erro').textContent = '';
    const l = escolhidos();
    try {
      let estado = '';
      for (const formato of l.filter(f => !feitos.has(f))) {
        const c = document.createElement('canvas'); C().pintar(c, { ...a, formato }, 4 / 3);
        const img = await new Promise((r, x) => c.toBlob(v => v ? r(v) : x(new Error('Não foi possível criar a imagem.')), 'image/jpeg', .93)); c.width = c.height = 0;
        const jogo = a.tipo === 'jogo', tipo = a.conceito === 'onze' ? 'Equipa inicial: ' : '', equipas = d.casa ? ['Fayal SC', d.adversario] : [d.adversario, 'Fayal SC'];
        const e = await Sessao.ligacao('envio_criar', { tipo: d.jogos ? 'agenda' : a.tipo, conceito: a.conceito, formato, data: d.data, referencia: d.referencia || '', legenda: $('legenda').value.slice(0, 2200),
          titulo: d.jogos ? Agenda.titulo(a) : !jogo ? `Aniversário de ${d.nome}` : a.conceito === 'resultado' ? FSC.goleada(d) ? `Resultado: ${equipas.join(' × ')}` : `Resultado: ${equipas[0]} ${+(d.casa ? d.golos : d.golosAdv)}–${+(d.casa ? d.golosAdv : d.golos)} ${equipas[1]}` : tipo + equipas.join(' × '),
          dados: d.jogos ? Agenda.envio(d) : jogo ? { escalao: d.escalao, prova: d.competicao, adversario: d.adversario, hora: d.hora, campo: d.campo, emCasa: d.casa } : {} });
        await Sessao.carregar(e.caminho, e.token, img);
        estado = (await Sessao.ligacao('envio_concluir', { id: e.id })).estado; feitos.add(formato); C().usado({ ...a, formato });
        const x = document.querySelector(`[name=env-formato][value=${formato}]`); x.disabled = true; // já seguiu: não se repete se o outro falhar
      }
      const n = l.length > 1 ? 'Os dois formatos foram enviados' : 'Cartaz enviado';
      caixa.close(); avisar(estado === 'pronto' ? `${n} para a FSC Digital.` : `${n}. Falta um administrador aprovar.`);
    } catch (e) { if (e.estado === 401) caixa.close(); $('enviar-erro').textContent = feitos.size ? `${e.message} Um dos formatos já seguiu; o botão envia só o que falta.` : e.message; }
    b.disabled = false; b.textContent = rot;
  };

  // ---------- cartazes enviados ----------
  const contar = n => { $('por-aprovar').textContent = n ? ` (${n} por aprovar)` : ''; $('conta').classList.toggle('tem', !!n); };
  async function enviados(soContar) {
    const r = soContar ? await Sessao.ligacao('envios').catch(() => null) : await tentar('envios'); if (!r) return;
    contar(admin() ? r.envios.filter(e => e.estado === 'por_aprovar').length : 0); if (soContar) return;
    $('sem-envios').hidden = !!r.envios.length;
    $('grelha-envios').replaceChildren(...r.envios.map(e => {
      const im = el('img', { alt: e.titulo, loading: 'lazy' }); if (e.imagem) im.src = e.imagem; im.className = e.formato;
      const a = el('article', { className: 'env' }, im, el('h3', { textContent: e.titulo }), el('p', { className: 'est ' + e.estado, textContent: ESTADO[e.estado] }), el('p', { className: 'dica', textContent: `${e.por}, ${new Date(e.em).toLocaleString('pt-PT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` })), l = el('div', { className: 'linha' });
      if (/^https:\/\//.test(e.ligacao || '')) a.append(el('a', { href: e.ligacao, target: '_blank', rel: 'noopener', textContent: 'Ver publicação' }));
      if (e.estado === 'por_aprovar' && admin()) {
        const t = el('textarea', { value: e.legenda, rows: 5, maxLength: 2200 }); t.setAttribute('aria-label', 'Legenda'); a.append(t);
        const b = el('button', { type: 'button', className: 'forte', textContent: 'Aprovar' }); b.onclick = async () => { b.disabled = true; if (await tentar('envio_aprovar', { id: e.id, legenda: t.value })) avisar('Aprovado. O cartaz já está disponível na FSC Digital.'); enviados(); }; l.append(b);
      }
      if (e.estado !== 'publicado' && (admin() || e.meu)) { const b = el('button', { type: 'button', className: 'leve apagar', textContent: 'Retirar' }); b.onclick = async () => { b.disabled = true; if (await tentar('envio_retirar', { id: e.id })) avisar('Cartaz retirado.'); enviados(); }; l.append(b); }
      a.append(l); return a;
    }));
  }
  $('ir-envios').onclick = () => { $('menu-conta').hidden = true; C().ver('envios'); enviados(); };

  // ---------- próximos aniversários ----------
  async function proximos() {
    const r = await Sessao.ligacao('aniversarios').catch(() => null), l = r?.lista || []; $('proximos').hidden = !l.length; const hoje = new Date(), h = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
    $('lista-proximos').replaceChildren(...l.map(p => { const t = FSC.data(p.data), b = el('button', { type: 'button' }, el('strong', { textContent: p.nome }), el('span', { textContent: `${p.data === h ? 'Hoje' : `${t.num} ${t.mes.slice(0, 3)}`}${p.papel ? ', ' + p.papel : ''}${p.foto ? ', com foto' : ''}` })); b.onclick = () => { C().aniversario({ nome: p.nome, papel: p.papel, idade: p.idade || '', data: p.data, referencia: p.referencia }); if (p.foto) C().fotoDe(p.referencia, async () => (await Sessao.ligacao('aniversario_foto', { referencia: p.referencia })).url); }; return el('li', {}, b); }));
  }

  // ---------- chave ----------
  async function ligacao() {
    Sessao.ligacao('alertas').then(r => { $('alertas').value = r.valor; }).catch(() => {});
    const r = await tentar('ligacao'); if (!r) return; const q = s => new Date(s).toLocaleString('pt-PT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    $('lig-estado').textContent = !r.chave ? 'Ainda não há chave. A FSC Digital não consegue ligar-se.' : r.chave.ultimo_uso ? `Ligada. Último pedido da FSC Digital: ${q(r.chave.ultimo_uso)}.` : `Chave criada a ${q(r.chave.criada_em)}. A FSC Digital ainda não fez nenhum pedido.`;
    $('lig-aniv').textContent = r.aniversarios ? `${r.aniversarios} ${r.aniversarios === 1 ? 'aniversário recebido, atualizado' : 'aniversários recebidos, atualizados'} a ${q(r.aniversarios_em)}.` : 'Ainda não chegaram aniversários.'; $('criar-chave').textContent = r.chave ? 'Trocar a chave' : 'Criar chave'; $('criar-chave').dataset.ha = r.chave ? '1' : '';
  }
  $('alertas').onchange = async e => { const r = await tentar('alertas', { valor: e.target.value }); if (r) { e.target.value = r.valor; avisar(r.valor ? 'Emails de alerta guardados.' : 'Alertas por email desligados.'); } };
  let certeza = 0;
  $('criar-chave').onclick = async e => {
    const b = e.target; if (b.dataset.ha && !certeza) { b.textContent = 'Trocar mesmo? A atual deixa de funcionar'; certeza = setTimeout(() => { certeza = 0; ligacao(); }, 6000); return; }
    clearTimeout(certeza); certeza = 0; const r = await tentar('chave_criar'); if (!r) return; $('chave').value = r.chave; $('caixa-chave').hidden = false; ligacao();
  };
  $('copiar-chave').onclick = async () => { try { await navigator.clipboard.writeText($('chave').value); $('copiar-chave').textContent = 'Copiada'; } catch { $('chave').select(); avisar('Copia a chave selecionada.'); } };
  $('ir-utilizadores').addEventListener('click', () => { $('caixa-chave').hidden = true; $('chave').value = ''; $('copiar-chave').textContent = 'Copiar'; ligacao(); });

  window.Envios = { legenda, entrar() { Patrocinadores.entrar(); lerLink(); proximos(); if (admin()) enviados(true); } };
}
