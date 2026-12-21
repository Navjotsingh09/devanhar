begin;
create table vidyala_finance_2027.email_log (
 applicant bigint not null, kind text not null check(kind in ('acceptance','confirmation')),
 recipient text not null, actor uuid not null, state text not null check(state in ('sending','sent','needs_review')),
 claimed timestamptz not null default clock_timestamp(), finished timestamptz, provider_id text,
 primary key(applicant,kind)
);
alter table vidyala_finance_2027.email_log enable row level security;
revoke all on vidyala_finance_2027.email_log from public, anon, authenticated;
create function public.vidyala_fee_email_2027(op text, staff uuid, student bigint, mail_kind text default null, version bigint default null, expected_email text default null, provider_id text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare last_id bigint; enrolled_id bigint; state_now text; paid integer; recipient_now text; app_status text; has_plan boolean;
begin
 if staff is null or not exists (
 select 1 from public.admin_profiles p where p.id=staff and (p.role in ('admin','super_admin') or
 (p.role='staff' and exists(select 1 from public.staff_programme_access g where g.user_id=staff and g.programme='vidyala' and g.role='programme_manager'))))
 then raise exception 'Restricted' using errcode='42501'; end if;
 if student is null then raise exception 'Invalid student'; end if;
 if op='history' then
 return coalesce((select jsonb_agg(jsonb_build_object('kind',l.kind,'recipient',l.recipient,'state',l.state,'claimed',l.claimed,'finished',l.finished,'provider',l.provider_id) order by l.claimed) from vidyala_finance_2027.email_log l where l.applicant=student),'[]'::jsonb);
 end if;
 if mail_kind is null or mail_kind not in ('acceptance','confirmation') then raise exception 'Invalid message'; end if;
 if op in ('sent','needs_review') then
  update vidyala_finance_2027.email_log l set state=op, finished=clock_timestamp(), provider_id=case when op='sent' then vidyala_fee_email_2027.provider_id else null end
   where l.applicant=student and l.kind=mail_kind and l.actor=staff and l.state='sending';
  if not found then raise exception 'No pending claim'; end if;
  return jsonb_build_object('saved',true);
 end if;
 if op not in ('preview','claim') then raise exception 'Invalid action'; end if;
 perform pg_advisory_xact_lock(hashtextextended('vidyala2027:'||student::text,0));
 select coalesce(max(id),0),coalesce(sum(case when kind='payment' then pence when kind='refund' then -pence else 0 end),0)
 into last_id,paid from vidyala_finance_2027.entries where applicant=student;
 select id,kind into enrolled_id,state_now from vidyala_finance_2027.entries where applicant=student and kind in ('enrol','cancel') order by id desc limit 1;
 select btrim(email),status into recipient_now,app_status from public.vidyala_applications where id=student;
 select exists(select 1 from vidyala_finance_2027.entries where applicant=student and kind='plan' and id>enrolled_id) into has_plan;
 if version is distinct from last_id or state_now is distinct from 'enrol' or app_status is null or app_status not in ('approved','pending') or recipient_now is null or recipient_now !~ '^[^[:space:]@,;<>]+@[^[:space:]@,;<>]+[.][^[:space:]@,;<>]+$'
 then raise exception 'Review current fee list and recipient'; end if;
 if (mail_kind='acceptance' and (paid<>0 or has_plan)) or (mail_kind='confirmation' and paid<>25000) then raise exception 'Payment state not eligible'; end if;
 if exists(select 1 from vidyala_finance_2027.email_log where applicant=student and kind=mail_kind) then raise exception 'Email already claimed' using errcode='23505'; end if;
 if op='claim' then
  if recipient_now is distinct from expected_email then raise exception 'Recipient changed'; end if;
  insert into vidyala_finance_2027.email_log(applicant,kind,recipient,actor,state) values(student,mail_kind,recipient_now,staff,'sending');
 end if;
 return jsonb_build_object('recipient',recipient_now);
end; $$;
revoke all on function public.vidyala_fee_email_2027(text,uuid,bigint,text,bigint,text,text) from public, anon, authenticated;
grant execute on function public.vidyala_fee_email_2027(text,uuid,bigint,text,bigint,text,text) to service_role;
notify pgrst,'reload schema';
commit;
