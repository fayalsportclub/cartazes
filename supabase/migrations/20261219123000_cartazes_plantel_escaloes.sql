-- O plantel passa a existir para qualquer escalão de futebol.
alter table cartazes.config drop constraint config_chave_check;
alter table cartazes.config add constraint config_chave_check check (chave in ('orientacoes','layout_aniversario') or chave ~ '^plantel:.{3,40}$');
