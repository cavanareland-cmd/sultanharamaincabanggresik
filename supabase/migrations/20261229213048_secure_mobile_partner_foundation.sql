create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.partner_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  referred_by_code text,
  motivation text,
  status text not null default 'pending'
    check (status in ('pending','approved','rejected','withdrawn')),
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  review_notes text
);

create table public.partner_tiers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  rank integer not null unique check (rank > 0),
  min_qualified_sales integer not null default 0 check (min_qualified_sales >= 0),
  min_sales_amount numeric(14,2) not null default 0 check (min_sales_amount >= 0),
  commission_type text not null check (commission_type in ('percentage','fixed')),
  commission_value numeric(12,4) not null check (commission_value >= 0),
  is_active boolean not null default true,
  effective_from timestamptz not null default now(),
  effective_until timestamptz,
  created_at timestamptz not null default now(),
  check (effective_until is null or effective_until > effective_from)
);

create table public.partners (
  user_id uuid primary key references auth.users(id) on delete restrict,
  partner_code text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  sponsor_partner_id uuid references public.partners(user_id) on delete set null,
  status text not null default 'active' check (status in ('active','suspended','terminated')),
  approved_at timestamptz not null default now(),
  approved_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  check (sponsor_partner_id is null or sponsor_partner_id <> user_id)
);

create table public.customer_orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('SHG-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))),
  customer_id uuid not null references auth.users(id) on delete restrict,
  package_id uuid references public.packages(id) on delete set null,
  attributed_partner_id uuid references public.partners(user_id) on delete set null,
  package_snapshot jsonb not null default '{}'::jsonb,
  order_status text not null default 'pending'
    check (order_status in ('pending','confirmed','cancelled','completed','refunded')),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid','partial','paid','refunded')),
  gross_amount numeric(14,2) not null default 0 check (gross_amount >= 0),
  paid_amount numeric(14,2) not null default 0 check (paid_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (paid_amount <= gross_amount or payment_status = 'refunded')
);

create table public.partner_commission_ledger (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(user_id) on delete restrict,
  order_id uuid not null references public.customer_orders(id) on delete restrict,
  tier_id uuid references public.partner_tiers(id) on delete set null,
  commission_basis numeric(14,2) not null check (commission_basis >= 0),
  commission_type text not null check (commission_type in ('percentage','fixed')),
  commission_value numeric(12,4) not null check (commission_value >= 0),
  commission_amount numeric(14,2) not null check (commission_amount >= 0),
  status text not null default 'pending'
    check (status in ('pending','approved','payable','paid','reversed')),
  calculation_note text,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  approved_by uuid references auth.users(id) on delete set null,
  paid_at timestamptz,
  unique (partner_id, order_id)
);

create index partner_applications_status_idx on public.partner_applications(status, submitted_at desc);
create index partners_sponsor_partner_id_idx on public.partners(sponsor_partner_id);
create index customer_orders_customer_id_idx on public.customer_orders(customer_id, created_at desc);
create index customer_orders_partner_id_idx on public.customer_orders(attributed_partner_id, created_at desc);
create index partner_commission_partner_status_idx on public.partner_commission_ledger(partner_id, status, created_at desc);
create index partner_commission_order_id_idx on public.partner_commission_ledger(order_id);

alter table public.profiles enable row level security;
alter table public.partner_applications enable row level security;
alter table public.partner_tiers enable row level security;
alter table public.partners enable row level security;
alter table public.customer_orders enable row level security;
alter table public.partner_commission_ledger enable row level security;

revoke all on public.profiles, public.partner_applications, public.partner_tiers,
  public.partners, public.customer_orders, public.partner_commission_ledger
from anon, authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.partner_applications to authenticated;
grant select on public.partner_tiers, public.partners, public.customer_orders,
  public.partner_commission_ledger to authenticated;

create policy "Users read own profile" on public.profiles
for select to authenticated using (user_id = (select auth.uid()));
create policy "Users create own profile" on public.profiles
for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users update own profile" on public.profiles
for update to authenticated using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
create policy "Admins manage profiles" on public.profiles
for all to authenticated using (has_role((select auth.uid()), 'admin'::app_role))
with check (has_role((select auth.uid()), 'admin'::app_role));

create policy "Users submit own partner application" on public.partner_applications
for insert to authenticated with check (user_id = (select auth.uid()) and status = 'pending');
create policy "Users read own partner application" on public.partner_applications
for select to authenticated using (user_id = (select auth.uid()));
create policy "Admins manage partner applications" on public.partner_applications
for all to authenticated using (has_role((select auth.uid()), 'admin'::app_role))
with check (has_role((select auth.uid()), 'admin'::app_role));

create policy "Active partners read current tiers" on public.partner_tiers
for select to authenticated using (
  is_active = true and exists (
    select 1 from public.partners p
    where p.user_id = (select auth.uid()) and p.status = 'active'
  )
);
create policy "Admins manage partner tiers" on public.partner_tiers
for all to authenticated using (has_role((select auth.uid()), 'admin'::app_role))
with check (has_role((select auth.uid()), 'admin'::app_role));

create policy "Partners read own record" on public.partners
for select to authenticated using (user_id = (select auth.uid()));
create policy "Admins manage partners" on public.partners
for all to authenticated using (has_role((select auth.uid()), 'admin'::app_role))
with check (has_role((select auth.uid()), 'admin'::app_role));

create policy "Customers and attributed partners read orders" on public.customer_orders
for select to authenticated using (
  customer_id = (select auth.uid())
  or attributed_partner_id = (select auth.uid())
  or has_role((select auth.uid()), 'admin'::app_role)
);
create policy "Admins manage orders" on public.customer_orders
for all to authenticated using (has_role((select auth.uid()), 'admin'::app_role))
with check (has_role((select auth.uid()), 'admin'::app_role));

create policy "Partners read own commission ledger" on public.partner_commission_ledger
for select to authenticated using (partner_id = (select auth.uid()));
create policy "Admins manage commission ledger" on public.partner_commission_ledger
for all to authenticated using (has_role((select auth.uid()), 'admin'::app_role))
with check (has_role((select auth.uid()), 'admin'::app_role));
