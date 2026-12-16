# DeluluMumu

Next.js 14 + TypeScript + Tailwind + Supabase + Gemini BYOK novel translation workspace.

## Quick start
1. Create a Supabase project and run `supabase-schema.sql` in SQL Editor.
2. Add `.env.local` using `.env.example`. Never expose `SUPABASE_SERVICE_ROLE_KEY` in a `NEXT_PUBLIC_` variable.
3. `npm install && npm run dev`; deploy to Vercel with the same environment variables.
4. Create the first admin in Supabase Auth using `xixi510191@gmail.com`. The auth trigger bootstraps the admin profile. For existing accounts, run:
   ```sql
   insert into public.profiles(id,email,role,status,novel_quota)
   select id,email,'admin','active',999999 from auth.users
   where lower(email)='xixi510191@gmail.com'
   on conflict(id) do update set role='admin',status='active',novel_quota=999999;
   ```
5. Admin creates customer accounts from `/admin`. Passwords are shown once; distribute through a secure channel.

## Important deployment hardening
- BYOK keys are stored in `profiles.gemini_api_key` and readable only by authenticated users under RLS; this baseline stores them as plaintext at rest in Postgres. For a public production service, implement application-level encryption with a server-only `GEMINI_KEY_ENCRYPTION_SECRET` and key rotation before launch. Never log keys.
- The schema includes broad table grants as requested; RLS remains the row-level gate. Consider tightening grants to least privilege before a public launch.
- Admin endpoints use the service role only after verifying the caller's authenticated profile role.
- This project is a production-oriented foundation, not a substitute for staging tests, rate limiting, abuse controls, backups, monitoring, and legal/privacy review.
- Gemini model availability changes over time. Discovery filters for `generateContent` and prioritizes requested model IDs; fallback tries the remaining available models on 429/503.
- Translation requests chunk paragraph-wise at ~11.5k characters and process sequentially. Very large payloads may exceed hosting request-body limits; for very long chapters, use resumable jobs/queue storage rather than a single request.
- Chapter context-memory summarization, version restore UI, HTML issue highlighting, translation-memory approval UI, library management UI, and full novel moderation UI are extension points. Database tables and core translation/proofread flows are included, but these requested advanced workflows are not all implemented in this initial codebase.
