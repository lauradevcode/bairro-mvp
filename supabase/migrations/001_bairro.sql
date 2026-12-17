-- Execute inteiro no SQL Editor do projeto Bairro. Pode executar de novo.
begin;
create schema if not exists bairro_interno;
revoke all on schema bairro_interno from public,anon,authenticated;
create table if not exists public.perfis (
 id uuid primary key references auth.users(id) on delete cascade,
 criado_em timestamptz not null default now()
);
create table if not exists public.empresas (
 titular uuid primary key references public.perfis(id) on delete cascade,
 nome text not null, responsavel text not null, segmento text not null,
 plano_solicitado text, criado_em timestamptz not null default now()
);
create table if not exists public.operacao_loja (
 titular uuid primary key references public.empresas(titular) on delete cascade,
 versao integer not null default 0, dados jsonb,
 atualizado_em timestamptz not null default now(),
 constraint formato_loja check (dados is null or (jsonb_typeof(dados)='object' and dados ?& array['book','services','chat','names'] and jsonb_typeof(dados->'book')='array' and jsonb_typeof(dados->'services')='array' and jsonb_typeof(dados->'chat')='array' and jsonb_typeof(dados->'names')='array' and octet_length(dados::text)<1000000))
);
alter table public.perfis enable row level security;
alter table public.empresas enable row level security;
alter table public.operacao_loja enable row level security;
revoke all on public.perfis,public.empresas,public.operacao_loja from public, anon, authenticated;
grant select on public.perfis,public.empresas,public.operacao_loja to authenticated;
grant update(dados,versao,atualizado_em) on public.operacao_loja to authenticated;
drop policy if exists bairro_perfil on public.perfis;
create policy bairro_perfil on public.perfis for select to authenticated using(id=(select auth.uid()));
drop policy if exists bairro_empresa on public.empresas;
create policy bairro_empresa on public.empresas for select to authenticated using(titular=(select auth.uid()));
drop policy if exists bairro_leitura on public.operacao_loja;
create policy bairro_leitura on public.operacao_loja for select to authenticated using(titular=(select auth.uid()));
drop policy if exists bairro_escrita on public.operacao_loja;
create policy bairro_escrita on public.operacao_loja for update to authenticated using(titular=(select auth.uid())) with check(titular=(select auth.uid()));
-- Metadados de cadastro não concedem privilégios de sócio.
create or replace function bairro_interno.cadastrar(uid uuid, meta jsonb)
returns void language plpgsql security definer set search_path='' as $$
begin
 insert into public.perfis(id) values(uid) on conflict do nothing;
 if nullif(trim(meta->>'business'),'') is not null and nullif(trim(meta->>'owner'),'') is not null then
 insert into public.empresas(titular,nome,responsavel,segmento,plano_solicitado)
 values(uid,left(meta->>'business',70),left(meta->>'owner',70),case when meta->>'type'='Barbearia' then 'Barbearia' else 'Salão e estética' end,left(meta->>'requested_plan',30)) on conflict do nothing;
 insert into public.operacao_loja(titular) values(uid) on conflict do nothing;
 end if;
end $$;
create or replace function bairro_interno.ao_cadastrar()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 perform bairro_interno.cadastrar(new.id,new.raw_user_meta_data);
 return new;
end $$;
revoke all on function bairro_interno.cadastrar(uuid,jsonb),bairro_interno.ao_cadastrar() from public,anon,authenticated;
drop trigger if exists bairro_novo_usuario on auth.users;
create trigger bairro_novo_usuario after insert or update of raw_user_meta_data on auth.users for each row execute function bairro_interno.ao_cadastrar();
select bairro_interno.cadastrar(id,raw_user_meta_data) from auth.users;
notify pgrst,'reload schema';
commit;
select (select count(*) from public.perfis) as perfis, (select count(*) from public.empresas) as empresas, (select count(*) from public.operacao_loja) as operacoes;
