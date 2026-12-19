-- Agenda do fim de semana (um só cartaz com os jogos de todos os escalões) e ramo dos patrocinadores (para avisar quando há concorrentes no mesmo cartaz).
do $$ declare r record; begin
  for r in select conrelid::regclass t, conname from pg_constraint where connamespace = 'cartazes'::regnamespace and contype = 'c'
    and ((conrelid = 'cartazes.config'::regclass and pg_get_constraintdef(oid) like '%layout_aniversario%') or (conrelid = 'cartazes.envios'::regclass and pg_get_constraintdef(oid) like '%aniversario%'))
  loop execute format('alter table %s drop constraint %I', r.t, r.conname); end loop;
end $$;
alter table cartazes.config add constraint config_chave_check check (chave in ('orientacoes', 'layout_aniversario', 'agenda') or chave ~ '^plantel:.{3,40}$');
alter table cartazes.envios add constraint envios_tipo_check check (tipo in ('jogo', 'aniversario', 'agenda'));
alter table cartazes.patrocinadores add column ramo text not null default '' check (length(ramo) <= 40);
update cartazes.patrocinadores set ramo = case when nome like 'Azortravel%' or nome like 'Novo Rumo%' then 'Viagens' when nome like 'Imofaial%' or nome like 'Barbosa%' then 'Imobiliário' when nome like 'Goulart%' or nome like 'TA Reformas%' then 'Construção' else '' end;
