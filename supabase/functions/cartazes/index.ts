// App Cartazes do Fayal Sport Club: contas, permissões e registos.
// Todas as permissões são verificadas aqui. Só mexe no esquema "cartazes" e nas contas criadas por esta app.
import { createClient } from "npm:@supabase/supabase-js@2";
import postgres from "npm:postgres@3.4.7";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const CHAVE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const DOMINIO = "cartazes.fayalsportclub.pt";
const auth = createClient(URL_, CHAVE, { auth: { persistSession: false, autoRefreshToken: false } }).auth;
const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 2, idle_timeout: 20 });

const CAB = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json", "Cache-Control": "no-store" };
class Erro extends Error { constructor(public estado: number, m: string) { super(m); } }
const resp = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: CAB });
const texto = (v: unknown, max: number, min = 0) => { const s = typeof v === "string" ? v.trim() : ""; if (s.length < min || s.length > max) throw new Erro(400, "Dados inválidos."); return s; };
const uuid = (v: unknown) => { const s = String(v ?? ""); if (!/^[0-9a-f-]{36}$/i.test(s)) throw new Erro(400, "Dados inválidos."); return s; };
const hash = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const codigo = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
// Até aqui foram testes: estes usos não marcam conceitos como usados (igual em site/app.js).
const CONTA_DESDE = "2026-12-25";
const ESCALOES = ["Seniores masculinos", "Seniores femininos", "Juniores", "Juvenis", "Iniciados", "Infantis", "Benjamins", "Traquinas", "Petizes"];
// deno-lint-ignore no-explicit-any
type Eu = any;

async function convidado(token: unknown) {
  const t = texto(token, 100, 20);
  const [u] = await sql`select * from cartazes.utilizadores where convite_hash = ${await hash(t)} and convite_ate > now() and ativo`;
  if (!u) throw new Erro(410, "Este convite já foi usado ou passou de prazo. Pede um novo ao administrador.");
  return u;
}
async function quem(req: Request): Promise<Eu> {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jwt) throw new Erro(401, "Entra outra vez.");
  const { data, error } = await auth.getUser(jwt);
  if (error || !data.user) throw new Erro(401, "Entra outra vez.");
  const [u] = await sql`select id, nome, username, papel, ativo, protegido from cartazes.utilizadores where auth_id = ${data.user.id}`;
  if (!u) throw new Erro(403, "Esta conta não tem acesso aos cartazes.");
  if (!u.ativo) throw new Erro(403, "A tua conta está suspensa. Fala com o administrador.");
  return u;
}
async function novoConvite(id: string) {
  const t = codigo();
  await sql`update cartazes.utilizadores set convite_hash = ${await hash(t)}, convite_ate = now() + interval '7 days' where id = ${id}`;
  return t;
}
// Quem pode mexer em quem: a conta protegida só pela própria pessoa, e ninguém se suspende a si próprio.
async function alvo(eu: Eu, id: unknown) {
  const [u] = await sql`select * from cartazes.utilizadores where id = ${uuid(id)}`;
  if (!u) throw new Erro(404, "Utilizador não encontrado.");
  if (u.protegido && u.id !== eu.id) throw new Erro(403, "Esta conta está protegida.");
  return u;
}
async function registarConfig(eu: Eu, chave: string, valor: string) {
  await sql`insert into cartazes.config (chave, valor, por) values (${chave}, ${valor}, ${eu.id}) on conflict (chave) do update set valor = excluded.valor, por = excluded.por, em = now()`;
}

