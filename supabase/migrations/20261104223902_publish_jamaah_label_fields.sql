-- Preserve room-list attributes imported for the public Label Center.
alter table public.jamaah
  add column if not exists gender text,
  add column if not exists room_group text;
