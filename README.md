# NovelAI Archive

A private, invite-only archive for AI image generations. Images are imported
singly or by folder, organized into a Year → Month → Day tree, and opened in a
lightbox that surfaces the prompt, per-character prompts, and generation
parameters parsed out of the PNG's embedded metadata.

Backed by Supabase: images live in a private Storage bucket, metadata in
Postgres, access behind Auth with Row Level Security.

## Setup

### 1. Environment

Copy `.env.local.example` to `.env.local` and fill in from Supabase →
Project Settings → API:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

The publishable (anon) key is safe in the browser — RLS is what protects data.
Never put a service-role key in a `NEXT_PUBLIC_*` variable.

### 2. Database

Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL editor. It
creates the `generations` and `profiles` tables, indexes, the full-text search
column, the `generations` Storage bucket, and all RLS policies.

### 3. Auth (Google + invite code)

Sign-in is Google OAuth, gated by an invite code.

In the Supabase dashboard:

- **Auth → Providers → Google**: enable it, and paste the client ID and secret
  from a Google Cloud OAuth 2.0 credential.
- In Google Cloud Console, set the authorized redirect URI to
  `https://<your-project>.supabase.co/auth/v1/callback`.
- **Auth → URL Configuration**: add `http://localhost:3000/auth/callback` (and
  your production equivalent) to the redirect allowlist.

Then edit the bootstrap code at the bottom of `schema.sql` (replace
`CHANGE-ME-0001`) before running it. That single-use code is how the first
member joins; after that, mint invites from the app — sidebar → your name →
**Invite someone**.

#### Why the code matters

Anyone with a Google account can complete a sign-in — that step is Google's, not
ours. What it produces is an *inert* session:

- `profiles.is_member` starts `false`.
- Every RLS policy checks `is_member()`, so a non-member's queries return zero
  rows and Storage refuses every object.
- The app routes them to `/invite` instead of the archive.

Membership is granted only by `redeem_invite()`, a `SECURITY DEFINER` function
that validates the code. Members can't self-promote: `authenticated` holds an
`UPDATE` grant on `profiles.display_name` only, so `is_member` is unwritable
from the client even though the row-level policy permits self-update.

### 4. Run

```bash
npm run dev
```

## Sharing model

Archives are **public-read among members, owner-only-write**:

- Any signed-in member can browse, open, copy, and download every member's
  generations.
- Only the owner can favorite, tag, or delete their own images.

This is enforced in Postgres by RLS (open `select`; `insert`/`update`/`delete`
restricted to `auth.uid() = user_id`), and mirrored in the UI — owner-only
controls are hidden when viewing someone else's images. Use the **Archive**
selector in the sidebar to switch between members.

## Architecture

| Path | Purpose |
|---|---|
| `proxy.ts` | Session refresh + signed-in check. Next 16 renamed `middleware` → `proxy`. |
| `app/invite/` | Invite-code gate for signed-in non-members. |
| `utils/supabase/` | Browser, server, and proxy Supabase clients. |
| `lib/nai/png-meta.ts` | PNG chunk walker that extracts NovelAI metadata. Runs client-side before upload. |
| `lib/nai/hash.ts` | SHA-256 content hash, the dedupe key. |
| `lib/data/generations.ts` | All Supabase reads/writes — the replacement for the prototype's IndexedDB layer. |
| `lib/data/realtime.ts` | Realtime subscription: streams `generations` inserts/updates/deletes into the grid live. |
| `components/` | UI: sidebar/date tree, masonry grid, lightbox, modals. |
| `supabase/schema.sql` | Schema, indexes, RLS, Storage bucket + policies. |

### Notes

- **Dedupe** is enforced by a `(user_id, content_hash)` unique index, with a
  client-side pre-check so re-importing a folder doesn't re-upload everything.
  A losing race is caught as a `23505` and the orphaned object is removed.
- **Images** are served via short-lived signed URLs and rendered with plain
  `<img>` rather than `next/image`, so the optimizer doesn't cache URLs that
  expire.
- **Realtime** keeps the shared archive live: `schema.sql` adds `generations`
  to the `supabase_realtime` publication, and `ArchiveApp` subscribes on mount,
  so a member importing, favoriting, tagging, or deleting shows up in everyone
  else's grid without a refresh. The stream is RLS-gated the same as the initial
  read — subscribers only receive rows their `select` policy allows. Realtime
  auth is primed with `setAuth()` before subscribing so the cookie-based SSR
  session doesn't race the first (RLS-gated) subscribe.
- **The membership check lives in the page, not the proxy.** The Next docs are
  explicit that proxy is for optimistic checks, not data fetching or full
  authorization — so `proxy.ts` only verifies a session exists, and
  `app/page.tsx` does the membership lookup. RLS is the actual boundary either
  way; both are defence in depth over it.
