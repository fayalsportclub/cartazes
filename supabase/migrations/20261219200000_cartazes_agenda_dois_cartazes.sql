-- O fim de semana passa a ter dois cartazes (infantis para cima; benjamins, traquinas e petizes): a lista pode ter o dobro dos jogos.
do $$ declare r record; begin
  for r in select conname from pg_constraint where conrelid = 'cartazes.config'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%length(valor)%'
  loop execute format('alter table cartazes.config drop constraint %I', r.conname); end loop;
end $$;
alter table cartazes.config add constraint config_valor_check check (length(valor) <= case when chave = 'agenda' then 8000 else 4000 end);
