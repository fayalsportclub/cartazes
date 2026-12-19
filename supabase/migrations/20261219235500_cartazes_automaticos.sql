-- Cartazes de aniversário feitos na véspera, sozinhos, para validar. Idade a completar e controlo do alerta por email.
alter table cartazes.aniversarios add column idade smallint check (idade between 1 and 110);
alter table cartazes.envios add column automatico boolean not null default false, add column alertado_em timestamptz;
alter table cartazes.config drop constraint config_chave_check;
alter table cartazes.config add constraint config_chave_check check (chave = any (array['orientacoes','layout_aniversario','agenda','alerta_emails']) or chave ~ '^plantel:.{3,40}$');
insert into cartazes.config (chave, valor) values ('layout_aniversario', 'dia') on conflict (chave) do update set valor = excluded.valor, em = now();
