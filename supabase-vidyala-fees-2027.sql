begin;
create schema vidyala_finance_2027;
revoke all on schema vidyala_finance_2027 from public, anon, authenticated;
create table vidyala_finance_2027.entries (
 id bigint generated always as identity primary key,
 applicant bigint not null, kind text not null check (kind in ('enrol','payment','refund','plan','cancel')),
 pence integer not null check(pence between 0 and 25000),
 reference text unique, due date, actor uuid not null, logged timestamptz not null default clock_timestamp()
);
alter table vidyala_finance_2027.entries enable row level security;
revoke all on vidyala_finance_2027.entries from public, anon, authenticated;
create index on vidyala_finance_2027.entries(applicant,id);
create function public.vidyala_fees_2027(op text default 'read', student bigint default null, amount integer default 0, ref text default null, deadline date default null, version bigint default 0)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid(); last_id bigint; state text; balance integer; txn text;
begin
 if uid is null or not exists (
 select 1 from public.admin_profiles p where p.id=uid and (p.role in ('admin','super_admin') or
 (p.role='staff' and exists(select 1 from public.staff_programme_access g where g.user_id=uid and g.programme='vidyala' and g.role='programme_manager'))))
 then raise exception 'Restricted' using errcode='42501'; end if;
 if op='read' then
 return jsonb_build_object('students',coalesce((select jsonb_agg(jsonb_build_object('id',a.id::text,'name',concat_ws(' ',a.first_name,a.last_name),'email',a.email,'status',a.status,'applied',a.created_at) order by a.id)
 from public.vidyala_applications a where a.status in ('approved','pending') or exists (select 1 from vidyala_finance_2027.entries e where e.applicant=a.id)), '[]'::jsonb),
 'entries',coalesce((select jsonb_agg(jsonb_build_object('id',e.id,'student',e.applicant::text,'kind',e.kind,'pence',e.pence,'ref',e.reference,'due',e.due,'logged',e.logged) order by e.id) from vidyala_finance_2027.entries e),'[]'::jsonb));
 end if;
 if student is null or op is null or op not in ('enrol','payment','refund','plan','cancel') then raise exception 'Invalid action'; end if;
 perform pg_advisory_xact_lock(hashtextextended('vidyala2027:'||student::text,0));
 select coalesce(max(id),0),coalesce(sum(case when kind='payment' then pence when kind='refund' then -pence else 0 end),0)
 into last_id,balance from vidyala_finance_2027.entries where applicant=student;
 if version is distinct from last_id then raise exception 'Refresh required'; end if;
 select kind into state from vidyala_finance_2027.entries where applicant=student and kind in ('enrol','cancel') order by id desc limit 1;
 if op not in ('refund','cancel') and not exists (select 1 from public.vidyala_applications where id=student and status in ('approved','pending')) then raise exception 'Inactive application'; end if;
 if op='enrol' then
  if state='enrol' then raise exception 'Already enrolled'; end if;
 elsif state is distinct from 'enrol' then raise exception 'Not enrolled';
 end if;
 if op='cancel' and balance<>0 then raise exception 'Outstanding credit'; end if;
 if op in ('payment','refund') then
  txn:=upper(btrim(ref));
  if txn is null or txn !~ '^[A-Z0-9][A-Z0-9._:/-]{2,119}$' or amount is null or amount not between 1 and 25000 or
   (op='payment' and balance+amount>25000) or (op='refund' and amount>balance) then raise exception 'Check amount and reference'; end if;
 elsif amount is distinct from 0 or ref is not null then raise exception 'Unexpected payment'; end if;
 if op='plan' and (deadline is null or not (deadline between date '2026-12-01' and date '2028-12-31') or balance>=25000) then raise exception 'Invalid arrangement'; end if;
 insert into vidyala_finance_2027.entries(applicant,kind,pence,reference,due,actor) values(student,op,amount,txn,case when op='plan' then deadline end,uid);
 return jsonb_build_object('saved',true);
end; $$;
revoke all on function public.vidyala_fees_2027(text,bigint,integer,text,date,bigint) from public, anon, authenticated;
grant execute on function public.vidyala_fees_2027(text,bigint,integer,text,date,bigint) to authenticated;
notify pgrst,'reload schema';
commit;
