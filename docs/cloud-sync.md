# Cloud progress sync

The web app keeps working for guests with browser-local progress. When a learner
signs in, only keys beginning with `librelingo-progress-` and
`librelingo-essay-draft-` are copied into Supabase and restored on another
device.

## Application variables

Set these values for Development, Preview, and Production:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

## Database migration

In the Supabase SQL Editor, run
[`supabase/migrations/20261209_learning_state.sql`](../supabase/migrations/20261209_learning_state.sql).
It creates the `learning_state` table and row-level security policies, so a
learner can only access rows owned by their own account.

## Auth provider

In Supabase Authentication → Providers, enable Email. This app intentionally
uses Email + password only; Google and Phone providers are not required.
