/* Entrada, sessão e pedidos ao servidor. As permissões são verificadas no servidor; aqui só se mostra o que cada um pode usar. */
window.Sessao = (() => {
  const URL_ = 'https://rtpnvhjddmcjmomztens.supabase.co', CHAVE = 'sb_publishable_9HCun4DmFFCfZ6J3_qSqFw_ZA4EBleY'; // chave pública, feita para estar no browser
  const DOMINIO = 'cartazes.fayalsportclub.pt', LOJA = 'fsc-cartazes-sessao';
  let s = null, renovar = null, aoSair = () => {};
  try { s = JSON.parse(localStorage.getItem(LOJA)); } catch { /* sem armazenamento, pede a entrada */ }
  const gravar = v => { s = v; try { v ? localStorage.setItem(LOJA, JSON.stringify(v)) : localStorage.removeItem(LOJA); } catch { /* sessão só nesta página */ } };
  async function http(caminho, corpo, jwt) {
    let r; try { r = await fetch(URL_ + caminho, { method: 'POST', headers: { apikey: CHAVE, 'Content-Type': 'application/json', ...(jwt ? { Authorization: 'Bearer ' + jwt } : {}) }, body: JSON.stringify(corpo || {}) }); }
    catch { throw Object.assign(new Error('Sem ligação ao servidor. Verifica a internet e tenta outra vez.'), { estado: 0 }); }
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(d.erro || 'Algo falhou no servidor. Tenta outra vez.'), { estado: r.status, codigo: d.error_code });
    return d;
  }
  const guardar = d => gravar({ a: d.access_token, r: d.refresh_token, ate: Date.now() + d.expires_in * 1000 });
  async function token(forcar) {
    if (!s) throw Object.assign(new Error('Entra outra vez.'), { estado: 401 });
    if (!forcar && s.ate - Date.now() > 60000) return s.a;
    renovar ||= http('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.r }).then(guardar).catch(e => { if (e.estado) throw Object.assign(new Error('A sessão terminou. Entra outra vez.'), { estado: 401 }); throw e; }).finally(() => renovar = null);
    await renovar; return s.a;
  }
  async function pedir(acao, dados, funcao = 'cartazes') {
    try {
      try { return await http('/functions/v1/' + funcao, { acao, ...dados }, await token()); }
      catch (e) { if (e.estado !== 401 || !s) throw e; return await http('/functions/v1/' + funcao, { acao, ...dados }, await token(true)); }
    } catch (e) { if (e.estado === 401) { gravar(null); aoSair(e.message); } throw e; }
  }
  return {
    ha: () => !!s, pedir, aoSair: f => aoSair = f,
    ligacao: (acao, dados) => pedir(acao, dados, 'cartazes-api'),
    async carregar(caminho, chave, ficheiro) {
      let r; try { r = await fetch(`${URL_}/storage/v1/object/upload/sign/cartazes/${encodeURIComponent(caminho)}?token=${encodeURIComponent(chave)}`, { method: 'PUT', headers: { 'Content-Type': ficheiro.type }, body: ficheiro }); } catch { r = null; }
      if (!r?.ok) throw Object.assign(new Error('A imagem não foi enviada. Verifica a internet e tenta outra vez.'), { estado: r?.status || 0 });
    },
    publico: (acao, dados) => http('/functions/v1/cartazes', { acao, ...dados }),
    async entrar(u, senha) {
      try { guardar(await http('/auth/v1/token?grant_type=password', { email: `${u.trim().toLowerCase()}@${DOMINIO}`, password: senha })); }
      catch (e) { throw e.estado === 400 ? new Error('Utilizador ou palavra-passe errados.') : e.estado === 429 ? new Error('Demasiadas tentativas. Espera uns minutos.') : e; }
    },
    sair() { const a = s?.a; gravar(null); if (a) fetch(URL_ + '/auth/v1/logout?scope=local', { method: 'POST', headers: { apikey: CHAVE, Authorization: 'Bearer ' + a } }).catch(() => {}); }
  };
})();
