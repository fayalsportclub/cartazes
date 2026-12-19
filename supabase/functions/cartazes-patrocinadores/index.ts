// App Cartazes do Fayal Sport Club: logótipos dos patrocinadores. Todos os utilizadores os veem; só administradores acrescentam e apagam.
import { createClient } from "npm:@supabase/supabase-js@2";
import postgres from "npm:postgres@3.4.7";

const auth = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } }).auth;
const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 2, idle_timeout: 20 });
const CAB = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json", "Cache-Control": "no-store" };
const PARA = ["todos", "seniores", "formacao", "Seniores masculinos", "Seniores femininos", "Juniores", "Juvenis", "Iniciados", "Infantis", "Benjamins", "Traquinas", "Petizes"];
class Erro extends Error { constructor(public estado: number, m: string) { super(m); } }
const resp = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: CAB });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CAB });
  if (req.method !== "POST") return resp({ erro: "Pedido inválido." }, 405);
  try {
    const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const { data, error } = jwt ? await auth.getUser(jwt) : { data: null, error: true };
    if (error || !data?.user) throw new Erro(401, "Entra outra vez.");
    const [eu] = await sql`select id, papel from cartazes.utilizadores where auth_id = ${data.user.id} and ativo`;
    if (!eu) throw new Erro(403, "Esta conta não tem acesso aos cartazes.");
    const c = await req.json().catch(() => ({}));
    if (c.acao === "lista") return resp({ lista: await sql`select id, nome, logo, para, ramo from cartazes.patrocinadores order by nome` });
    if (eu.papel !== "admin") throw new Erro(403, "Só um administrador pode fazer isto.");
    if (c.acao === "guardar") {
      const para = PARA.includes(c.para) ? c.para : "todos", nome = String(c.nome ?? "").trim(), logo = String(c.logo ?? "");
      const ramo = String(c.ramo ?? "").trim().slice(0, 40);
      if (nome.length < 1 || nome.length > 60) throw new Erro(400, "Escreve o nome do patrocinador.");
      if (logo.length > 600000 || !/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(logo)) throw new Erro(400, "O logótipo não é válido.");
      const [n] = await sql`select count(*)::int as n from cartazes.patrocinadores`;
      if (n.n >= 40) throw new Erro(400, "Já há 40 patrocinadores. Apaga os que já não apoiam o clube.");
      const [p] = await sql`insert into cartazes.patrocinadores (nome, logo, para, ramo, por) values (${nome}, ${logo}, ${para}, ${ramo}, ${eu.id}) returning id`;
      return resp({ id: p.id });
    }
    if (!/^[0-9a-f-]{36}$/i.test(String(c.id ?? ""))) throw new Erro(400, "Dados inválidos.");
    if (c.acao === "para") {
      if (!PARA.includes(c.para)) throw new Erro(400, "Dados inválidos.");
      await sql`update cartazes.patrocinadores set para = ${c.para} where id = ${c.id}`;
      return resp({});
    }
    if (c.acao === "ramo") {
      await sql`update cartazes.patrocinadores set ramo = ${String(c.ramo ?? "").trim().slice(0, 40)} where id = ${c.id}`;
      return resp({});
    }
    if (c.acao === "apagar") {
      await sql`delete from cartazes.patrocinadores where id = ${c.id}`;
      return resp({});
    }
    throw new Erro(404, "Pedido desconhecido.");
  } catch (e) {
    if (e instanceof Erro) return resp({ erro: e.message }, e.estado);
    console.error(e);
    return resp({ erro: "Algo falhou no servidor. Tenta outra vez." }, 500);
  }
});
