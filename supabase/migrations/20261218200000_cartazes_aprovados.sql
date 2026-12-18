-- Conceitos da atualização semanal que um administrador aprovou.
create table cartazes.aprovados (
  conceito text primary key check (length(conceito) <= 60),
  por uuid references cartazes.utilizadores(id) on delete set null,
  em timestamptz not null default now()
);
create index aprovados_por on cartazes.aprovados (por);
alter table cartazes.aprovados enable row level security;
revoke all on cartazes.aprovados from public, anon, authenticated;
