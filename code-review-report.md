# Code review — bugs by contributor

Branch `form-fixes`, reviewed 2026-12-11. Each file is credited to whoever wrote most of its lines in `git blame` / `git log`. Shared files are noted.

Severity: **High** = security or data loss, **Medium** = wrong behaviour users will hit, **Low** = edge case or cleanup.

---

## aidouahm — auth, organizations, members, invitations, settings

| # | Severity | Where | Problem |
|---|----------|-------|---------|
| 1 | **High** | `src/app/api/auth/google/callback/route.ts:35-44` | A Google login links to any existing user with the same email, even an **unverified** password account. Someone can register `victim@gmail.com` with their own password. When the real owner later signs in with Google, the account is linked, and the attacker's password still works. Fix: when linking, set `emailVerifiedAt` and clear `passwordHash` (or refuse) if the account was never verified. |
| 2 | Medium | `src/server/actions/invitation.actions.ts:135` | The column is called `tokenHash`, but the **raw** token is stored. A database or backup leak exposes working invite links. The README says the tokens are hashed. |
| 3 | Medium | `invitation.actions.ts:98-137` | `role` comes from the client and is never checked at runtime (unlike `handleChangeMemberRole`, which does check it). A bad value causes a Prisma error and the user sees "Internal server error". |
| 4 | Medium | `src/lib/auth.ts` + `auth.actions.ts:121` | The JWT is stateless and carries `username`. After **Update name**, invites and notifications still use the old name until the user logs out. After **Delete account**, a token on another device stays valid for 24h and points to a user that no longer exists (actions then fail with FK errors). |
| 5 | Medium | `organization.actions.ts:351` | In `handleChangeMemberRole`, `Notify` is not inside try/catch (every other action wraps it). If creating the notification fails, the role **is** changed but the admin sees "Internal server error". |
| 6 | Low | `invitation.actions.ts:185-197` | Double-clicking **Accept** runs `orgMember.create` twice. The second call hits the unique constraint and shows "Internal server error", even though joining worked. |
| 7 | Low | `invitation.actions.ts:56-96` | `canInvite` lets you invite a user who never verified their email. |
| 8 | Low | `src/proxy.ts:33` | A logged-in user who opens a verification link (`/login?verify=…`) is redirected to `/organizations`, so the token is never used. |

## aherrami — dashboard analytics, notifications, layout, SSE, landing, schema

| # | Severity | Where | Problem |
|---|----------|-------|---------|
| 1 | Medium | `src/schemas/analytics.schema.ts:126-128` | If any search param is invalid (for example a custom range over 365 days), **everything** resets to the defaults, including the selected form. The user picks a range and the dashboard silently shows "Last 30 days, all forms" with no error. |
| 2 | Medium | `dashboard/page.tsx:72` | The header always says "Last N days", even for a custom range in the past (for example Jan 1–10 shows "Last 10 days"). |
| 3 | Medium | `analytics.actions.ts:161-196` | `getLatestSubmissions` receives the filters but ignores the date range. "Latest submissions" can show rows outside the selected period, while the other widgets respect it. |
| 4 | Low | `DateRangePicker.tsx:90` | You can't pick a single day: `from === to` is ignored, so the popover just stays open. |
| 5 | Low | `(dashboard)/layout.tsx:43-47` | Every page loads **all** of the user's notifications only to count the unread ones (use `count`). The notifications page also has no pagination, so both grow forever. |
| 6 | Low | `notifications/page.tsx:95-98` | Linked notification titles lose the read/unread styling, which is only applied to the non-link `<p>`. |
| 7 | Low | `api/organizations/[id]/events/route.ts` | Membership is checked only when the stream connects. A member removed from the org keeps receiving events until they reload. Deleting a submission never publishes an event, so the dashboard doesn't update for deletions. |
| 8 | Low | `AppTopbar.tsx:37-58, 71` | The `segments[0] === "forms"` branch is dead code (there is no `/forms` route), and the Settings crumb links to `/settings/profile`, which doesn't exist. |

## aouanni — DevOps, monitoring, backups, GDPR (export and delete account)

