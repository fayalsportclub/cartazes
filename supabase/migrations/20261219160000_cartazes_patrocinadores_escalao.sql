-- A quem pertence cada patrocinador: todos, seniores, formacao ou um escalão.
alter table cartazes.patrocinadores add column para text not null default 'todos' check (length(para) between 3 and 60);
