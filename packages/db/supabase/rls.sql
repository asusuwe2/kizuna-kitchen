-- Kizuna Kitchen — Supabase RLS (jalankan via SQL Editor / supabase db push)
-- Prinsip: pelanggan hanya melihat miliknya; staf hanya outletnya; service_role untuk job server.

create or replace function public.current_employee_outlet()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select e.outlet_id
  from employees e
  where e.user_id = auth.uid() and e.is_active
  limit 1;
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from employees e where e.user_id = auth.uid() and e.is_active);
$$;

-- ---------- Pelanggan ----------
alter table users enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table reservations enable row level security;
alter table kizuna_members enable row level security;
alter table point_transactions enable row level security;
alter table reviews enable row level security;
alter table notifications enable row level security;

create policy "users read self" on users
  for select using (auth.uid() = id);
create policy "users update self" on users
  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "customers read own orders" on orders
  for select using (auth.uid() = user_id or public.is_staff() and outlet_id = public.current_employee_outlet());

create policy "order items follow order" on order_items
  for select using (
    exists (
      select 1 from orders o
      where o.id = order_items.order_id
        and (o.user_id = auth.uid() or public.is_staff() and o.outlet_id = public.current_employee_outlet())
    )
  );

create policy "customers read own reservations" on reservations
  for select using (auth.uid() = user_id or public.is_staff() and outlet_id = public.current_employee_outlet());
create policy "customers create reservation" on reservations
  for insert with check (auth.uid() = user_id);

create policy "members read self" on kizuna_members
  for select using (auth.uid() = user_id or public.is_staff());
create policy "point history read self" on point_transactions
  for select using (
    exists (select 1 from kizuna_members m where m.id = point_transactions.member_id and m.user_id = auth.uid())
  );

create policy "reviews public read" on reviews
  for select using (true);
create policy "reviews insert self" on reviews
  for insert with check (auth.uid() = user_id);

create policy "notifications read self" on notifications
  for select using (auth.uid() = user_id);
create policy "notifications update self" on notifications
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------- Operasional per outlet ----------
alter table employees enable row level security;
alter table schedules enable row level security;
alter table attendance enable row level security;
alter table payrolls enable row level security;
alter table outlet_stocks enable row level security;
alter table stock_movements enable row level security;
alter table purchase_orders enable row level security;
alter table po_items enable row level security;
alter table restaurant_tables enable row level security;
alter table payments enable row level security;
alter table audit_logs enable row level security;

create policy "staff read outlet employees" on employees
  for select using (user_id = auth.uid() or public.is_staff() and outlet_id = public.current_employee_outlet());
create policy "staff read own schedule" on schedules
  for select using (employee_id in (select id from employees where user_id = auth.uid())
    or public.is_staff() and outlet_id = public.current_employee_outlet());
create policy "staff read own attendance" on attendance
  for select using (employee_id in (select id from employees where user_id = auth.uid())
    or public.is_staff() and outlet_id = public.current_employee_outlet());
create policy "staff read own payroll" on payrolls
  for select using (employee_id in (select id from employees where user_id = auth.uid()));
create policy "staff read outlet stock" on outlet_stocks
  for select using (public.is_staff() and outlet_id = public.current_employee_outlet());
create policy "staff read outlet movements" on stock_movements
  for select using (public.is_staff() and outlet_id = public.current_employee_outlet());
create policy "staff manage outlet po" on purchase_orders
  for all using (public.is_staff() and outlet_id = public.current_employee_outlet())
  with check (public.is_staff() and outlet_id = public.current_employee_outlet());
create policy "po items follow po" on po_items
  for all using (
    exists (select 1 from purchase_orders po where po.id = po_items.purchase_order_id
      and public.is_staff() and po.outlet_id = public.current_employee_outlet())
  );
create policy "staff read outlet tables" on restaurant_tables
  for select using (public.is_staff() and outlet_id = public.current_employee_outlet());
create policy "staff read outlet payments" on payments
  for select using (
    exists (select 1 from orders o where o.id = payments.order_id
      and public.is_staff() and o.outlet_id = public.current_employee_outlet())
  );
create policy "audit admin read" on audit_logs
  for select using (public.is_staff());

-- ---------- Katalog publik ----------
alter table outlets enable row level security;
alter table categories enable row level security;
alter table menus enable row level security;
alter table chef_profiles enable row level security;
alter table promotions enable row level security;

create policy "public read outlets" on outlets for select using (true);
create policy "public read categories" on categories for select using (true);
create policy "public read menus" on menus for select using (is_available);
create policy "public read chefs" on chef_profiles for select using (true);
create policy "public read active promos" on promotions for select using (is_active and now() between starts_at and ends_at);

-- Penulisan katalog, inventory master, payroll, dan audit dilakukan lewat service_role
-- dari NestJS (bypass RLS) setelah otorisasi peran pada guard; jangan buka policy insert
-- untuk anon pada tabel master.
