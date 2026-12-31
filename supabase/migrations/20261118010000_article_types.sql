begin;

-- Keep all existing manuscripts. Allow separate new sites to choose their article type.
alter table public.articles drop constraint articles_type_check;
alter table public.articles alter column type set default 'article';
alter table public.articles add constraint articles_type_check
  check (type ~ '^[a-z][a-z0-9]*(-[a-z0-9]+)*$' and char_length(type) <= 64);

commit;
