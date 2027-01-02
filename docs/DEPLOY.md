# Deploy checklist — Raqam-AI

Phase 15 requirement #7. Everything below needs **your** Vercel / Convex / Clerk
accounts, so it is not automated. Run it once, then keep the notes for redeploys.

Local gate before you start (all must be green):

```
npm run typecheck && npm run lint && npm test && npm run build && npx convex codegen
```

---

## Which backend is which

The hosted site and the testing setup use two separate Convex deployments in the
same project (`usama-ayaz` / `raqam-ai`):

| Backend | Convex deployment | Used for |
| --- | --- | --- |
| **Live** | `perceptive-anaconda-96` (a *dev*-type deployment) | The hosted site. Holds real user data. |
| **Testing** | `beloved-gnu-512` (`dev/testing`) | Trying out changes. Safe to break. |

The live site does **not** use the project's Convex production deployment, which
is empty. `npx convex deploy` and `--prod` go to that empty deployment, so they
have no effect on the live site. Don't use them here.

**Working on a change:** point your checkout at testing once, then work as usual.

```
npx convex deployment select usama-ayaz:raqam-ai:dev/testing
npx convex dev
```

`select` writes the testing values to `.env.local`. Check that
`CONVEX_DEPLOYMENT` there says `beloved-gnu-512` before you run `npx convex dev`:
it pushes your code to whatever is selected, and older checkouts may still point
at live.

Testing has no email, SMS, speech or AI keys, so it never sends real alerts. Add
your own AI key in Settings to try the assistant.

