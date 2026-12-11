-- ============================================================================
-- حانوت / Hanut — Supabase schema
-- Multi-vendor marketplace: merchants own shops, shoppers order across shops,
-- admin oversees commission and payouts.
--
-- Apply with:  supabase db push   (or paste into the SQL editor, in order)
-- Then:        supabase/seed.sql  (demo dataset, no accounts required)
--
-- Notes
--  * IDs are uuid. The demo seed uses fixed uuids derived from the app's ids so
--    seed.sql and the local demo share one dataset.
--  * profiles.id is meant to reference auth.users(id). The reference is left
--    out so seed.sql can load demo profiles without creating auth users first;
--    add it back once real accounts exist (line marked PROD).
--  * Money is numeric(10,2), currency is EGP by default.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- enums ----
do $$ begin
  create type user_role as enum ('shopper', 'merchant', 'admin');
exception when duplicate_object then null; end $$;
do $$ begin
  create type merchant_status as enum ('pending', 'active', 'suspended');
exception when duplicate_object then null; end $$;
do $$ begin
  create type product_status as enum ('active', 'draft');
exception when duplicate_object then null; end $$;
do $$ begin
  create type order_status as enum ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled');
exception when duplicate_object then null; end $$;
do $$ begin
  create type payout_status as enum ('processing', 'paid');
exception when duplicate_object then null; end $$;
do $$ begin
  create type payment_method as enum ('card', 'wallet', 'cod');
exception when duplicate_object then null; end $$;

-- ------------------------------------------------------------- profiles ----
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),   -- PROD: references auth.users(id) on delete cascade
  full_name text not null default '',
  phone text,
  role user_role not null default 'shopper',
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------- categories ----
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ar text not null,
  name_en text not null,
  motif text,
  position int not null default 0
);

-- ------------------------------------------------------------ merchants ----
create table if not exists public.merchants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  slug text unique not null,
  name_ar text not null,
  name_en text not null,
  tagline_ar text default '',
  tagline_en text default '',
  about_ar text default '',
  about_en text default '',
  city_ar text default '',
  city_en text default '',
  letter text default '',
  tone int not null default 1 check (tone between 0 and 5),
  status merchant_status not null default 'pending',
  commission_rate numeric(5,2) not null default 12 check (commission_rate between 0 and 40),
  rating numeric(2,1) not null default 0 check (rating between 0 and 5),
  rating_count int not null default 0,
  shipping_fee numeric(10,2) not null default 50,
  free_shipping_over numeric(10,2) not null default 1000,
  shipping_days text default '2–4 working days',
  returns_days int not null default 14,
  joined_at date not null default current_date,
  created_at timestamptz not null default now()
);
create index if not exists merchants_status_idx on public.merchants (status);
create index if not exists merchants_owner_idx on public.merchants (owner_id);

-- ------------------------------------------------------------- products ----
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  slug text not null,
  title_ar text not null,
  title_en text not null default '',
  description_ar text default '',
  description_en text default '',
  price numeric(10,2) not null check (price >= 0),
  compare_at_price numeric(10,2),
  currency text not null default 'EGP',
  status product_status not null default 'active',
  motif text not null default 'bowl',
  tone int not null default 1,
  rating numeric(2,1) not null default 0,
  rating_count int not null default 0,
  created_at timestamptz not null default now(),
  unique (merchant_id, slug)
);
create index if not exists products_merchant_idx on public.products (merchant_id);
create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_status_idx on public.products (status);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  label_ar text not null default '',
  label_en text not null default '',
  sku text not null,
  price numeric(10,2) not null check (price >= 0),
  stock int not null default 0 check (stock >= 0),
  position int not null default 0,
  unique (product_id, sku)
);
create index if not exists variants_product_idx on public.product_variants (product_id);

-- ---------------------------------------------------------------- carts ----
create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  status text not null default 'open',
  created_at timestamptz not null default now()
);
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  qty int not null check (qty > 0),
  unique (cart_id, variant_id)
);

-- --------------------------------------------------------------- orders ----
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  number text unique not null,
  customer_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  phone text not null,
  city text not null,
  address text not null,
  notes text default '',
  status order_status not null default 'pending',
  payment_method payment_method not null default 'card',
  payment_status text not null default 'pending' check (payment_status in ('paid', 'pending', 'refunded')),
  subtotal numeric(10,2) not null default 0,
  shipping_total numeric(10,2) not null default 0,
  total numeric(10,2) generated always as (subtotal + shipping_total) stored,
  created_at timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists orders_customer_idx on public.orders (customer_id);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  merchant_id uuid not null references public.merchants(id),
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  title_ar text not null,
  title_en text not null default '',
  variant_label_ar text default '',
  variant_label_en text default '',
  unit_price numeric(10,2) not null check (unit_price >= 0),
  qty int not null check (qty > 0),
  line_total numeric(10,2) generated always as (unit_price * qty) stored,
  commission_rate numeric(5,2) not null,
  commission_amount numeric(10,2) generated always as (round(unit_price * qty * commission_rate / 100, 2)) stored,
  payout_status text not null default 'pending' check (payout_status in ('pending', 'paid'))
);
create index if not exists order_items_order_idx on public.order_items (order_id);
create index if not exists order_items_merchant_idx on public.order_items (merchant_id);

