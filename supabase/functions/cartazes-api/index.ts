// Ligação Cartazes <-> FSC Digital. Dois tipos de acesso, nunca misturados:
//  1) servidor da FSC Digital, com x-api-key: GET /estado, GET /cartazes, POST /cartazes/{id}/publicado, POST /aniversarios, PUT /aniversarios/{jogadorId}/foto
//  2) utilizadores da app, com a sua sessão: POST / com { acao }
//  3) robô dos aniversários (GitHub Actions deste repositório): POST /robo/..., com o token OIDC que o GitHub assina. Não há chave guardada.
// Especificação: docs/api-fsc-digital.md
import { createClient } from "npm:@supabase/supabase-js@2";
import postgres from "npm:postgres@3.4.7";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5.9.6";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 2, idle_timeout: 20 });
const pasta = sb.storage.from("cartazes"), fotos = sb.storage.from("cartazes-fotos");

const CAB = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
class Erro extends Error { constructor(public estado: number, m: string) { super(m); } }
const resp = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: CAB });
const texto = (v: unknown, max: number, min = 0) => { const s = typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : ""; if (s.length < min || s.length > max) throw new Erro(400, "Dados inválidos."); return s; };
const uuid = (v: unknown) => { const s = String(v ?? ""); if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)) throw new Erro(404, "Cartaz não encontrado."); return s; };
const hash = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const link = (v: unknown) => { const s = texto(v ?? "", 500); if (s && !/^https:\/\//.test(s)) throw new Erro(400, "O url tem de começar por https://"); return s || null; };
// deno-lint-ignore no-explicit-any
type Obj = any;

async function imagens(ids: string[], segundos: number): Promise<Record<string, string>> {
  if (!ids.length) return {};
  const { data, error } = await pasta.createSignedUrls(ids.map((i) => i + ".jpg"), segundos);
  if (error) throw error;
  return Object.fromEntries(data.filter((d) => d.signedUrl).map((d) => [String(d.path).replace(/\.jpg$/, ""), d.signedUrl]));
}

// ---------- fotos dos aniversariantes ----------
// Só existem com autorização e de 14 dias antes até 3 dias depois do aniversário. O nome do ficheiro é um hash do jogadorId.
const ANTES = 14, DEPOIS = 3, MAX_FOTO = 8 * 1024 * 1024;
const ficheiro = (ref: string) => hash("foto:" + ref);
// a.dia/a.mes calha entre hoje - DEPOIS e hoje + ANTES
const naJanela = () => sql`exists (select 1 from generate_series(${-DEPOIS}::int, ${ANTES}::int) n, lateral (select (now() at time zone 'Atlantic/Azores')::date + n as d) x where extract(month from x.d) = a.mes and extract(day from x.d) = a.dia)`;
async function apagarFoto(ref: string) {
  const { error } = await fotos.remove([await ficheiro(ref)]); if (error) throw error;
  await sql`update cartazes.aniversarios set foto_em = null where referencia = ${ref}`;
}
async function limparFotos() { for (const a of await sql`select a.referencia from cartazes.aniversarios a where a.foto_em is not null and not ${naJanela()}`) await apagarFoto(a.referencia); }
// Sem autorização, os cartazes ainda por publicar também saem.
async function retirarCartazes(ref: string) {
  const l = await sql`update cartazes.envios set estado = 'retirado', mudado_em = now() where tipo = 'aniversario' and referencia = ${ref} and estado in ('a_enviar','por_aprovar','pronto') returning id`;
  if (l.length) await pasta.remove(l.map((x) => x.id + ".jpg"));
}
const tipoImagem = (b: Uint8Array) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? "image/jpeg" : b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 ? "image/png" : b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50 ? "image/webp" : null;

// ---------- 1) servidor da FSC Digital ----------
async function externo(req: Request, caminho: string): Promise<Response> {
  const chave = req.headers.get("x-api-key") ?? "";
  const [k] = chave.length >= 30 ? await sql`update cartazes.chaves set ultimo_uso = now() where hash = ${await hash(chave)} returning id` : [];
  if (!k) throw new Erro(401, "Chave inválida.");
  const url = new URL(req.url);

  if (req.method === "GET" && caminho === "/estado") {
    const [n] = await sql`select (select count(*)::int from cartazes.envios where estado = 'pronto') prontos, (select count(*)::int from cartazes.aniversarios) aniversarios`;
    return resp({ ok: true, ...n });
  }
  if (req.method === "GET" && caminho === "/cartazes") {
    const estado = url.searchParams.get("estado") ?? "pronto", jogo = url.searchParams.get("jogoId");
    if (!["pronto", "publicado"].includes(estado)) throw new Erro(400, "O estado tem de ser pronto ou publicado.");
    const l = await sql`select id, tipo, estado, formato, referencia, titulo, legenda, dados, to_char(data, 'YYYY-MM-DD') as data, em, ligacao from cartazes.envios
      where estado = ${estado} ${estado === "pronto" ? sql`and (tipo <> 'aniversario' or data = (now() at time zone 'Atlantic/Azores')::date)` : sql``} ${jogo ? sql`and tipo = 'jogo' and referencia = ${jogo}` : sql``} order by em ${estado === "publicado" ? sql`desc` : sql`asc`} limit 100`;
    const im = await imagens(l.map((c) => c.id), 86400), ate = new Date(Date.now() + 86400e3).toISOString();
    return resp({ cartazes: l.filter((c) => im[c.id]).map((c) => ({
      id: c.id, tipo: c.tipo, estado: c.estado, formato: c.formato, jogoId: c.tipo === "jogo" ? c.referencia : null, titulo: c.titulo, legenda: c.legenda, data: c.data,
      ...(c.tipo === "jogo" ? { jogo: c.dados } : c.tipo === "agenda" ? { jogos: c.dados.jogos } : {}), imagem: { url: im[c.id], expiraEm: ate, tipo: "image/jpeg", largura: 1440, altura: c.formato === "story" ? 2560 : 1800 }, criadoEm: c.em, publicacaoUrl: c.ligacao })) });
  }
  const pub = /^\/cartazes\/([^/]+)\/publicado$/.exec(caminho);
  if (req.method === "POST" && pub) {
    const c = await req.json().catch(() => ({})), id = uuid(pub[1]);
    const [u] = await sql`update cartazes.envios set estado = 'publicado', ligacao = coalesce(${link(c?.url)}, ligacao), mudado_em = now() where id = ${id} and estado in ('pronto','publicado') returning id`;
    if (!u) throw new Erro(409, "Este cartaz não existe ou já foi retirado.");
    return resp({ ok: true });
  }
  if (req.method === "POST" && caminho === "/aniversarios") {
    const c = await req.json().catch(() => null);
    if (!Array.isArray(c) || c.length > 1000) throw new Erro(400, "Envia uma lista com 1000 pessoas no máximo.");
    const r = { guardados: 0, retirados: 0, erros: [] as Obj[] };
    for (const p of c) {
      const ref = String(p?.jogadorId ?? "").trim();
      try {
        if (!ref || ref.length > 80) throw new Erro(400, "jogadorId em falta");
        if (p.ativo === false) { await retirarCartazes(ref); if ((await sql`select 1 from cartazes.aniversarios where referencia = ${ref} and foto_em is not null`).length) await apagarFoto(ref); r.retirados += (await sql`delete from cartazes.aniversarios where referencia = ${ref}`).count; continue; }
        const dia = Number(p.dia), mes = Number(p.mes), max = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mes - 1];
        if (!Number.isInteger(dia) || !Number.isInteger(mes) || !max || dia < 1 || dia > max) throw new Erro(400, "dia ou mes inválido");
        const nome = String(p.nome ?? "").trim(), papel = String(p.escalao ?? "").trim().slice(0, 60);
        if (nome.length < 2 || nome.length > 80) throw new Erro(400, "nome inválido");
const autoriza = p.autorizaFoto === true, idade = p.idade == null ? null : Number(p.idade);
        if (idade !== null && (!Number.isInteger(idade) || idade < 1 || idade > 110)) throw new Erro(400, "idade inválida");
        if (!autoriza && (await sql`select 1 from cartazes.aniversarios where referencia = ${ref} and autoriza_foto`).length) await retirarCartazes(ref);
        if (!autoriza && (await sql`select 1 from cartazes.aniversarios where referencia = ${ref} and foto_em is not null`).length) await apagarFoto(ref);
        await sql`insert into cartazes.aniversarios (referencia, nome, papel, dia, mes, idade, autoriza_foto) values (${ref}, ${nome}, ${papel}, ${dia}, ${mes}, ${idade}, ${autoriza}) on conflict (referencia) do update set nome = excluded.nome, papel = excluded.papel, dia = excluded.dia, mes = excluded.mes, idade = excluded.idade, autoriza_foto = excluded.autoriza_foto, mudado_em = now()`;
        r.guardados++;
      } catch (e) { if (!(e instanceof Erro)) throw e; r.erros.push({ jogadorId: ref || null, erro: e.message }); }
    }
    await limparFotos();
    const falta = await sql`select a.referencia from cartazes.aniversarios a where a.autoriza_foto and a.foto_em is null and ${naJanela()} order by a.referencia`;
    return resp({ ...r, enviarFoto: falta.map((a) => a.referencia) });
  }
  const fot = /^\/aniversarios\/([^/]+)\/foto$/.exec(caminho);
  if (fot && (req.method === "PUT" || req.method === "DELETE")) {
    let ref = ""; try { ref = decodeURIComponent(fot[1]); } catch { /* fica vazio */ }
    const [a] = await sql`select a.autoriza_foto, ${naJanela()} as perto from cartazes.aniversarios a where a.referencia = ${ref}`;
    if (!a) throw new Erro(404, "Pessoa desconhecida. Envia-a primeiro em POST /aniversarios.");
    if (req.method === "DELETE") { await retirarCartazes(ref); await apagarFoto(ref); return resp({ ok: true }); }
    if (!a.autoriza_foto) throw new Erro(403, "Sem autorização para usar a foto (autorizaFoto).");
    if (!a.perto) throw new Erro(409, "Só se guardam fotos de quem faz anos nos próximos 14 dias.");
    if (Number(req.headers.get("content-length") ?? 0) > 4 * MAX_FOTO) { await req.body?.cancel(); throw new Erro(413, "A foto tem mais de 8 MB."); } // até aí lê-se tudo, para quem envia receber a resposta
    const b = new Uint8Array(await req.arrayBuffer()), tipo = tipoImagem(b);
    if (b.length > MAX_FOTO) throw new Erro(413, "A foto tem mais de 8 MB.");
    if (!tipo) throw new Erro(415, "A foto tem de ser JPEG, PNG ou WebP, enviada diretamente no corpo do pedido.");
    const { error } = await fotos.upload(await ficheiro(ref), b, { contentType: tipo, upsert: true });
    if (error) throw error;
    const [g] = await sql`update cartazes.aniversarios set foto_em = now() where referencia = ${ref} and autoriza_foto returning 1`;
    if (!g) { await apagarFoto(ref); throw new Erro(403, "Sem autorização para usar a foto (autorizaFoto)."); }
    return resp({ ok: true });
  }
  throw new Erro(404, "Endereço desconhecido.");
}

// ---------- 3) robô dos aniversários ----------
const GITHUB = createRemoteJWKSet(new URL("https://token.actions.githubusercontent.com/.well-known/jwks"));
async function robo(req: Request, caminho: string): Promise<Response> {
  try {
    const { payload: t } = await jwtVerify((req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, ""), GITHUB, { issuer: "https://token.actions.githubusercontent.com", audience: "cartazes-api" });
    if (t.repository_id !== "1502202468" || t.ref !== "refs/heads/main" || t.workflow_ref !== "fayalsportclub/cartazes/.github/workflows/aniversarios.yml@refs/heads/main" || !["schedule", "workflow_dispatch"].includes(String(t.event_name))) throw new Error("origem");
  } catch { throw new Erro(401, "Acesso recusado."); }
  if (req.method !== "POST") throw new Erro(405, "Pedido inválido.");
  const c = await req.json().catch(() => ({})), [{ hoje }] = await sql`select to_char(now() at time zone 'Atlantic/Azores', 'YYYY-MM-DD') as hoje`;

  if (caminho === "/robo/tarefas") {
    await limpar(); await limparFotos();
    // envios do robô que ficaram a meio, e cartazes de aniversários que já passaram
    const velhos = await sql`delete from cartazes.envios where automatico and estado = 'a_enviar' returning id`, passados = await sql`update cartazes.envios set estado = 'retirado', mudado_em = now() where tipo = 'aniversario' and data < ${hoje}::date and estado in ('por_aprovar','pronto') returning id`;
    const fora = [...velhos, ...passados].map((x) => x.id + ".jpg"); if (fora.length) await pasta.remove(fora);
    const l = await sql`select a.referencia, a.nome, a.papel, a.idade, to_char(x.d, 'YYYY-MM-DD') as data, f.formato from generate_series(0, 1) n, lateral (select ${hoje}::date + n as d) x
      join cartazes.aniversarios a on a.mes = extract(month from x.d) and a.dia = extract(day from x.d) cross join (values ('post'), ('story')) f(formato)
      where a.autoriza_foto and a.foto_em is not null and not exists (select 1 from cartazes.envios e where e.tipo = 'aniversario' and e.referencia = a.referencia and e.data = x.d and e.formato = f.formato) order by x.d, a.nome, f.formato`;
    const p = new Map<string, Obj>();
    for (const { formato, ...a } of l) { const k = a.referencia + a.data; if (!p.has(k)) p.set(k, { ...a, formatos: [] }); p.get(k).formatos.push(formato); }
    for (const a of p.values()) { const { data, error } = await fotos.createSignedUrl(await ficheiro(a.referencia), 1800); if (error) throw error; a.foto = data.signedUrl; }
    const [y] = await sql`select valor from cartazes.config where chave = 'layout_aniversario'`;
    return resp({ layout: y?.valor ?? "dia", gerar: [...p.values()] });
  }
  if (caminho === "/robo/envio") {
    const ref = texto(c.referencia, 80, 1), formato = c.formato === "story" ? "story" : "post", data = texto(c.data, 10, 10);
    const [a] = await sql`select nome from cartazes.aniversarios where referencia = ${ref} and autoriza_foto and foto_em is not null`;
    if (!a || !/^\d{4}-\d\d-\d\d$/.test(data)) throw new Erro(409, "Já não há autorização ou foto.");
    const [e] = await sql`insert into cartazes.envios (tipo, conceito, formato, referencia, titulo, legenda, data, automatico) values ('aniversario', ${texto(c.conceito, 60, 1)}, ${formato}, ${ref}, ${`Aniversário de ${a.nome}, ${data.slice(8)}/${data.slice(5, 7)}`}, ${texto(c.legenda, 2200)}, ${data}, true) returning id`;
    const { data: s, error } = await pasta.createSignedUploadUrl(e.id + ".jpg"); if (error) throw error;
    return resp({ id: e.id, url: s.signedUrl });
  }
  if (caminho === "/robo/concluir") {
    const id = uuid(c.id); if (!(await pasta.exists(id + ".jpg")).data) throw new Erro(400, "A imagem não chegou ao servidor.");
    const [e] = await sql`update cartazes.envios set estado = 'por_aprovar', mudado_em = now() where id = ${id} and automatico and estado = 'a_enviar' returning id`;
    if (!e) throw new Erro(409, "Este envio já foi tratado."); return resp({ ok: true });
  }
  // alerta: aniversários de hoje que ninguém validou; cada cartaz só é avisado uma vez
  if (caminho === "/robo/alerta") {
    const l = await sql`select distinct titulo from cartazes.envios where tipo = 'aniversario' and data = ${hoje}::date and estado = 'por_aprovar' and alertado_em is null order by titulo`, [x] = await sql`select valor from cartazes.config where chave = 'alerta_emails'`;
    return resp({ para: x?.valor ?? "", cartazes: l.map((e) => e.titulo) });
  }
  if (caminho === "/robo/alertado") { await sql`update cartazes.envios set alertado_em = now() where tipo = 'aniversario' and data = ${hoje}::date and estado = 'por_aprovar' and alertado_em is null`; return resp({ ok: true }); }
  throw new Erro(404, "Endereço desconhecido.");
}

// ---------- 2) utilizadores da app ----------
async function quem(req: Request): Promise<Obj> {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jwt) throw new Erro(401, "Entra outra vez.");
  const { data, error } = await sb.auth.getUser(jwt);
  if (error || !data.user) throw new Erro(401, "Entra outra vez.");
  const [u] = await sql`select id, nome, papel, ativo from cartazes.utilizadores where auth_id = ${data.user.id}`;
  if (!u) throw new Erro(403, "Esta conta não tem acesso aos cartazes.");
  if (!u.ativo) throw new Erro(403, "A tua conta está suspensa. Fala com o administrador.");
  return u;
}
async function limpar() { // imagens com mais de 90 dias e envios que ficaram a meio
  const l = await sql`delete from cartazes.envios where em < now() - interval '90 days' or (estado = 'a_enviar' and em < now() - interval '1 day') returning id`;
  if (l.length) await pasta.remove(l.map((x) => x.id + ".jpg"));
}