**Updating live:** see [Redeploys](#6-redeploys).

If you run your own copy of Raqam AI, use your own deployment names instead.

---

## 1. Convex — live backend settings

The live backend already has these. Set the server-side env vars in the Convex
Dashboard (the live deployment → Settings → Environment Variables) or on the CLI.
`--deployment` names the backend, so the command works whatever is selected:

```
npx convex env set AI_KEY_ENCRYPTION_SECRET "$(openssl rand -base64 32)" --deployment perceptive-anaconda-96   # new backend only
npx convex env set ASSEMBLYAI_API_KEY           <key> --deployment perceptive-anaconda-96
npx convex env set CLERK_ISSUER                 <clerk-issuer-url> --deployment perceptive-anaconda-96
```

- `AI_KEY_ENCRYPTION_SECRET` — encrypts the AI keys users add in Settings. **Without
  it nobody can save a key.** Set it once: changing it makes every stored key
  unreadable.
- `ALLOW_SHARED_AI_KEY=true` with `GOOGLE_GENERATIVE_AI_API_KEY` — optional. Lets
  users without a key run on yours, for example for a demo. Off by default.
- `ASSEMBLYAI_API_KEY` — primary voice transcription. Optional (falls back to
  the user's own key, then Web Speech).
- `CLERK_ISSUER` — the Clerk instance's Frontend API / issuer URL. It must be the
  same instance as the Clerk keys on Vercel (`convex/auth.config.ts` falls back to
  a hardcoded value if unset). The Clerk instance also needs a JWT template named
  `convex` with `aud: "convex"`.

The live deployment URL becomes `NEXT_PUBLIC_CONVEX_URL` on Vercel.

### 1a. Alert notifications — Gmail SMTP + AWS End User Messaging

Post-hackathon addition (`convex/notifications.ts` + `convex/crons.ts`, hourly
sweep). Both are optional independently — a channel with no credentials set
just fails silently per-send and retries next sweep; the other channel still
goes out. See `.env.example` for the full comments.

```
npx convex env set GMAIL_USER            <gmail-address> --deployment perceptive-anaconda-96
npx convex env set GMAIL_APP_PASSWORD    <16-char-app-password> --deployment perceptive-anaconda-96
npx convex env set AWS_REGION            us-east-1 --deployment perceptive-anaconda-96
npx convex env set AWS_ACCESS_KEY_ID     <iam-access-key-id> --deployment perceptive-anaconda-96
npx convex env set AWS_SECRET_ACCESS_KEY <iam-secret-key> --deployment perceptive-anaconda-96
npx convex env set AWS_SMS_SENDER_ID     RaqamAI --deployment perceptive-anaconda-96
```

**Gmail** — turn on 2-Step Verification on the sending Google account, then
generate an App Password at https://myaccount.google.com/apppasswords
(app "Mail", device "Other" — name it e.g. "Raqam AI Convex"). Use that
16-character password, not the account password. Gmail SMTP caps around
~500 sends/day on a personal account; fine for this scale.

**AWS End User Messaging (SMS)** —

1. Create/use an AWS account, then in IAM create a user (or role) for Convex
   with a scoped policy granting only `sms-voice:SendTextMessage`:

   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       { "Effect": "Allow", "Action": "sms-voice:SendTextMessage", "Resource": "*" }
     ]
   }
   ```

   Generate an access key for that user (`AWS_ACCESS_KEY_ID` /
   `AWS_SECRET_ACCESS_KEY` above). Tighten `Resource` later to the specific
   Sender ID ARN (`arn:aws:sms-voice:<region>:<account-id>:sender-id/RaqamAI/PK`)
   once it exists.
2. In the **End User Messaging → SMS and voice** console, register an
   alphanumeric **Sender ID** (e.g. `RaqamAI`) for **Pakistan**. This is
   self-service and doesn't require the destination-country pre-approval that
   e.g. India/Turkey/Vietnam need — matches `AWS_SMS_SENDER_ID` above.
3. Pick a region where End User Messaging SMS is available (`us-east-1` is
   the safe default) — this is `AWS_REGION`, and is independent of where
   your users live; it only has to match the region the Sender ID was
   registered in.
4. `users.phone` must be E.164 (`+92...`) for `sendAlertSms` to work —
   confirm however phone numbers are captured (Clerk) normalizes to that
   format.

## 2. Clerk — production instance (not set up yet)

The live site currently runs on a Clerk development instance. Moving to a
production instance creates new user IDs, so existing accounts would need to be
migrated. If you do move:

- Create a **Production** instance in the Clerk dashboard (separate keys from dev).
- Add the Vercel domain(s) to the allowed origins / redirect URLs.
- Copy the JWT issuer URL into the Convex env var above.
- Grab the production `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`.

## 3. Vercel — project + env vars

```
npm i -g vercel        # if not installed
vercel link
vercel --prod
```

Environment variables (Vercel Dashboard → Project → Settings → Environment
Variables, **Production** scope) — mirror `.env.example`:

| Var | Value |
| --- | --- |
| `NEXT_PUBLIC_CONVEX_URL` | the live Convex URL from step 1 |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/login` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/signup` |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | `/dashboard` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | `/dashboard` |
| `GOOGLE_CLOUD_VISION_API_KEY` | optional (Phase 11 OCR alt path) |

The AI / AssemblyAI keys live on **Convex**, not Vercel — Convex actions read
their own deployment env.

## 4. Seed the demo account

- Pick the Clerk account you'll present from. Sign into the deployed site once so
  the `users` row is created.
- Seed its data (Windows → run in **Git Bash**, not PowerShell — see
  `memory` note on JSON args):

```
npx convex run seed:demo '{"email":"<demo account email>"}' --deployment perceptive-anaconda-96
```

- Undo any time with `npx convex run seed:clearDemo '{"email":"..."}' --deployment perceptive-anaconda-96`.

## 5. Post-deploy smoke test = the 5-minute judge script

Run these on the **deployed** URL, signed in as the demo account:

1. Landing page (`/` while logged out) — hero, ur⇄en toggle, scripted chat,
   all sections; CTAs go to `/signup`.
2. Dashboard cold-load feels **< 1.5 s**; stat cards, category chart, proactive
   alert cards (budget ~88%, unusual utilities, bill due tomorrow, monthly
   summary), goals.
3. Transactions — filter, search, add one; dashboard total updates.
4. Budgets — the food row near its limit; recurring bills section.
5. Assistant — ask "is mahine kitna kharch hua?" → grounded Urdu answer;
   "500 ka petrol add karo" → ConfirmationCard → confirm → appears in
   Transactions.
6. New account — sign up fresh → `/onboarding` 4 steps → dashboard empty state.

## 6. Redeploys

- Code push to the linked branch → Vercel auto-builds.
- Convex schema/function changes → test them on the testing backend, merge, then
  push from an up-to-date `main` (in **Git Bash** on Windows):

  ```
  git switch main && git pull
  CONVEX_DEPLOYMENT=dev:perceptive-anaconda-96 npx convex dev --once --codegen disable
  npx convex deployment select usama-ayaz:raqam-ai:dev/testing
  ```

  Don't skip the last line. The push rewrites `.env.local` to point at live, and
  `select` switches it back to testing.

  Do this before or with the Vercel deploy so the client and backend agree.