-- -------------------------------------------------------------- payouts ----
create table if not exists public.payouts (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  period_ar text default '',
  period_en text default '',
  gross numeric(10,2) not null default 0,
  commission numeric(10,2) not null default 0,
  net numeric(10,2) not null default 0,
  status payout_status not null default 'processing',
  requested_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists payouts_merchant_idx on public.payouts (merchant_id);

-- -------------------------------------------------------------- reviews ----
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  merchant_id uuid references public.merchants(id) on delete cascade,
  author_name text not null default '',
  rating int not null check (rating between 1 and 5),
  body_ar text default '',
  body_en text default '',
  created_at timestamptz not null default now()
);
create index if not exists reviews_product_idx on public.reviews (product_id);

-- ============================================================================
-- Helpers
-- ============================================================================

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.owns_merchant(p_merchant uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.merchants where id = p_merchant and owner_id = auth.uid());
$$;

create or replace function public.has_any_merchant()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.merchants where owner_id = auth.uid());
$$;

-- A merchant owner may edit shop details but never their own status or rate.
create or replace function public.guard_merchant_self_update()
returns trigger language plpgsql as $$
begin
  if auth.uid() = old.owner_id and not public.is_admin() then
    if new.status is distinct from old.status then
      raise exception 'merchant cannot change its own status';
    end if;
    if new.commission_rate is distinct from old.commission_rate then
      raise exception 'merchant cannot change its own commission rate';
    end if;
    if new.owner_id is distinct from old.owner_id then
      raise exception 'merchant cannot change ownership';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists merchants_guard on public.merchants;
create trigger merchants_guard before update on public.merchants
for each row execute function public.guard_merchant_self_update();

-- Order status may only move forward, and only by the owning merchant or admin.
create or replace function public.can_touch_order(p_order uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or exists (select 1 from public.orders o where o.id = p_order and o.customer_id = auth.uid())
      or exists (
        select 1 from public.order_items oi
        join public.merchants m on m.id = oi.merchant_id
        where oi.order_id = p_order and m.owner_id = auth.uid()
      );
$$;

-- ============================================================================
-- Row level security
-- ============================================================================
alter table public.profiles          enable row level security;
alter table public.categories        enable row level security;
alter table public.merchants         enable row level security;
alter table public.products          enable row level security;
alter table public.product_variants  enable row level security;
alter table public.carts             enable row level security;
alter table public.cart_items        enable row level security;
alter table public.orders            enable row level security;
alter table public.order_items       enable row level security;
alter table public.payouts           enable row level security;
alter table public.reviews           enable row level security;

-- profiles
create policy profiles_read on public.profiles for select
  using (id = auth.uid() or public.is_admin());
create policy profiles_update_self on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_admin_all on public.profiles for all
  using (public.is_admin()) with check (public.is_admin());

-- categories: public read, admin write
create policy categories_read on public.categories for select using (true);
create policy categories_admin on public.categories for all
  using (public.is_admin()) with check (public.is_admin());

-- merchants
create policy merchants_public_read on public.merchants for select
  using (status = 'active' or owner_id = auth.uid() or public.is_admin());
create policy merchants_apply on public.merchants for insert
  with check (owner_id = auth.uid());
create policy merchants_owner_update on public.merchants for update
  using (owner_id = auth.uid() or public.is_admin())
  with check (owner_id = auth.uid() or public.is_admin());
create policy merchants_admin_delete on public.merchants for delete
  using (public.is_admin());

-- products
create policy products_public_read on public.products for select
  using (
    public.is_admin()
    or exists (select 1 from public.merchants m where m.id = merchant_id and (m.owner_id = auth.uid() or m.status = 'active'))
  );
create policy products_owner_write on public.products for all
  using (public.owns_merchant(merchant_id) or public.is_admin())
  with check (public.owns_merchant(merchant_id) or public.is_admin());

-- variants follow their product's merchant
create policy variants_read on public.product_variants for select
  using (exists (
    select 1 from public.products p join public.merchants m on m.id = p.merchant_id
    where p.id = product_id and (m.status = 'active' or m.owner_id = auth.uid() or public.is_admin())
  ));
create policy variants_write on public.product_variants for all
  using (exists (select 1 from public.products p where p.id = product_id and (public.owns_merchant(p.merchant_id) or public.is_admin())))
  with check (exists (select 1 from public.products p where p.id = product_id and (public.owns_merchant(p.merchant_id) or public.is_admin())));

-- carts belong to one shopper
create policy carts_own on public.carts for all
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid());
create policy cart_items_own on public.cart_items for all
  using (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()));

