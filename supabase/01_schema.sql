-- =========================================================
-- WAVETECH: core schema
-- =========================================================
create extension if not exists pgcrypto;

-- ---------- Admins ----------
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- Categories ----------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_en text not null,
  name_ar text not null,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- Products ----------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete restrict,
  slug text unique not null,
  name_en text not null,
  name_ar text,
  description_en text,
  description_ar text,
  brand text,
  condition text not null default 'new' check (condition in ('new', 'used', 'refurbished')),
  price numeric(12,2) not null check (price >= 0),
  old_price numeric(12,2) check (old_price is null or old_price >= price),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  specifications jsonb not null default '{}'::jsonb,
  included_in_box text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_category_idx on public.products(category_id);
create index products_active_idx on public.products(is_active);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  sort_order integer not null default 0
);

-- ---------- Wilayas & delivery ----------
create table public.wilayas (
  code smallint primary key check (code between 1 and 58),
  name_en text not null,
  name_ar text not null,
  home_fee numeric(10,2),
  desk_fee numeric(10,2),
  estimated_days text,
  is_delivery_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

-- ---------- Customers ----------
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text unique not null,
  email text,
  wilaya_code smallint references public.wilayas(code),
  commune text,
  address text,
  created_at timestamptz not null default now()
);

-- ---------- Orders ----------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity unique,
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null,
  phone text not null,
  wilaya_code smallint not null references public.wilayas(code),
  commune text,
  address text,
  notes text,
  delivery_method text not null check (delivery_method in ('home', 'desk')),
  delivery_fee numeric(10,2) not null,
  subtotal numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  status text not null default 'pending' check (status in
    ('pending','confirmed','processing','ready_for_shipping','shipped','delivered','cancelled','returned')),
  delivery_status text not null default 'preparing' check (delivery_status in
    ('preparing','ready_for_dispatch','dispatched','in_transit','delivered','delivery_failed','returned')),
  payment_method text not null default 'cod',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_status_idx on public.orders(status);
create index orders_created_idx on public.orders(created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price numeric(12,2) not null,
  quantity integer not null check (quantity > 0)
);

create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  changed_by uuid references auth.users(id),
  changed_at timestamptz not null default now()
);

-- ---------- Site settings (single row) ----------
create table public.site_settings (
  id smallint primary key default 1 check (id = 1),
  store_name text default 'WaveTech',
  phone text,
  whatsapp text,
  email text,
  instagram_url text,
  facebook_url text,
  tiktok_url text,
  address text,
  working_hours text,
  support_message text,
  cod_enabled boolean not null default true
);
insert into public.site_settings (id) values (1);

-- ---------- Row Level Security ----------
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.wilayas enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.site_settings enable row level security;

create policy "public read categories" on public.categories
  for select using (is_active or public.is_admin());
create policy "public read products" on public.products
  for select using (is_active or public.is_admin());
create policy "public read product images" on public.product_images
  for select using (true);
create policy "public read wilayas" on public.wilayas
  for select using (true);
create policy "public read settings" on public.site_settings
  for select using (true);

create policy "admin manage admins" on public.admins
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage categories" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage products" on public.products
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage product images" on public.product_images
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage wilayas" on public.wilayas
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage settings" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage customers" on public.customers
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage orders" on public.orders
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage order items" on public.order_items
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage history" on public.order_status_history
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- Secure order placement ----------
create or replace function public.place_order(
  p_customer jsonb,
  p_items jsonb,
  p_delivery_method text
) returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  v_order_id uuid;
  v_fee numeric;
  v_subtotal numeric := 0;
  v_price numeric;
  v_name text;
  v_stock integer;
  v_code smallint := (p_customer->>'wilaya_code')::smallint;
  item record;
begin
  if p_delivery_method not in ('home', 'desk') then
    raise exception 'Invalid delivery method';
  end if;

  select case when p_delivery_method = 'desk' then desk_fee else home_fee end
    into v_fee
    from public.wilayas
    where code = v_code and is_delivery_enabled;

  if v_fee is null then
    raise exception 'Delivery is not available for this wilaya';
  end if;

  insert into public.orders (customer_name, phone, wilaya_code, commune, address, notes,
                             delivery_method, delivery_fee, subtotal, total)
  values (p_customer->>'full_name', p_customer->>'phone', v_code,
          p_customer->>'commune', p_customer->>'address', p_customer->>'notes',
          p_delivery_method, v_fee, 0, v_fee)
  returning id into v_order_id;

  for item in
    select * from jsonb_to_recordset(p_items) as x(product_id uuid, quantity integer)
  loop
    select price, name_en, stock_quantity into v_price, v_name, v_stock
      from public.products
      where id = item.product_id and is_active
      for update;

    if not found or v_stock < item.quantity then
      raise exception 'Product unavailable or insufficient stock: %', item.product_id;
    end if;

    update public.products
      set stock_quantity = stock_quantity - item.quantity
      where id = item.product_id;

    insert into public.order_items (order_id, product_id, product_name, unit_price, quantity)
      values (v_order_id, item.product_id, v_name, v_price, item.quantity);

    v_subtotal := v_subtotal + v_price * item.quantity;
  end loop;

  update public.orders
    set subtotal = v_subtotal, total = v_subtotal + v_fee
    where id = v_order_id;

  insert into public.order_status_history (order_id, status) values (v_order_id, 'pending');

  return v_order_id;
end;
$$;

grant execute on function public.place_order(jsonb, jsonb, text) to anon, authenticated;
