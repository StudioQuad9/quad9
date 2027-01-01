begin;

-- 管理者

create table public.article_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.article_admins enable row level security;

revoke all on public.article_admins from public, anon, authenticated;
grant select on public.article_admins to authenticated;

create policy admins_read_own_membership
  on public.article_admins
  for select to authenticated
  using (user_id = (select auth.uid()));


-- 下書き記事

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id),
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  type text not null default 'article'
    check (
      type ~ '^[a-z][a-z0-9]*(-[a-z0-9]+)*$'
      and char_length(type) <= 64
    ),
  content jsonb not null default
    '{"title":"","heading":"","body":"","bodyFormat":"markdown"}',
  metadata jsonb not null default '{}',
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint article_content_shape check (
    jsonb_typeof(content) = 'object'
    and content ?& array['title', 'heading', 'body', 'bodyFormat']
    and jsonb_typeof(content->'title') = 'string'
    and jsonb_typeof(content->'heading') = 'string'
    and jsonb_typeof(content->'body') = 'string'
    and content->>'bodyFormat' = 'markdown'
  ),

  constraint article_metadata_shape check (
    jsonb_typeof(metadata) = 'object'
  )
);


-- 公開記事

create table public.article_publications (
  article_id uuid primary key references public.articles(id) on delete cascade,
  slug text not null unique,
  type text not null,
  content jsonb not null,
  metadata jsonb not null,
  source_revision integer not null,
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index article_publications_date_idx
  on public.article_publications (published_at desc);

create index articles_owner_idx
  on public.articles (owner_id);

-- 注目記事は公開記事全体で1件まで

create unique index article_publications_one_featured
  on public.article_publications ((metadata->>'featured'))
  where metadata->>'featured' = 'true';


-- 下書き・公開記事のアクセス権限

alter table public.articles enable row level security;
alter table public.article_publications enable row level security;

revoke all on public.articles, public.article_publications
  from public, anon, authenticated;

grant select on public.articles to authenticated;

grant insert (slug, type, content, metadata)
  on public.articles to authenticated;

grant update (slug, type, content, metadata)
  on public.articles to authenticated;

grant select on public.article_publications
  to anon, authenticated;

create policy admins_read_own_drafts
  on public.articles
  for select to authenticated
  using (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.article_admins
      where user_id = (select auth.uid())
    )
  );

create policy admins_create_own_drafts
  on public.articles
  for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.article_admins
      where user_id = (select auth.uid())
    )
  );

create policy admins_update_own_drafts
  on public.articles
  for update to authenticated
  using (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.article_admins
      where user_id = (select auth.uid())
    )
  )
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.article_admins
      where user_id = (select auth.uid())
    )
  );

create policy everyone_reads_publications
  on public.article_publications
  for select to anon, authenticated
  using (true);


-- 原稿の更新番号

create function public.advance_article_revision()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.revision := old.revision + 1;
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.advance_article_revision()
  from public, anon, authenticated;

create trigger advance_article_revision
  before update on public.articles
  for each row
  execute function public.advance_article_revision();


-- 記事の公開・更新

create function public.publish_article(
  p_article_id uuid,
  p_expected_revision integer
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  draft public.articles%rowtype;
  previous record;
  new_revision integer;
begin
  if not exists (
    select 1 from public.article_admins
    where user_id = auth.uid()
  ) then
    raise exception 'Administrator access required'
      using errcode = '42501';
  end if;

  perform pg_advisory_xact_lock(73021, 1);

  select * into draft
    from public.articles
    where id = p_article_id
      and owner_id = auth.uid()
    for update;

  if not found then
    raise exception 'Article not found'
      using errcode = 'P0002';
  end if;

  if p_expected_revision is distinct from draft.revision then
    raise exception 'Draft changed. Reload before publishing.'
      using errcode = '40001';
  end if;

  if btrim(draft.content->>'title') = ''
    or btrim(draft.content->>'body') = '' then
    raise exception 'Title and body are required for publication'
      using errcode = '23514';
  end if;

  if exists (
    select 1 from public.article_publications
    where article_id = draft.id and slug <> draft.slug
  ) then
    raise exception 'Unpublish before changing the public URL'
      using errcode = '23514';
  end if;

  -- 新しい注目記事を公開したら、以前の指定を解除する

  if draft.metadata->>'featured' = 'true' then
    for previous in
      select article_id
      from public.article_publications
      where article_id <> draft.id
        and metadata->>'featured' = 'true'
      order by article_id
    loop
      new_revision := null;

      update public.articles
        set metadata = jsonb_set(metadata, '{featured}', 'false'::jsonb)
        where id = previous.article_id
          and metadata->>'featured' = 'true'
        returning revision into new_revision;

      update public.article_publications
        set metadata = jsonb_set(metadata, '{featured}', 'false'::jsonb),
            source_revision = case
              when new_revision is not null
                and source_revision = new_revision - 1
              then new_revision
              else source_revision
            end,
            updated_at = now()
        where article_id = previous.article_id;
    end loop;
  end if;

  insert into public.article_publications (
    article_id, slug, type, content, metadata, source_revision
  )
  values (
    draft.id, draft.slug, draft.type,
    draft.content, draft.metadata, draft.revision
  )
  on conflict (article_id) do update set
    content = excluded.content,
    metadata = excluded.metadata,
    type = excluded.type,
    source_revision = excluded.source_revision,
    updated_at = now();
end;
$$;


-- 記事の非公開

create function public.unpublish_article(p_article_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.article_admins
    where user_id = auth.uid()
  ) then
    raise exception 'Administrator access required'
      using errcode = '42501';
  end if;

  perform pg_advisory_xact_lock(73021, 1);

  perform 1 from public.articles
    where id = p_article_id
      and owner_id = auth.uid()
    for update;

  if not found then
    raise exception 'Article not found'
      using errcode = 'P0002';
  end if;

  delete from public.article_publications
    where article_id = p_article_id;
end;
$$;

revoke all on function public.publish_article(uuid, integer)
  from public, anon, authenticated;

revoke all on function public.unpublish_article(uuid)
  from public, anon, authenticated;

grant execute on function public.publish_article(uuid, integer)
  to authenticated;

grant execute on function public.unpublish_article(uuid)
  to authenticated;


-- 画像保存

insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
values (
  'article-images',
  'article-images',
  false,
  52428800,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/gif'
  ]
);

create policy article_images_admin_insert
  on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'article-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1 from public.article_admins
      where user_id = (select auth.uid())
    )
  );

create policy article_images_admin_select
  on storage.objects
  for select to authenticated
  using (
    bucket_id = 'article-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1 from public.article_admins
      where user_id = (select auth.uid())
    )
  );


-- 公開記事に使用されている画像だけを公開する

create policy article_images_published_read
  on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'article-images'
    and exists (
      select 1
      from public.article_publications as publication
      where publication.metadata->>'image'
        = 'storage://article-images/' || storage.objects.name
      or (
        jsonb_typeof(publication.metadata->'subImages') = 'array'
        and publication.metadata->'subImages'
          ? ('storage://article-images/' || storage.objects.name)
      )
    )
  );

commit;