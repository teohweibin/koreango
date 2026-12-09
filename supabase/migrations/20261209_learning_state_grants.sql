-- Newer Supabase projects do not expose new tables to the Data API by
-- default. Without this, signed-in learners get
-- "permission denied for table learning_state". Row-level security still
-- limits each learner to their own rows. Safe to run more than once.
grant select, insert, update, delete
on table public.learning_state
to authenticated;