const PUBLICAS: Record<string, (c: Eu) => Promise<unknown>> = {
  async convite_ver(c) { const u = await convidado(c.token); return { nome: u.nome, username: u.username }; },
  async convite_aceitar(c) {
    const u = await convidado(c.token);
    const senha = typeof c.senha === "string" ? c.senha : "";
    if (senha.length < 10 || senha.length > 72) throw new Erro(400, "A palavra-passe tem de ter entre 10 e 72 caracteres.");
    if (senha.toLowerCase().includes(u.username)) throw new Erro(400, "A palavra-passe não pode conter o teu nome de utilizador.");
    // consome o convite antes de criar a conta, para não poder ser usado duas vezes
    const [ok] = await sql`update cartazes.utilizadores set convite_hash = null, convite_ate = null where id = ${u.id} and convite_hash = ${u.convite_hash} returning id`;
    if (!ok) throw new Erro(410, "Este convite já foi usado.");
    let falha: unknown = null;
    if (u.auth_id) {
      falha = (await auth.admin.updateUserById(u.auth_id, { password: senha })).error;
      if (!falha) await sql`delete from auth.sessions where user_id = ${u.auth_id}`;
    } else {
      const { data, error } = await auth.admin.createUser({ email: `${u.username}@${DOMINIO}`, password: senha, email_confirm: true, app_metadata: { app: "cartazes" } });
      falha = error; if (data?.user) await sql`update cartazes.utilizadores set auth_id = ${data.user.id} where id = ${u.id}`;
    }
    if (falha) {
      await sql`update cartazes.utilizadores set convite_hash = ${u.convite_hash}, convite_ate = ${u.convite_ate} where id = ${u.id}`;
      throw new Erro(400, "A palavra-passe não foi aceite. Escolhe outra, menos comum.");
    }
    return { username: u.username };
  },
};