const ACOES: Record<string, { admin?: boolean; f: (eu: Obj, c: Obj) => Promise<unknown> }> = {
  envio_criar: { f: async (eu, c) => {
    const tipo = ["aniversario", "agenda"].includes(c.tipo) ? c.tipo : "jogo", data = texto(c.data, 10, 10);
    if (!/^\d{4}-\d\d-\d\d$/.test(data)) throw new Erro(400, "Dados inválidos.");
    if (tipo === "agenda" && (!Array.isArray(c.dados?.jogos) || !c.dados.jogos.length || c.dados.jogos.length > 10)) throw new Erro(400, "Dados inválidos.");
    const d = c.dados ?? {}, dados = tipo === "agenda" ? { jogos: d.jogos.map((j: Obj) => ({ escalao: texto(j?.escalao, 60), adversario: texto(j?.adversario, 60, 1), prova: texto(j?.prova ?? "", 60), equipa: texto(j?.equipa ?? "", 1), data: texto(j?.data, 10, 10), hora: texto(j?.hora, 5), campo: texto(j?.campo ?? "", 60), emCasa: !!j?.emCasa })) } : tipo === "jogo" ? { escalao: texto(d.escalao, 60), prova: texto(d.prova, 80), adversario: texto(d.adversario, 80, 1), data, hora: texto(d.hora, 5), campo: texto(d.campo, 80), emCasa: !!d.emCasa } : {};
    await limpar();
    const [e] = await sql`insert into cartazes.envios (tipo, conceito, formato, referencia, titulo, legenda, dados, data, por) values (${tipo}, ${texto(c.conceito, 60, 1)}, ${c.formato === "story" ? "story" : "post"}, ${texto(c.referencia ?? "", 80) || null}, ${texto(c.titulo, 160, 1)}, ${texto(c.legenda, 2200)}, ${sql.json(dados)}, ${data}, ${eu.id}) returning id`;
    const { data: s, error } = await pasta.createSignedUploadUrl(e.id + ".jpg");
    if (error) throw error;
    return { id: e.id, caminho: s.path, token: s.token };
  } },
  envio_concluir: { f: async (eu, c) => {
    const id = uuid(c.id), { data } = await pasta.exists(id + ".jpg");
    if (!data) throw new Erro(400, "A imagem não chegou ao servidor. Tenta outra vez.");
    const admin = eu.papel === "admin";
    const [e] = await sql`update cartazes.envios set estado = ${admin ? "pronto" : "por_aprovar"}, aprovado_por = ${admin ? eu.id : null}, mudado_em = now() where id = ${id} and por = ${eu.id} and estado = 'a_enviar' returning estado`;
    if (!e) throw new Erro(409, "Este envio já foi tratado.");
    return { estado: e.estado };
  } },
  envios: { f: async (eu) => {
    const l = await sql`select e.id, e.tipo, e.estado, e.formato, e.titulo, e.legenda, e.em, e.ligacao, e.por = ${eu.id} as meu, case when e.automatico then 'Automático' else coalesce(p.nome, 'Conta removida') end as por from cartazes.envios e left join cartazes.utilizadores p on p.id = e.por where e.estado not in ('a_enviar','retirado') order by e.em desc limit 60`;
    const im = await imagens(l.map((x) => x.id), 3600);
    return { envios: l.map((x) => ({ ...x, imagem: im[x.id] ?? null })) };
  } },
  envio_aprovar: { admin: true, f: async (eu, c) => {
    const [e] = await sql`update cartazes.envios set estado = 'pronto', legenda = ${texto(c.legenda ?? "", 2200)}, aprovado_por = ${eu.id}, mudado_em = now() where id = ${uuid(c.id)} and estado = 'por_aprovar' returning id`;
    if (!e) throw new Erro(409, "Este cartaz já foi tratado."); return {};
  } },
  envio_retirar: { f: async (eu, c) => {
    const id = uuid(c.id), [e] = await sql`update cartazes.envios set estado = 'retirado', mudado_em = now() where id = ${id} and estado in ('por_aprovar','pronto') and (${eu.papel === "admin"} or por = ${eu.id}) returning id`;
    if (!e) throw new Erro(409, "Este cartaz já foi publicado ou retirado.");
    await pasta.remove([id + ".jpg"]); return {};
  } },
  // A agenda do fim de semana é de todos: com valor guarda, sem valor devolve a mais recente.
  agenda: { f: async (eu, c) => {
    if (c.valor === undefined) { const [x] = await sql`select valor from cartazes.config where chave = 'agenda'`; return { valor: x?.valor ?? "" }; }
    const v = texto(c.valor, 8000, 2); let j; try { j = JSON.parse(v); } catch { j = null; }
    if (!Array.isArray(j?.jogos) || j.jogos.length > 20) throw new Erro(400, "Dados inválidos.");
    await sql`insert into cartazes.config (chave, valor, por) values ('agenda', ${v}, ${eu.id}) on conflict (chave) do update set valor = excluded.valor, por = excluded.por, em = now()`; return {};
  } },
  aniversarios: { f: async () => { await limparFotos(); return { lista: await sql`
    with h as (select (now() at time zone 'Atlantic/Azores')::date as hoje), p as (select hoje + n as d from h, generate_series(0, 14) n)
    select a.nome, a.papel, a.idade, a.referencia, a.foto_em is not null as foto, to_char(p.d, 'YYYY-MM-DD') as data from p join cartazes.aniversarios a on a.mes = extract(month from p.d) and a.dia = extract(day from p.d) order by p.d, a.nome limit 60` }; } },
  aniversario_foto: { f: async (_eu, c) => {
    const ref = texto(c.referencia, 80, 1), [a] = await sql`select 1 from cartazes.aniversarios a where a.referencia = ${ref} and a.autoriza_foto and a.foto_em is not null and ${naJanela()}`;
    if (!a) throw new Erro(404, "Não há foto desta pessoa.");
    const { data, error } = await fotos.createSignedUrl(await ficheiro(ref), 120); if (error) throw error;
    return { url: data.signedUrl };
  } },
  ligacao: { admin: true, f: async () => {
    const [k] = await sql`select criada_em, ultimo_uso from cartazes.chaves limit 1`, [n] = await sql`select count(*)::int as n, max(mudado_em) as ultimo from cartazes.aniversarios`;
    return { chave: k ?? null, aniversarios: n.n, aniversarios_em: n.ultimo };
  } },
  alertas: { admin: true, f: async (eu, c) => {
    if (c.valor !== undefined) {
      const v = texto(c.valor, 300).split(/[\s,;]+/).filter(Boolean);
      if (v.length > 5 || v.some((m) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m))) throw new Erro(400, "Escreve até 5 emails válidos, separados por vírgulas.");
      await sql`insert into cartazes.config (chave, valor, por) values ('alerta_emails', ${v.join(", ")}, ${eu.id}) on conflict (chave) do update set valor = excluded.valor, por = excluded.por, em = now()`;
    }
    const [x] = await sql`select valor from cartazes.config where chave = 'alerta_emails'`; return { valor: x?.valor ?? "" };
  } },
  chave_criar: { admin: true, f: async (eu) => {
    const chave = "fsc_cartazes_" + [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join(""), h = await hash(chave);
    await sql.begin(async (t) => { await t`delete from cartazes.chaves`; await t`insert into cartazes.chaves (hash, criada_por) values (${h}, ${eu.id})`; });
    return { chave };
  } },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CAB });
  try {
    const caminho = new URL(req.url).pathname.replace(/^\/(functions\/v1\/)?cartazes-api/, "").replace(/\/$/, "");
    if (caminho.startsWith("/robo/")) return await robo(req, caminho);
    if (caminho) return await externo(req, caminho);
    if (req.method !== "POST") throw new Erro(405, "Pedido inválido.");
    const c = await req.json().catch(() => null), nome = String(c?.acao ?? "");
    if (!Object.hasOwn(ACOES, nome)) throw new Erro(404, "Pedido desconhecido.");
    const eu = await quem(req), a = ACOES[nome];
    if (a.admin && eu.papel !== "admin") throw new Erro(403, "Só um administrador pode fazer isto.");
    return resp(await a.f(eu, c));
  } catch (e) {
    if (e instanceof Erro) return resp({ erro: e.message }, e.estado);
    console.error(e);
    return resp({ erro: "Algo falhou no servidor. Tenta outra vez." }, 500);
  }
});

