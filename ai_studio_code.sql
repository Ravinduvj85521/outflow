-- 1. Create Transactions Table
create table transactions (
  id uuid primary key,
  user_id uuid references auth.users default auth.uid(),
  amount numeric not null,
  recipient text not null,
  description text,
  date text not null, -- Storing ISO string
  type text not null,
  "createdAt" bigint
);

-- 2. Create Categories Table
create table categories (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users default auth.uid(),
  name text not null
);

-- 3. Enable Security (RLS)
alter table transactions enable row level security;
alter table categories enable row level security;

-- 4. Create Policies (Access Control)
create policy "User View Tx" on transactions for select using (auth.uid() = user_id);
create policy "User Add Tx" on transactions for insert with check (auth.uid() = user_id);
create policy "User Edit Tx" on transactions for update using (auth.uid() = user_id);
create policy "User Delete Tx" on transactions for delete using (auth.uid() = user_id);

create policy "User View Cat" on categories for select using (auth.uid() = user_id);
create policy "User Add Cat" on categories for insert with check (auth.uid() = user_id);
create policy "User Delete Cat" on categories for delete using (auth.uid() = user_id);