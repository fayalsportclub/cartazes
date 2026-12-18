-- Área própria da app Cartazes. Não toca nas tabelas do site.
-- O esquema não está exposto na API: só a função "cartazes" lhe chega, e é ela que verifica as permissões.
create schema if not exists cartazes;
revoke all on schema cartazes from public, anon, authenticated;

create table cartazes.utilizadores (
  id uuid primary key default gen_random_uuid(),
  auth_id uuid unique references auth.users(id) on delete set null,
  nome text not null check (length(trim(nome)) between 2 and 80),
  username text not null unique check (username ~ '^[a-z0-9._-]{3,30}$'),
  papel text not null default 'basico' check (papel in ('basico','admin')),
  ativo boolean not null default true,
  protegido boolean not null default false,
  convite_hash text unique,
  convite_ate timestamptz,
  criado_em timestamptz not null default now(),
  criado_por uuid references cartazes.utilizadores(id) on delete set null,
  ultima_entrada timestamptz
);
create table cartazes.apagados (
  conceito text primary key check (length(conceito) <= 60),
  motivo text not null check (length(motivo) between 1 and 200),
  por uuid references cartazes.utilizadores(id) on delete set null,
  em timestamptz not null default now()
);
create table cartazes.gostos (
  conceito text not null check (length(conceito) <= 60),
  utilizador uuid not null references cartazes.utilizadores(id) on delete cascade,
  em timestamptz not null default now(),
  primary key (conceito, utilizador)
);
create table cartazes.usos (
  id bigint generated always as identity primary key,
  conceito text not null check (length(conceito) <= 60),
  tipo text not null check (tipo in ('jogo','aniversario')),
  data date not null,
  descricao text not null default '' check (length(descricao) <= 120),
  formato text not null check (formato in ('post','story')),
  por uuid references cartazes.utilizadores(id) on delete set null,
  em timestamptz not null default now()
);
create index usos_em on cartazes.usos (em desc);
create index usos_por on cartazes.usos (por);
create table cartazes.config (
  chave text primary key check (chave in ('orientacoes','layout_aniversario')),
  valor text not null default '' check (length(valor) <= 4000),
  por uuid references cartazes.utilizadores(id) on delete set null,
  em timestamptz not null default now()
);

alter table cartazes.utilizadores enable row level security;
alter table cartazes.apagados enable row level security;
alter table cartazes.gostos enable row level security;
alter table cartazes.usos enable row level security;
alter table cartazes.config enable row level security;
revoke all on all tables in schema cartazes from public, anon, authenticated;
