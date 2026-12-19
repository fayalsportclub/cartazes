-- Plantel de seniores (só nomes), usado para escolher a equipa inicial.
alter table cartazes.config drop constraint config_chave_check;
alter table cartazes.config add constraint config_chave_check check (chave in ('orientacoes','layout_aniversario','plantel:Seniores masculinos','plantel:Seniores femininos'));
