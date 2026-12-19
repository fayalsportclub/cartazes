-- Logótipos dos patrocinadores, já aparados e reduzidos pela app.
create table cartazes.patrocinadores (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (length(nome) between 1 and 60),
  logo text not null check (length(logo) <= 600000),
  por uuid references cartazes.utilizadores(id) on delete set null,
  em timestamptz not null default now()
);
create index patrocinadores_por on cartazes.patrocinadores (por);
alter table cartazes.patrocinadores enable row level security;
revoke all on cartazes.patrocinadores from public, anon, authenticated;
