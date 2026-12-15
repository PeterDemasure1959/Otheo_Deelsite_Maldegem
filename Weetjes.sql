-- Eenmalige uitbreiding van de bestaande Otheo-databank.
begin;
alter table otheo.stand drop constraint if exists stand_rubriek_check;
alter table otheo.stand add constraint stand_rubriek_check
  check (rubriek between 1 and 5);

insert into otheo.stand(id,rubriek,titel,tekst,done,owner,notes,rev)
values
('weetje_1',5,'Blokken verplaatsen','Klik op het blokje (tekst of foto) dat je wilt verplaatsen en sleep het naar de gewenste plaats. Laat de muisknop pas los als de muisaanwijzer precies op de blauwe tekst **‘Blok toevoegen +’** staat. Het blokje wordt daar automatisch ingevoegd. Bewaar je wijziging.',false,'','',1),
('weetje_2',5,'Copyright','Typ nooit **(c)** bij het invullen van het copyrightveld. Het volstaat de naam van de rechthebbende in te vullen, bijvoorbeeld *Parochie Maldegem*. Het copyrightsymbool wordt automatisch toegevoegd. Je ziet dan **©** *Parochie Maldegem*.',false,'','',1)
on conflict (id) do nothing;
commit;
select count(*) as weetjes from otheo.stand where rubriek=5 and not verwijderd;
