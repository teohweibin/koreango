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

## Auth providers

In Supabase Authentication, enable Email and Google. For Google, add the
Supabase callback URL shown in that provider's configuration to your Google
Cloud OAuth client, then add the deployed app URL to Supabase Authentication →
URL Configuration → Redirect URLs.
