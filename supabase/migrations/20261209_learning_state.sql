create table if not exists public.learning_state (
    user_id uuid not null references auth.users(id) on delete cascade,
    storage_key text not null,
    value text not null,
    updated_at timestamptz not null default timezone('utc', now()),
    primary key (user_id, storage_key)
);

alter table public.learning_state enable row level security;

create policy "Learners can read their own learning state"
on public.learning_state for select
using (auth.uid() = user_id);

create policy "Learners can add their own learning state"
on public.learning_state for insert
with check (auth.uid() = user_id);

create policy "Learners can update their own learning state"
on public.learning_state for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
