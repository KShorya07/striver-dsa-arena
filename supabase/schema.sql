create table if not exists public.user_progress (user_id uuid primary key references auth.users(id) on delete cascade,progress jsonb not null default '{}'::jsonb,updated_at timestamptz not null default now());
alter table public.user_progress enable row level security;
drop policy if exists "Users can read their own progress" on public.user_progress;
create policy "Users can read their own progress" on public.user_progress for select using (auth.uid()=user_id);
drop policy if exists "Users can insert their own progress" on public.user_progress;
create policy "Users can insert their own progress" on public.user_progress for insert with check (auth.uid()=user_id);
drop policy if exists "Users can update their own progress" on public.user_progress;
create policy "Users can update their own progress" on public.user_progress for update using (auth.uid()=user_id) with check (auth.uid()=user_id);
create or replace function public.admin_user_overview()
returns table(user_id uuid,email text,created_at timestamptz,last_sign_in_at timestamptz,progress jsonb,updated_at timestamptz)
language plpgsql security definer set search_path=''
as $$
begin
 if coalesce(auth.jwt()->'app_metadata'->>'role','') <> 'admin' then raise exception 'Admin role required'; end if;
 return query select u.id,u.email,u.created_at,u.last_sign_in_at,coalesce(p.progress,'{}'::jsonb),p.updated_at from auth.users u left join public.user_progress p on p.user_id=u.id order by u.created_at desc;
end; $$;
revoke all on function public.admin_user_overview() from public;
grant execute on function public.admin_user_overview() to authenticated;
