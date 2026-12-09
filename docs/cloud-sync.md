# Cloud progress sync

The web app keeps working for guests with browser-local progress. When a learner
signs in, keys beginning with `librelingo-progress-` (completed skills),
`librelingo-session-` (position in an unfinished practice session) and
`librelingo-essay-draft-` are copied into Supabase and restored on another
device.

-   On sign-in, course progress from the browser and the cloud is merged (the
    higher completion count per skill wins). For sessions and essay drafts the
    cloud copy wins.
-   A finished session is deleted from the cloud as well as the browser.
-   The browser remembers which account its progress belongs to
    (`librelingo-sync-owner`). If a different account signs in on the same
    browser, the old progress is cleared instead of being uploaded to the new
    account. Signing out with the button also clears local progress.

## Application variables

Set these values for Development, Preview, and Production:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

## Database migration

In the Supabase SQL Editor, run
[`supabase/migrations/20261209_learning_state.sql`](../supabase/migrations/20261209_learning_state.sql),
then
[`supabase/migrations/20261209_learning_state_delete_policy.sql`](../supabase/migrations/20261209_learning_state_delete_policy.sql)
and
[`supabase/migrations/20261209_learning_state_grants.sql`](../supabase/migrations/20261209_learning_state_grants.sql).
They create the `learning_state` table and row-level security policies, so a
learner can only access rows owned by their own account. The second file adds
the delete policy needed to remove finished sessions; run it even if you ran
the first file earlier. The third grants signed-in users access to the table;
without it sync fails with `permission denied for table learning_state`.

## Auth provider

In Supabase Authentication → Providers, enable Email. This app intentionally
uses Email + password only; Google and Phone providers are not required.
