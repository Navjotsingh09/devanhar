-- Give the existing programme manager Daljit Kaur access to the SPN Internships space.
-- Run once in the Devanhaar database (DEVANHAAR1), not any other Supabase project, after the code is released.
-- Requires public.spn_submissions (supabase-spn-submissions.sql) and Daljit's existing programme-scoped staff
-- account. The dashboard reads applications with the server's service role after checking this grant, so this
-- script adds no direct table access for her account.
begin;
do $grant$
declare v_user uuid; v_check text;
begin
 if to_regclass('public.spn_submissions') is null then
  raise exception 'public.spn_submissions does not exist; run supabase-spn-submissions.sql first. Nothing changed';
 end if;
 select u.id into v_user from auth.users u
 join public.admin_profiles p on p.id=u.id
 where lower(u.email)='daljit.kaur@devanhaar.com' and p.role='staff';
 if v_user is null then
  raise exception 'Staff account daljit.kaur@devanhaar.com with role staff was not found; nothing changed';
 end if;
 if not exists(select 1 from public.staff_programme_access where user_id=v_user) then
  raise exception 'Expected an existing programme-scoped staff account; adding SPN to an unscoped account would remove its general staff access. Nothing changed';
 end if;
 if exists(select 1 from public.staff_programme_access where programme='spn' and user_id<>v_user) then
  raise exception 'SPN scope already belongs to another account; nothing changed';
 end if;
 select pg_get_expr(conbin,conrelid) into v_check from pg_constraint
 where conrelid='public.staff_programme_access'::regclass
 and conname='staff_programme_access_programme_check' and contype='c';
 if v_check is null then raise exception 'Programme constraint could not be verified; nothing changed';end if;
 if position('''spn''' in v_check)=0 then
  alter table public.staff_programme_access drop constraint staff_programme_access_programme_check;
  execute format('alter table public.staff_programme_access add constraint staff_programme_access_programme_check check (programme = %L or (%s))','spn',v_check);
 end if;
 insert into public.staff_programme_access(programme,user_id) values('spn',v_user)
 on conflict(programme) do nothing;
 if not exists(select 1 from public.staff_programme_access where programme='spn' and user_id=v_user) then
  raise exception 'SPN grant was not created';
 end if;
end $grant$;
commit;
select u.email,p.role,array_agg(a.programme order by a.programme) as programmes
from auth.users u join public.admin_profiles p on p.id=u.id
join public.staff_programme_access a on a.user_id=u.id
where lower(u.email)='daljit.kaur@devanhaar.com'
group by u.email,p.role;
