-- Lets the app delete a learner's finished practice sessions from the cloud,
-- so they are not restored on reload or on another device.
-- Safe to run more than once.
drop policy if exists "Learners can delete their own learning state"
on public.learning_state;

create policy "Learners can delete their own learning state"
on public.learning_state for delete
using (auth.uid() = user_id);