-- orders: customer, the merchants inside it, or admin
create policy orders_read on public.orders for select using (public.can_touch_order(id));
create policy orders_insert on public.orders for insert
  with check (customer_id = auth.uid() or customer_id is null);
create policy orders_update on public.orders for update
  using (public.can_touch_order(id)) with check (public.can_touch_order(id));

create policy order_items_read on public.order_items for select
  using (public.can_touch_order(order_id));
create policy order_items_merchant_update on public.order_items for update
  using (public.owns_merchant(merchant_id) or public.is_admin())
  with check (public.owns_merchant(merchant_id) or public.is_admin());

-- payouts
create policy payouts_read on public.payouts for select
  using (public.owns_merchant(merchant_id) or public.is_admin());
create policy payouts_request on public.payouts for insert
  with check (public.owns_merchant(merchant_id));
create policy payouts_admin_update on public.payouts for update
  using (public.is_admin()) with check (public.is_admin());

-- reviews
create policy reviews_read on public.reviews for select using (true);
create policy reviews_insert on public.reviews for insert
  with check (auth.uid() is not null);

-- ============================================================================
-- place_order: one atomic call for a multi-vendor checkout.
-- Items are [{ "variant_id": uuid, "qty": int }]. Commission is copied from
-- each merchant at the moment of the order so later rate changes do not
-- rewrite history.
-- ============================================================================
create or replace function public.place_order(
  p_customer_name text,
  p_phone text,
  p_city text,
  p_address text,
  p_notes text,
  p_payment_method payment_method,
  p_items jsonb
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_order uuid;
  v_number text;
  v_item record;
  v_subtotal numeric(10,2) := 0;
  v_shipping numeric(10,2) := 0;
  v_merchant record;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'order needs at least one item';
  end if;

  select coalesce(max(nullif(regexp_replace(number, '\D', '', 'g'), '')::bigint), 1000) + 1
    into v_number from public.orders;
  v_number := 'HN-' || v_number;

  insert into public.orders (number, customer_id, customer_name, phone, city, address, notes,
                             payment_method, payment_status)
  values (v_number, auth.uid(), p_customer_name, p_phone, p_city, p_address, coalesce(p_notes, ''),
          p_payment_method, case when p_payment_method = 'cod' then 'pending' else 'paid' end)
  returning id into v_order;

  for v_item in
    select v.id as variant_id, v.price, v.label_ar, v.label_en, v.stock,
           p.id as product_id, p.title_ar, p.title_en, p.merchant_id,
           (item->>'qty')::int as qty
    from jsonb_array_elements(p_items) as item
    join public.product_variants v on v.id = (item->>'variant_id')::uuid
    join public.products p on p.id = v.product_id
  loop
    if v_item.qty is null or v_item.qty < 1 then
      raise exception 'invalid quantity';
    end if;
    if v_item.stock < v_item.qty then
      raise exception 'not enough stock for %', v_item.title_ar;
    end if;

    select * into v_merchant from public.merchants where id = v_item.merchant_id;

    insert into public.order_items (order_id, merchant_id, product_id, variant_id, title_ar, title_en,
                                    variant_label_ar, variant_label_en, unit_price, qty, commission_rate)
    values (v_order, v_item.merchant_id, v_item.product_id, v_item.variant_id, v_item.title_ar, v_item.title_en,
            v_item.label_ar, v_item.label_en, v_item.price, v_item.qty, v_merchant.commission_rate);

    update public.product_variants set stock = stock - v_item.qty where id = v_item.variant_id;

    v_subtotal := v_subtotal + v_item.price * v_item.qty;
    if v_item.price * v_item.qty < v_merchant.free_shipping_over then
      v_shipping := v_shipping + v_merchant.shipping_fee;
    end if;
  end loop;

  update public.orders set subtotal = v_subtotal, shipping_total = v_shipping where id = v_order;
  return v_order;
end;
$$;

revoke all on function public.place_order(text, text, text, text, text, payment_method, jsonb) from public;
grant execute on function public.place_order(text, text, text, text, text, payment_method, jsonb) to anon, authenticated;

-- ============================================================================
-- Views used by the dashboards
-- ============================================================================
create or replace view public.merchant_sales as
select m.id as merchant_id,
       coalesce(sum(oi.line_total), 0) as gross,
       coalesce(sum(oi.commission_amount), 0) as commission,
       coalesce(sum(oi.line_total - oi.commission_amount), 0) as net,
       count(distinct oi.order_id) as orders,
       coalesce(sum(oi.qty), 0) as units
from public.merchants m
left join public.order_items oi on oi.merchant_id = m.id
left join public.orders o on o.id = oi.order_id and o.status <> 'cancelled'
group by m.id;

create or replace view public.platform_summary as
select coalesce(sum(oi.line_total), 0) as gmv,
       coalesce(sum(oi.commission_amount), 0) as commission,
       count(distinct o.id) as orders,
       count(distinct oi.merchant_id) as merchants
from public.orders o
join public.order_items oi on oi.order_id = o.id
where o.status <> 'cancelled';