| # | Severity | Where | Problem |
|---|----------|-------|---------|
| 1 | **High** | `Devops/nextjs/entrypoint.sh:2` | `prisma db push --accept-data-loss` runs on **every container start**. Any schema change that drops or renames a column (like the recent `helpText` and `ORGANIZATION_INVITED` removals) silently deletes that data in production. Use `prisma migrate deploy`, or at least drop `--accept-data-loss` so it fails loudly. |
| 2 | Medium | `account.actions.ts:122` (shared with aidouahm) | The delete-account confirmation compares emails case-sensitively. Typing `Name@Mail.com` for `name@mail.com` fails with "does not match". |
| 3 | Medium | `Devops/docker-compose.yml` | `restart: on-failure` doesn't bring the stack back after a host or Docker restart (`unless-stopped` does). |
| 4 | Low | `Devops/nginx/Dockerfile` | The self-signed cert is created at **build** time with `-days 365`. An image older than a year serves an expired cert. |
| 5 | Low | `monitoring/prometheus/rules/alerts.yml` | Prometheus evaluates these rules, but no Alertmanager is configured, so they never notify anyone. Grafana alerting does the real work, so this is duplicate dead config. |
| 6 | Low | `nginx/conf/default.conf` | No HSTS or basic security headers (`X-Content-Type-Options`, `Referrer-Policy`) on the HTTPS server. |
| 7 | Low | `Devops/nextjs/Dockerfile` | The app container runs as root and ships dev dependencies (`npm ci` without pruning). |

## jel-yous — form builder, public form, submissions, rate limiter

Rechecked 2026-12-11 on `form-fixes` (commit `fb3a8c5` plus uncommitted changes).

**Fixed:** export column collision, "(Deleted)" columns with no answers, rate limiter memory growth, CSV injection (`preventCsvInjection: true`), forms list date (the card now shows `createdAt`, matching the sort; uncommitted).

| # | Severity | Where | Problem |
|---|----------|-------|---------|
| 1 | Medium | `form.actions.ts:555, 656` | **Not fixed yet.** The `"Untitled"` fallback was added to the notification `title` in `notifyOrganization` (line 80), but that title is always a fixed text like "New submission received", so it never applies. The empty form title is in the **message**: `${form.title} received a new submission.` and `A submission was deleted from ${submission.form.title}.` still give " received a new submission." for untitled forms. Use `form.title \|\| "Untitled form"` in those two messages, as the other notifications already do. |
| 2 | Medium | `form.actions.ts:449-452` | **Partly fixed.** The rate limit now runs after the schema check, but still before the required, email, number and choice checks. 5 attempts rejected for a missing field or a bad email still block the user for a minute. Move `isRateLimited` to just before `prisma.submission.create`. |
| 3 | Medium | `form.actions.ts:517` | `Number("Infinity")` and `Number("0x10")` still pass the number check. Use `!Number.isFinite(Number(...))`. |
| 4 | Medium | `forms/page.tsx:22-25` | `?page=-1` still gives a negative `skip`, and `?status=foo` is passed straight to Prisma, which throws. Both make the list look empty. Use `Math.max(1, …)` for the page, and check the status against the enum. |
| 5 | Low | `useSubmission.tsx:99-103` | Side effect of the CSV fix: the library **removes** leading `= + - @` from text values, so a phone number answered as `+212 6…` is exported as `212 6…`. Pure numbers like `-5` are kept. Acceptable, but good to know. |
| 6 | Low | `form.actions.ts:566-596` | `getFormResponses` still loads every submission with all answers in one query, with no pagination. |
| 7 | Low | `form.actions.ts:366-383` | Two admins editing the same form: the second save soft-deletes questions the first one just added (last write wins). |
| 8 | Low | `SubmitForm.tsx:84` | If `saveSubmission` throws (network or server error), `isSubmitting` stays `true` and the button stays disabled. |
| 9 | Low | `form.actions.ts:493` | `Date.parse` accepts loose input like `"1"`, and checkbox answers can contain the same option twice. |
| 10 | Low | `rateLimiter.ts:10-11` | Outside Docker everyone shares the `"unknown"` IP (only affects dev; Nginx sets the header in production). |
| 11 | Low | `FormCard.tsx:97`, `SubmissionsTab.tsx:90, 249` | `timeAgo` uses `Date.now()` during render, which can cause hydration mismatches. |