const ACOES: Record<string, { admin?: boolean; f: (eu: Eu, c: Eu) => Promise<unknown> }> = {
  estado: { f: async (eu, c) => {
    if (c.entrada) await sql`update cartazes.utilizadores set ultima_entrada = now() where id = ${eu.id}`;
    const [apagados, gostos, usos, config, aprovados] = await Promise.all([
      sql`select conceito, motivo, to_char(em, 'YYYY-MM-DD') em from cartazes.apagados`,
      sql`select conceito from cartazes.gostos where utilizador = ${eu.id}`,
      sql`select distinct conceito, to_char(data, 'YYYY-MM-DD') || ' ' || descricao as jogo from cartazes.usos where tipo = 'jogo' and (em at time zone 'Atlantic/Azores')::date >= ${CONTA_DESDE}::date order by 2`,
      sql`select chave, valor from cartazes.config`,
      sql`select conceito from cartazes.aprovados`]);
    return { eu: { id: eu.id, nome: eu.nome, username: eu.username, papel: eu.papel }, apagados, gostos: gostos.map((g) => g.conceito), aprovados: aprovados.map((a) => a.conceito), usos, config: Object.fromEntries(config.map((x) => [x.chave, x.valor])) };
  } },
  gosto: { f: async (eu, c) => {
    const k = texto(c.conceito, 60, 1);
    if (c.ligar) await sql`insert into cartazes.gostos (conceito, utilizador) values (${k}, ${eu.id}) on conflict do nothing`;
    else await sql`delete from cartazes.gostos where conceito = ${k} and utilizador = ${eu.id}`;
    return {};
  } },
  uso: { f: async (eu, c) => {
    const tipo = c.tipo === "aniversario" ? "aniversario" : "jogo", data = texto(c.data, 10, 10);
    if (!/^\d{4}-\d\d-\d\d$/.test(data)) throw new Erro(400, "Dados inválidos.");
    // nos aniversários não se guarda o nome da pessoa
    await sql`insert into cartazes.usos (conceito, tipo, data, descricao, formato, por) values (${texto(c.conceito, 60, 1)}, ${tipo}, ${data}, ${tipo === "jogo" ? texto(c.descricao, 120) : ""}, ${c.formato === "story" ? "story" : "post"}, ${eu.id})`;
    return {};
  } },
  apagar: { admin: true, f: async (eu, c) => { await sql`insert into cartazes.apagados (conceito, motivo, por) values (${texto(c.conceito, 60, 1)}, ${texto(c.motivo, 200, 1)}, ${eu.id}) on conflict (conceito) do update set motivo = excluded.motivo, por = excluded.por, em = now()`; return {}; } },
  aprovar: { admin: true, f: async (eu, c) => { await sql`insert into cartazes.aprovados (conceito, por) values (${texto(c.conceito, 60, 1)}, ${eu.id}) on conflict do nothing`; return {}; } },
  recuperar: { admin: true, f: async (_, c) => { await sql`delete from cartazes.apagados where conceito = ${texto(c.conceito, 60, 1)}`; return {}; } },
  orientacoes: { admin: true, f: async (eu, c) => { await registarConfig(eu, "orientacoes", texto(c.valor, 4000)); return {}; } },
  plantel: { admin: true, f: async (eu, c) => { if (!ESCALOES.includes(c.escalao)) throw new Erro(400, "Este escalão não tem plantel."); await registarConfig(eu, "plantel:" + c.escalao, texto(c.valor, 2500)); return {}; } },
  layout: { admin: true, f: async (eu, c) => { await registarConfig(eu, "layout_aniversario", texto(c.valor, 60)); return {}; } },
  utilizadores: { admin: true, f: async () => ({
    lista: await sql`select id, nome, username, papel, ativo, protegido, auth_id is not null as entrou, convite_ate > now() as convite_valido, ultima_entrada from cartazes.utilizadores order by ativo desc, nome`,
    registo: await sql`select u.em, u.conceito, u.tipo, to_char(u.data, 'YYYY-MM-DD') data, u.descricao, u.formato, coalesce(p.nome, 'Conta removida') as por from cartazes.usos u left join cartazes.utilizadores p on p.id = u.por order by u.em desc limit 50`,
  }) },
  utilizador_criar: { admin: true, f: async (eu, c) => {
    const username = texto(c.username, 30, 3).toLowerCase();
    if (!/^[a-z0-9._-]{3,30}$/.test(username)) throw new Erro(400, "O nome de utilizador só pode ter letras sem acentos, números, ponto, hífen e traço baixo.");
    const [ja] = await sql`select 1 from cartazes.utilizadores where username = ${username}`;
    if (ja) throw new Erro(409, "Já existe alguém com esse nome de utilizador.");
    const [u] = await sql`insert into cartazes.utilizadores (nome, username, papel, criado_por) values (${texto(c.nome, 80, 2)}, ${username}, ${c.papel === "admin" ? "admin" : "basico"}, ${eu.id}) returning id`;
    return { convite: await novoConvite(u.id) };
  } },
  utilizador_convite: { admin: true, f: async (eu, c) => { const u = await alvo(eu, c.id); if (!u.ativo) throw new Erro(400, "Reativa a conta antes de criares o convite."); return { convite: await novoConvite(u.id) }; } },
  utilizador_papel: { admin: true, f: async (eu, c) => {
    const u = await alvo(eu, c.id); if (u.id === eu.id || u.protegido) throw new Erro(403, "Não podes mudar o perfil desta conta.");
    await sql`update cartazes.utilizadores set papel = ${c.papel === "admin" ? "admin" : "basico"} where id = ${u.id}`; return {};
  } },
  utilizador_ativo: { admin: true, f: async (eu, c) => {
    const u = await alvo(eu, c.id); if (u.id === eu.id || u.protegido) throw new Erro(403, "Não podes suspender esta conta.");
    await sql`update cartazes.utilizadores set ativo = ${!!c.ativo}, convite_hash = null, convite_ate = null where id = ${u.id}`;
    if (!c.ativo && u.auth_id) await sql`delete from auth.sessions where user_id = ${u.auth_id}`;
    return {};
  } },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CAB });
  if (req.method !== "POST") return resp({ erro: "Pedido inválido." }, 405);
  try {
    const c = await req.json().catch(() => { throw new Erro(400, "Pedido inválido."); }), nome = String(c?.acao ?? "");
    if (Object.hasOwn(PUBLICAS, nome)) return resp(await PUBLICAS[nome](c));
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
