-- Ligação à FSC Digital: envios, aniversários, chave da API e pasta privada das imagens.
create table cartazes.envios (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('jogo','aniversario')),
  estado text not null default 'a_enviar' check (estado in ('a_enviar','por_aprovar','pronto','publicado','retirado')),
  conceito text not null check (length(conceito) <= 60),
  formato text not null check (formato in ('post','story')),
  referencia text check (length(referencia) <= 80),
  titulo text not null check (length(titulo) between 1 and 160),
  legenda text not null default '' check (length(legenda) <= 2200),
  dados jsonb not null default '{}' check (pg_column_size(dados) < 4000),
  data date not null,
  ligacao text check (length(ligacao) <= 500),
  por uuid references cartazes.utilizadores(id) on delete set null,
  aprovado_por uuid references cartazes.utilizadores(id) on delete set null,
  em timestamptz not null default now(),
  mudado_em timestamptz not null default now()
);
create index envios_estado on cartazes.envios (estado, em);
create index envios_por on cartazes.envios (por);
create index envios_aprovado on cartazes.envios (aprovado_por);
create table cartazes.aniversarios (
  referencia text primary key check (length(referencia) between 1 and 80),
  nome text not null check (length(nome) between 2 and 80),
  papel text not null default '' check (length(papel) <= 60),
  dia smallint not null check (dia between 1 and 31),
  mes smallint not null check (mes between 1 and 12),
  mudado_em timestamptz not null default now()
);
create index aniversarios_dia on cartazes.aniversarios (mes, dia);
create table cartazes.chaves (
  id uuid primary key default gen_random_uuid(),
  hash text not null unique,
  criada_por uuid references cartazes.utilizadores(id) on delete set null,
  criada_em timestamptz not null default now(),
  ultimo_uso timestamptz
);
create index chaves_por on cartazes.chaves (criada_por);
alter table cartazes.envios enable row level security;
alter table cartazes.aniversarios enable row level security;
alter table cartazes.chaves enable row level security;
revoke all on all tables in schema cartazes from public, anon, authenticated;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('cartazes', 'cartazes', false, 5242880, array['image/jpeg']) on conflict (id) do nothing;
