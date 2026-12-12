-- Leadora (IntentFlow AI) initial Supabase schema

create table if not exists public.discovery_runs (
    id uuid primary key,
    industry text not null,
    location text not null,
    icp_description text not null,
    credit_usage jsonb not null default '{}'::jsonb,
    mock_mode boolean not null default false,
    created_at timestamptz not null default now()
);

create table if not exists public.leads (
    id uuid primary key,
    run_id uuid references public.discovery_runs(id) on delete cascade,
    company_name text not null,
    website text not null,
    industry text not null,
    location text not null,
    description text not null default '',
    signals jsonb not null default '[]'::jsonb,
    score jsonb,
    outreach jsonb,
    source_urls jsonb not null default '[]'::jsonb,
    total_score integer not null default 0,
    researched_at timestamptz not null default now()
);

create index if not exists idx_leads_run_id on public.leads(run_id);
create index if not exists idx_leads_total_score on public.leads(total_score desc);
