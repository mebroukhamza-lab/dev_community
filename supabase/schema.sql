-- =========================================================
-- Dev Kit — Supabase schema
-- Run this once in your Supabase project: SQL Editor → New query → paste → Run.
-- Safe to re-run: it drops and recreates the Dev Kit tables (all their data is lost).
-- =========================================================

-- ---------- Clean slate ----------
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();
drop table if exists public.project_likes, public.projects,
                     public.post_likes, public.replies, public.posts,
                     public.profiles cascade;

-- ---------- Profiles (public part of an account) ----------
-- Emails and private sign-up answers stay in auth.users and are never exposed.
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  first_name  text not null default ''   check (char_length(first_name) <= 40),
  last_name   text not null default ''   check (char_length(last_name)  <= 40),
  role        text not null default 'IT Learner' check (char_length(role) <= 40),
  location    text not null default ''   check (char_length(location) <= 60),
  bio         text not null default ''   check (char_length(bio) <= 300),
  skills      text[] not null default '{}' check (coalesce(array_length(skills, 1), 0) <= 12),
  github      text not null default ''   check (github ~ '^[A-Za-z0-9-]{0,39}$'),
  website     text not null default ''   check (website = '' or website ~* '^https?://'),
  joined      timestamptz not null default now()
);

-- Create the profile automatically when someone signs up
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, first_name, last_name, role)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'first_name', ''), 40),
    left(coalesce(new.raw_user_meta_data ->> 'last_name', ''), 40),
    left(coalesce(nullif(new.raw_user_meta_data ->> 'role', ''), 'IT Learner'), 40)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Community board ----------
create table public.posts (
  id         uuid primary key default gen_random_uuid(),
  author_id  uuid references public.profiles (id) on delete cascade default auth.uid(),  -- null = Dev Kit team
  topic      text not null default 'General'
             check (topic in ('General', 'Front-End', 'Back-End', 'Data Base', 'Full Stack', 'Jobs')),
  title      text not null check (char_length(title) between 1 and 120),
  body       text not null check (char_length(body)  between 1 and 4000),
  created    timestamptz not null default now()
);

create table public.replies (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.posts (id) on delete cascade,
  author_id  uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  body       text not null check (char_length(body) between 1 and 2000),
  created    timestamptz not null default now()
);

create table public.post_likes (
  post_id  uuid not null references public.posts (id) on delete cascade,
  user_id  uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  primary key (post_id, user_id)
);

-- ---------- Project showcase ----------
create table public.projects (
  id           uuid primary key default gen_random_uuid(),
  author_id    uuid references public.profiles (id) on delete cascade default auth.uid(),  -- null = Dev Kit team
  title        text not null check (char_length(title) between 1 and 80),
  description  text not null check (char_length(description) between 1 and 600),
  url          text not null default '' check (url  = '' or url  ~* '^https?://'),
  repo         text not null default '' check (repo = '' or repo ~* '^https?://'),
  tags         text[] not null default '{}' check (coalesce(array_length(tags, 1), 0) <= 6),
  created      timestamptz not null default now(),
  check (url <> '' or repo <> '')
);

create table public.project_likes (
  project_id  uuid not null references public.projects (id) on delete cascade,
  user_id     uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  primary key (project_id, user_id)
);

create index on public.posts (created desc);
create index on public.replies (post_id);
create index on public.projects (created desc);

-- ---------- Row Level Security ----------
-- Everyone (even logged out) can read. Members can only write as themselves,
-- and only delete what they wrote.
alter table public.profiles      enable row level security;
alter table public.posts         enable row level security;
alter table public.replies       enable row level security;
alter table public.post_likes    enable row level security;
alter table public.projects      enable row level security;
alter table public.project_likes enable row level security;

create policy "profiles are public"   on public.profiles for select using (true);
create policy "edit own profile"      on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "posts are public"      on public.posts for select using (true);
create policy "post as yourself"      on public.posts for insert to authenticated with check (author_id = auth.uid());
create policy "delete own posts"      on public.posts for delete to authenticated using (author_id = auth.uid());

create policy "replies are public"    on public.replies for select using (true);
create policy "reply as yourself"     on public.replies for insert to authenticated with check (author_id = auth.uid());
create policy "delete own replies"    on public.replies for delete to authenticated using (author_id = auth.uid());

create policy "post likes are public" on public.post_likes for select using (true);
create policy "like as yourself"      on public.post_likes for insert to authenticated with check (user_id = auth.uid());
create policy "unlike your likes"     on public.post_likes for delete to authenticated using (user_id = auth.uid());

create policy "projects are public"   on public.projects for select using (true);
create policy "share as yourself"     on public.projects for insert to authenticated with check (author_id = auth.uid());
create policy "delete own projects"   on public.projects for delete to authenticated using (author_id = auth.uid());

create policy "project likes are public" on public.project_likes for select using (true);
create policy "like projects as yourself" on public.project_likes for insert to authenticated with check (user_id = auth.uid());
create policy "unlike projects"          on public.project_likes for delete to authenticated using (user_id = auth.uid());

-- ---------- Column permissions ----------
-- Members can only send the fields they are meant to fill. Ids, authors and
-- dates always come from the database defaults, so they can't be faked.
revoke insert, update, delete, truncate, references, trigger on public.profiles, public.posts, public.replies,
       public.post_likes, public.projects, public.project_likes from anon, authenticated;

grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.posts, public.replies,
                public.post_likes, public.projects, public.project_likes to anon, authenticated;

grant update (first_name, last_name, role, location, bio, skills, github, website)
  on public.profiles to authenticated;
grant insert (topic, title, body)              on public.posts         to authenticated;
grant insert (post_id, body)                   on public.replies       to authenticated;
grant insert (post_id)                         on public.post_likes    to authenticated;
grant insert (title, description, url, repo, tags) on public.projects  to authenticated;
grant insert (project_id)                      on public.project_likes to authenticated;
grant delete on public.posts, public.replies, public.post_likes,
                public.projects, public.project_likes to authenticated;

-- ---------- Starter content from the Dev Kit team ----------
insert into public.posts (author_id, topic, title, body, created) values
  (null, 'General', 'Welcome to the Dev Kit community!',
   'This board is the place to ask questions, share what you are learning and help other developers. Be kind, be curious, and remember: every expert was a beginner once.',
   now() - interval '3 days'),
  (null, 'General', 'Introduce yourself 👋',
   'Tell us who you are, what you are learning right now and what you want to build this year. Reply below!',
   now() - interval '2 days'),
  (null, 'Front-End', 'Share your favorite free learning resource',
   'Course, YouTube channel, book, website: what helped you the most? Post the link and say why it is good.',
   now() - interval '1 day');

insert into public.projects (author_id, title, description, repo, tags, created) values
  (null, 'Dev Kit community site',
   'This website! Plain HTML, CSS and JavaScript with a Supabase back-end: learning paths, a discussion board, member profiles and this showcase. Open source, so feel free to read the code and contribute.',
   'https://github.com/mebroukhamza-lab/dev_community', array['HTML', 'CSS', 'JavaScript', 'Supabase'],
   now() - interval '4 days');
