create extension if not exists pgcrypto;

create table if not exists admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

create table if not exists products (
  id text primary key,
  name text not null check (char_length(name) between 2 and 120),
  kind text not null default '',
  category text not null check (category in ('bags', 'clothing')),
  type text not null check (type in ('bag', 'garment')),
  price integer not null check (price >= 0),
  compare_price integer not null default 0 check (compare_price >= 0),
  badge text not null default '',
  blurb text not null default '',
  description text not null default '',
  details jsonb not null default '[]'::jsonb,
  material text not null default '',
  dimensions text not null default '',
  rating numeric(2,1) not null default 0,
  reviews integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists product_colors (
  id bigserial primary key,
  product_id text not null references products(id) on delete cascade,
  code text not null,
  name text not null,
  hex text not null default '#000000',
  family text not null default '',
  sort integer not null default 0,
  unique (product_id, code)
);

create table if not exists product_media (
  id bigserial primary key,
  product_id text not null references products(id) on delete cascade,
  color_code text not null,
  kind text not null check (kind in ('img', 'vid')),
  src text not null,
  sort integer not null default 0
);

create table if not exists product_variants (
  id bigserial primary key,
  product_id text not null references products(id) on delete cascade,
  color_code text not null,
  size_label text not null,
  stock integer not null default 0 check (stock >= 0),
  unique (product_id, color_code, size_label)
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  name text not null,
  phone text not null,
  gov text not null,
  address text not null,
  note text not null default '',
  subtotal integer not null,
  shipping integer not null,
  total integer not null,
  status text not null default 'new' check (status in ('new', 'confirmed', 'shipped', 'done', 'canceled')),
  created_at timestamptz not null default now()
);

create table if not exists order_items (
  id bigserial primary key,
  order_id uuid not null references orders(id) on delete cascade,
  product_id text not null,
  color_code text not null,
  size_label text not null,
  qty integer not null check (qty > 0),
  unit_price integer not null check (unit_price >= 0)
);

create table if not exists visits (
  id bigserial primary key,
  path text not null,
  referrer text not null default '',
  day date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists visits_day_idx on visits (day);
create index if not exists orders_created_idx on orders (created_at desc);
create index if not exists order_items_order_idx on order_items (order_id);
create index if not exists product_variants_lookup_idx on product_variants (product_id, color_code, size_label);

create sequence if not exists order_number_seq start 418200;

create or replace function place_order(payload jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_name text := btrim(coalesce(payload->>'name', ''));
  v_phone text := regexp_replace(coalesce(payload->>'phone', ''), '\s', '', 'g');
  v_gov text := btrim(coalesce(payload->>'gov', ''));
  v_address text := btrim(coalesce(payload->>'address', ''));
  v_note text := left(btrim(coalesce(payload->>'note', '')), 500);
  v_items jsonb := coalesce(payload->'items', '[]'::jsonb);
  v_item jsonb;
  v_subtotal integer := 0;
  v_shipping integer := 0;
  v_order orders;
  v_price integer;
  v_stock integer;
  v_qty integer;
  v_count integer := 0;
  v_number text;
begin
  if char_length(v_name) < 3 or char_length(v_name) > 80 then
    raise exception 'invalid_name';
  end if;
  if v_phone !~ '^01[0125][0-9]{8}$' then
    raise exception 'invalid_phone';
  end if;
  if char_length(v_gov) < 2 then
    raise exception 'invalid_gov';
  end if;
  if char_length(v_address) < 10 or char_length(v_address) > 400 then
    raise exception 'invalid_address';
  end if;
  if jsonb_typeof(v_items) <> 'array' or jsonb_array_length(v_items) = 0 or jsonb_array_length(v_items) > 20 then
    raise exception 'invalid_items';
  end if;

  create temp table if not exists cart_lines (
    product_id text, color_code text, size_label text, qty integer, unit_price integer
  ) on commit drop;
  delete from cart_lines;

  for v_item in select * from jsonb_array_elements(v_items) loop
    v_qty := coalesce((v_item->>'qty')::integer, 0);
    if v_qty < 1 or v_qty > 10 then
      raise exception 'invalid_qty';
    end if;
    select p.price into v_price
      from products p
      join product_variants v on v.product_id = p.id
     where p.id = v_item->>'id'
       and p.active
       and v.color_code = v_item->>'color'
       and v.size_label = v_item->>'size'
     for update of v;
    if v_price is null then
      raise exception 'unknown_item';
    end if;
    select stock into v_stock
      from product_variants
     where product_id = v_item->>'id'
       and color_code = v_item->>'color'
       and size_label = v_item->>'size'
     for update;
    if v_stock < v_qty then
      raise exception 'out_of_stock';
    end if;
    insert into cart_lines values (v_item->>'id', v_item->>'color', v_item->>'size', v_qty, v_price);
    v_subtotal := v_subtotal + v_price * v_qty;
    v_count := v_count + 1;
  end loop;

  v_shipping := case when v_subtotal >= 2000 then 0 else 60 end;
  v_number := 'KH-' || lpad(nextval('order_number_seq')::text, 6, '0');

  insert into orders (number, name, phone, gov, address, note, subtotal, shipping, total)
  values (v_number, v_name, v_phone, v_gov, v_address, v_note, v_subtotal, v_shipping, v_subtotal + v_shipping)
  returning * into v_order;

  insert into order_items (order_id, product_id, color_code, size_label, qty, unit_price)
  select v_order.id, product_id, color_code, size_label, qty, unit_price from cart_lines;

  update product_variants v
     set stock = v.stock - c.qty
    from cart_lines c
   where v.product_id = c.product_id
     and v.color_code = c.color_code
     and v.size_label = c.size_label;

  return jsonb_build_object('number', v_order.number, 'total', v_order.total, 'items', v_count);
end;
$$;

alter table admins enable row level security;
alter table products enable row level security;
alter table product_colors enable row level security;
alter table product_media enable row level security;
alter table product_variants enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table visits enable row level security;

drop policy if exists admins_self on admins;
create policy admins_self on admins for select using (user_id = auth.uid());

drop policy if exists products_read on products;
create policy products_read on products for select using (active or is_admin());
drop policy if exists products_write on products;
create policy products_write on products for all using (is_admin()) with check (is_admin());

drop policy if exists colors_read on product_colors;
create policy colors_read on product_colors for select using (true);
drop policy if exists colors_write on product_colors;
create policy colors_write on product_colors for all using (is_admin()) with check (is_admin());

drop policy if exists media_read on product_media;
create policy media_read on product_media for select using (true);
drop policy if exists media_write on product_media;
create policy media_write on product_media for all using (is_admin()) with check (is_admin());

drop policy if exists variants_read on product_variants;
create policy variants_read on product_variants for select using (true);
drop policy if exists variants_write on product_variants;
create policy variants_write on product_variants for all using (is_admin()) with check (is_admin());

drop policy if exists orders_admin_read on orders;
create policy orders_admin_read on orders for select using (is_admin());
drop policy if exists orders_admin_update on orders;
create policy orders_admin_update on orders for update using (is_admin()) with check (is_admin());

drop policy if exists items_admin_read on order_items;
create policy items_admin_read on order_items for select using (is_admin());

drop policy if exists visits_admin_read on visits;
create policy visits_admin_read on visits for select using (is_admin());

revoke all on function place_order(jsonb) from public;
grant execute on function place_order(jsonb) to service_role;
revoke all on table orders from anon, authenticated;
revoke all on table order_items from anon, authenticated;
revoke all on table visits from anon, authenticated;
grant select on products, product_colors, product_media, product_variants to anon, authenticated;
