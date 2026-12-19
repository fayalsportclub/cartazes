/* Patrocinadores: logótipos do clube e os que entram em cada cartaz (até 5).
   Cada um apoia todos os escalões, os seniores, a formação ou um escalão. A app mostra os da equipa do jogo;
   quem faz o cartaz escolhe quais vão, e não o consegue guardar nem enviar sem escolher. */
window.Patrocinadores = (() => {
  const $ = i => document.getElementById(i), el = (t, o = {}, ...f) => { const e = Object.assign(document.createElement(t), o); e.append(...f); return e; };
  const MAX = 5, pedir = (a, d) => Sessao.pedir(a, d, 'cartazes-patrocinadores'); let lista = [], novo = null;
  const PARA = [['todos', 'Todos os escalões'], ['seniores', 'Seniores'], ['formacao', 'Formação'], ...['Seniores masculinos', 'Seniores femininos', 'Juniores', 'Juvenis', 'Iniciados', 'Infantis', 'Benjamins', 'Traquinas', 'Petizes'].map(x => [x, 'Só ' + x.toLowerCase()])];
  const opcoes = (s, v) => { s.append(...PARA.map(([a, b]) => new Option(b, a))); s.value = v; return s; }; opcoes($('patro-para'), 'todos');
  const C = () => window.Cartazes, serve = p => p.para === 'todos' || C().escaloes().some(e => p.para === e || p.para === (e.startsWith('Seniores') ? 'seniores' : 'formacao')), meus = () => lista.filter(serve);
  const escolhidos = () => { const l = meus().map(p => p.id), q = C().patrocinados(); return (q || []).filter(i => l.includes(i)).slice(0, MAX); };
  const decidido = () => !!C().patrocinados(), CARTAZ = { anuncio: 'no anúncio', onze: 'na equipa inicial', resultado: 'no resultado', agenda: 'na agenda', resultados: 'nos resultados', novos: 'na agenda da formação', novosres: 'nos resultados da formação' };
  const ramoDe = p => (p.ramo || '').trim().toLowerCase(), juntos = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l.at(-1)}`;
  /* Só avisa quando dois do mesmo ramo estão escolhidos para o mesmo cartaz. Não impede nada. */
  const concorrentes = ids => { const g = {}; for (const i of ids) { const p = lista.find(x => x.id === i); if (p && ramoDe(p)) (g[ramoDe(p)] ||= []).push(p); } return Object.values(g).filter(l => l.length > 1).map(l => `${juntos(l.map(p => p.nome))} são concorrentes (${l[0].ramo.trim().toLowerCase()}) e vão no mesmo cartaz.`); };
  const escolher = ids => { C().patrocinados(ids); mostrar(); };
  const dos = ids => (ids || []).map(i => lista.find(p => p.id === i)).filter(p => p?.img).slice(0, MAX);
  function mostrar() {
    if (!C()) return; const l = meus(), s = escolhidos(), adm = C().eu()?.papel === 'admin';
    $('patro-nota').textContent = !l.length ? `${C().escaloes().length ? `Ainda não há patrocinadores para ${Agenda.e(C().momento()) ? 'estes escalões' : C().escaloes()[0]}.` : 'Acrescenta os jogos para veres os patrocinadores.'}${adm && C().escaloes().length ? ' Acrescenta-os em baixo.' : ''}` : s.length ? `${s.length} de ${MAX} ${CARTAZ[C().momento()]}.` : decidido() ? 'Este cartaz vai sem patrocinadores.' : `Escolhe os que vão ${CARTAZ[C().momento()]}, até ${MAX}.`;
    const av = concorrentes(s); $('patro-aviso').hidden = !av.length; $('patro-aviso').textContent = av.join(' ');
    $('ramos').replaceChildren(...[...new Set(lista.map(p => (p.ramo || '').trim()).filter(Boolean))].sort().map(v => el('option', { value: v })));
    $('patro-nota').classList.remove('erro'); $('patro-atalhos').hidden = !l.length; $('patro-todos').hidden = l.length > MAX || l.length < 2;
    $('patro-nenhum').setAttribute('aria-pressed', decidido() && !s.length);
    $('patros').replaceChildren(...l.map(p => {
      const n = s.indexOf(p.id), b = el('button', { type: 'button', title: p.nome }, el('img', { src: p.logo, alt: p.nome })); b.setAttribute('aria-pressed', n >= 0); if (n >= 0) b.append(el('b', { textContent: n + 1 }));
      b.onclick = () => {
        if (n < 0 && s.length >= MAX) { $('patro-nota').textContent = 'Já tens 5 neste cartaz. Tira um para pores outro.'; return; }
        const k = [...$('patros').children].indexOf(b); escolher(n >= 0 ? s.filter(x => x !== p.id) : [...s, p.id]); $('patros').children[k]?.focus({ preventScroll: true });
      }; return b;
    }));
    $('patro-lista').replaceChildren(...lista.map(p => {
      const b = el('button', { type: 'button', className: 'leve apagar', textContent: 'Apagar' }); let t = 0; b.setAttribute('aria-label', `Apagar ${p.nome}`);
      b.onclick = async () => {
        if (!t) { b.textContent = 'Apagar mesmo?'; t = setTimeout(() => { t = 0; b.textContent = 'Apagar'; }, 5000); return; }
        clearTimeout(t); b.disabled = true; try { await pedir('apagar', { id: p.id }); lista = lista.filter(x => x !== p); C().patrocinados(null); mostrar(); } catch (e) { $('patro-erro').textContent = e.message; b.disabled = false; }
      };
      const q = opcoes(el('select'), p.para); q.setAttribute('aria-label', `Quem apoia ${p.nome}`);
      q.onchange = async () => { const antes = p.para; try { await pedir('para', { id: p.id, para: q.value }); p.para = q.value; C().patrocinados(null); mostrar(); } catch (e) { $('patro-erro').textContent = e.message; q.value = antes; } };
      const rm = el('input', { value: p.ramo || '', maxLength: 40, autocomplete: 'off', placeholder: 'Ramo, ex.: Viagens' }); rm.setAttribute('list', 'ramos'); rm.setAttribute('aria-label', `Ramo de ${p.nome}`);
      rm.onchange = async () => { const antes = p.ramo, v = rm.value.trim(); try { await pedir('ramo', { id: p.id, ramo: v }); p.ramo = v; mostrar(); } catch (e) { $('patro-erro').textContent = e.message; rm.value = antes; } };
      return el('li', {}, el('span', { textContent: p.nome }), q, b, rm);
    }));
  }
  /* Apara as margens vazias ou brancas, para todos os logótipos ficarem do tamanho certo, e reduz para guardar. */
  async function preparar(f) {
    const u = URL.createObjectURL(f), i = new Image();
    try {
      i.src = u; await i.decode(); const w0 = i.naturalWidth || 600, h0 = i.naturalHeight || 300, k = Math.min(1, 1400 / Math.max(w0, h0)), c = el('canvas', { width: Math.max(1, Math.round(w0 * k)), height: Math.max(1, Math.round(h0 * k)) });
      const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height);
      const { width: w, height: h } = c, d = x.getImageData(0, 0, w, h).data; let a = w, b = h, r = -1, s = -1, claro = 0, n = 0;
      for (let y = 0; y < h; y++) for (let z = 0; z < w; z++) { const q = (y * w + z) * 4; if (d[q + 3] < 24) continue; n++; if (Math.min(d[q], d[q + 1], d[q + 2]) > 240) { claro++; continue; } if (z < a) a = z; if (z > r) r = z; if (y < b) b = y; if (y > s) s = y; }
      if (r < 0 || (n - claro) / n < .004) throw new Error('Este logótipo é branco e não se vê na faixa. Carrega a versão a cores.');
      const cw = r - a + 1, ch = s - b + 1, e = Math.min(1, 560 / cw, 320 / ch), o = el('canvas', { width: Math.max(1, Math.round(cw * e)), height: Math.max(1, Math.round(ch * e)) }), ox = o.getContext('2d'); ox.imageSmoothingQuality = 'high'; ox.drawImage(c, a, b, cw, ch, 0, 0, o.width, o.height);
      const logo = o.toDataURL('image/png'); if (logo.length > 600000) throw new Error('Este logótipo é demasiado pesado. Usa uma versão mais simples.');
      return { logo, pequeno: Math.max(cw, ch) < 200 };
    } catch (e) { throw e instanceof DOMException || e.name === 'EncodingError' ? new Error('Este ficheiro não abre aqui. Usa PNG, JPG ou SVG.') : e; } finally { URL.revokeObjectURL(u); }
  }
  $('patro-ficheiro').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return; $('patro-erro').textContent = ''; novo = null; $('patro-novo').hidden = true;
    try { novo = await preparar(f); $('patro-previa').src = novo.logo; $('patro-novo').hidden = false; if (novo.pequeno) $('patro-erro').textContent = 'A imagem é pequena e pode ficar desfocada. Se tiveres outra maior, usa essa.'; if (!$('patro-nome').value.trim()) $('patro-nome').focus(); }
    catch (x) { $('patro-erro').textContent = x.message; }
  };
  $('patro-guardar').onclick = async () => {
    const nome = $('patro-nome').value.trim(), b = $('patro-guardar'); if (!nome) { $('patro-erro').textContent = 'Escreve o nome do patrocinador.'; $('patro-nome').focus(); return; }
    b.disabled = true; $('patro-erro').textContent = '';
    try {
      const r = await pedir('guardar', { nome, logo: novo.logo, para: $('patro-para').value, ramo: $('patro-ramo').value.trim() }), p = { id: r.id, nome, logo: novo.logo, para: $('patro-para').value, ramo: $('patro-ramo').value.trim() }; await juntar(p); novo = null; $('patro-nome').value = $('patro-ramo').value = ''; $('patro-novo').hidden = true;
      mostrar();
    } catch (x) { $('patro-erro').textContent = x.message; } b.disabled = false;
  };
  $('patro-todos').onclick = () => escolher(meus().map(p => p.id)); $('patro-nenhum').onclick = () => escolher([]);
  async function juntar(p) { const i = new Image(); i.src = p.logo; try { await i.decode(); p.img = i; } catch { /* fica fora do cartaz */ } lista = [...lista.filter(x => x.id !== p.id), p].sort((a, b) => a.nome.localeCompare(b.nome, 'pt')); }
  return {
    mostrar, doJogo: () => escolhidos(),
    porEscolher() { if (!meus().length || decidido()) return false; const n = $('patro-nota'); n.textContent = 'Falta escolher os patrocinadores deste cartaz. Se não levar nenhum, toca em "Nenhum".'; n.classList.add('erro'); $('zona-patro').scrollIntoView({ block: 'center' }); return true; },
    imagens: ids => dos(ids).map(p => p.img), nomes: ids => dos(ids).map(p => p.nome).join(', ').replace(/, ([^,]*)$/, ' e $1'),
    async entrar() { lista = []; try { for (const p of (await pedir('lista')).lista || []) await juntar(p); } catch { /* os cartazes funcionam sem patrocinadores */ } mostrar(); if (lista.length) C().patrocinados(null); }
  };
})();
