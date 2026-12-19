-- Fotos dos aniversariantes, enviadas pela FSC Digital: só com autorização, só à volta do dia, em pasta privada.
alter table cartazes.aniversarios
  add column autoriza_foto boolean not null default false,
  add column foto_em timestamptz,
  add constraint foto_so_com_autorizacao check (foto_em is null or autoriza_foto);
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cartazes-fotos', 'cartazes-fotos', false, 8388608, array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
