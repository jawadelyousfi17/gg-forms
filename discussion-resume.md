# ft_transcendence: summary of our discussions

A summary of the main session and all its forks, Nov 13–23, 2026.

**Project:** an org-based forms app (like Tally) for the 42 ft_transcendence subject.
**Stack:** Next.js 16 (App Router, Turbopack, `cacheComponents`), React 19, Prisma 7 on a shared Neon Postgres, shadcn/ui (Radix) and Tailwind v4.
**My part:** form creation and the editor, the public form and submissions, the forms list, form insights and the submissions list, plus the Spam protection and Webhooks modules.

---

## Sessions covered

| Session | Dates | Topic |
|---|---|---|
| Main session | Nov 13–17, then 23 | Schema, forms list, editor, submission, file-upload removal, module count |
| Fork A (editor polish) | Nov 17 | Focus fix, Publish/Preview, validation, unsaved changes, custom hooks, description removal |
| Fork B (daily work) | Nov 17–19 | Review, merges, auth helper, forms list redesign, submissions page, insights, anti-spam |
| Fork C (seed and validation) | Nov 18, 21 | Complex seed, front+back validation with zod, JSON export, DB reset, SSE events |
| Fork D (concepts) | Nov 18 | List of the React/TS concepts I use |
| Fork E (practice) | Nov 18–22 | Practice PDF with assignments and reviews of my solutions |

---

## 1. Main session

### Nov 13: schema, forms list, first pages
- **Schema review.** Kept it relational, with no JSON blob for forms; drew an ER diagram of the 18 models.
- **Folder structure** for form creation: no `forms/new` page. "New form" creates a DRAFT and opens the editor.
- **Icons:** the project uses Lucide (`Ellipsis` is "⋯").
- **Forms list:** shows the **organization's** forms, not only mine. Claude first built a dummy-data UI; I took screenshots, the content was removed, and I wrote it myself.
- **Prisma lessons:**
  - the `findMany`/`findUnique`/`findFirst` methods
  - return types (`Promise<...>`)
  - `_count` is an object, not a number
  - `contains` for search; `undefined` filters are ignored
  - `import type` in client components
- **Seeding** on Neon: 4 demo forms, then 100 forms by 5 users (`npx prisma db seed`).
- **URL filters:** clicking a filter changes the URL (`?status=&q=&page=`) and the server page re-queries. `useRouter` comes from `next/navigation`, not `next/router`.
- **Errors explained:**
  - hydration mismatch caused by a browser extension
  - "Blocking Route" caused by `cacheComponents`, fixed with `loading.tsx` or Suspense
- **Pagination** with "…" (first page, last page, pages around the current one). The bug came from keeping `page` in `useState` instead of reading it from the URL.
- **Skeleton** loading page.
- **Delete:** a server action with a confirm dialog, an `isPending` fix, and an Undo toast. There were two toast libraries mixed up; we use `sonner`.
- **`useOptimistic`** for removing a row optimistically; `revalidatePath` vs local state.
- **Edit page bug:** `await params`. Refactored to one shared `EditableText` component.

### Nov 14: pull/merge, editor logic
- Pulled the teammates' work, resolved conflicts and pushed the branch `forms-creation-and-listing`. Removed the Claude co-author lines from the commits.
- Turbopack error caused by importing the Prisma client in a client file.
- Seeded a demo form covering every question type ("Tech Conference 2027 Registration").
- **State bugs:**
  - `let qq = questions` doesn't copy the array (mutation)
  - `find(q => q.id)` always returns the first question
  - wrong field name `QuestionType` instead of `type`
  - `splice` vs `filter`
- **Save design:** one Save button, one server action, one transaction. Questions deleted in the editor are soft-deleted with `updateMany({ id: { notIn: keptIds } })`.
- Option prefixes: A/B/C for SELECT, circles and squares for RADIO and CHECKBOX. Radio picks one option, checkbox picks many.
- Pushed the branch `form-edition`. Tried a redesign; I didn't like it and kept my version.

### Nov 15: public form and submission
- Reset local `main` to `origin/main` (with a backup first). Removed `slug`, switched to short nanoid ids, and reseeded.
- Public form layout tips. The CHECKBOX question type is many boxes, not the single shadcn checkbox.
- Wired every field into one `answers` state. Required validation runs on submit.
- **`saveSubmission`:** create the submission first, then the answers. Emails are checked with zod.
- **Thank-you page** as its own route, `/f/thank-you?formId=`, with a "Submit another response" button. Fixed the stale loading state when going back.
- Pushed `form-submission` and opened **PR #3**, which was merged.

### Nov 16: form-edit-enhancements
- New branch `form-edit-enhancements`.
- **UI:**
  - removed the top bar border
  - fonts: system font, then Inter, then **DM Sans at 14px**
  - bold titles and stroke-2 icons
- **Top bar actions through a context:** the editor owns the data, the top bar only draws buttons, and the context is a "mailbox" between them. Explained the two `useEffect`s (one re-sends the newest functions, one clears the actions on unmount).
- **Explanations:**
  - the `"Untitled"` value bug
  - aligning the side buttons with the input (`relative` box around only the input)
  - the Dialog `render` prop error (Base UI vs Radix `asChild`)
- Redesigned `QuestionTypeSelector` and the `QuestionPreferences` menu (required, move up/down).
- **Autofocus and scroll problems:**
  - the dialog steals focus back
  - an effect with no dependencies runs after every render
  - `window.scrollTo` does nothing because only `<main>` scrolls
- Answer previews became **placeholder editing**.
- **File upload removed entirely:** the `FILE` type, the `FileAsset` table, and the notification types. The migration was applied on Neon.
- Reviewed the editor and made a plan; committed without pushing.

### Nov 17: module count
- Read the subject (v21.2): **14 points needed** (major = 2, minor = 1, bonus capped at 5).
- **Done:** Framework front+back (2) and ORM (1), so **3 points**.
- **Close:** Advanced search (it needed sorting), SSR.
- **Planned:** Organization system, Advanced permissions, Notifications, Analytics dashboard, Data export/import, OAuth.
- **Dropped:** User interaction/friends, file upload, languages.
- **Extra options discussed:** Real-time (SSE is simpler than WebSockets in Next.js), Public API, 2FA, User activity analytics, LLM.
- **Custom modules chosen:** **Webhooks (major)** and **Spam protection (minor)**, so the plan reached **17 points**.
- The analytics dashboard doesn't strictly need sockets: polling works, and SSE is safer.

---

## 2. Fork A: editor polish (Nov 17)
- **Focus fix:** only the newly added question gets `autoFocus`, tracked by id.
- **Move up/down** crash fixed (`isFirst`/`isLast`).
- **Publish:** the desktop button wasn't the wired one.
- **Preview** opens `/f/[id]` in a new tab and doesn't save a real response.
- `/f/[id]` handles each status: not found or DRAFT shows "not found", CLOSED shows a "form stopped" page.
- `publishedAt` is set; `revalidatePath` uses `/organizations/${orgId}/forms`.
- **Validation:** a client question checker plus a server check. Empty forms can't be published. Clearer messages.
- **Unsaved changes:** `isDirty` is computed on every render against a snapshot (not state plus an effect). A `beforeunload` warning; the snapshot updates after save.
- **Refactor:** removed the duplication between Save and Publish (`toEditable`, one shared save function). Custom hooks `useQuestions` and `useFormActions`. Fixed a bug where `useQuestions` was called twice. A context for QuestionCard wasn't worth it; pass the actions object instead.
- **Form `description` removed** from the database and the code (migration applied).

## 3. Fork B: daily work (Nov 17–19)
- Fixed an **infinite render loop** in `QuestionCard`; the attention badge now shows.
- Next.js security upgrade to 16.4.6 on its own branch (`chore/next-16.4.6`, not pushed).
- **Merged `main`**, which brought the teammate's JWT auth. Explained the `.env` settings auth needs. Added a temporary `src/_temp_utils_/auth.ts` to read the user id.
- **UI:**
  - redesigned the Unsaved/Saved label
  - toasts at top-center
  - default font weight set to medium
  - forms list redesign
  - a "New form" button in the top bar through the same context
  - FormCard: menu on mobile, actions on the right on desktop
- Resolved merge conflicts and pushed. The `form-edit-enhancements` PR was merged.
- **Explained:**
  - `NEXT_PUBLIC_` env variables
  - `useParams` outside Suspense with `cacheComponents`
  - `useTransition` for a filter loader, with `PAGE_SIZE` skeleton rows
  - fixed the asc/desc sort (asc means oldest first)
  - a Tooltip bug (empty trigger)
  - two filter tabs active at once
- **Scroll to the first field with an error** using a ref map.
- **`deleteForm` foreign-key error** (`Answer_questionId_fkey`): delete the answers in a transaction first.
- Checked choice answers on the server (`.every`/`.find`, not `return` inside `forEach`). Duplicate options are removed with a `Set` on the server.
- Branch `forms-list-improvements`, merged as **PR #5**.
- **Submissions page:**
  - `getFormResponses`
  - a table with questions as headers (`find` per column)
  - a design mockup
  - `Awaited<ReturnType<...>>`
  - last-7-days count, last submission, time-ago helper
  - full-bleed table, responsive layout, `getIcon` per question type
  - removed the column selector and the tab switching
- **Insights:**
  - an `Insights` table (one-to-one relation; `formId @unique` on the owning side)
  - visit counting with a ref (Strict Mode runs effects twice)
  - **completion rate = submissions ÷ visits**, guarding against division by zero
  - `Promise.all` without inner `await`
- **Git identity fix:** the commits had a machine-made email. Rebased with `--reset-author` and force-pushed.
- **Spam protection** (branch `anti-spam-protection`):
  1. a honeypot field
  2. a minimum fill time of 3 s, with `Date.now()` set in an effect, not during render
  3. an in-memory rate limit per IP and form (`server-only`)
- Public form forced to light theme (`forcedTheme`). Skeletons for every form page.
- **Submission details drawer** with delete (auth check, `revalidatePath`, square corners). Explained what vaul is.
- On hold: organization-membership checks, waiting for the teammate's organization code.

## 4. Fork C: seed and validation (Nov 18, 21)
- Seeded 5 complex forms dated today with 74 submissions (`prisma/seed-complex.ts`).
- **Validation audit:** mostly done on both sides; the biggest gap is **permissions**.
- **Zod plus my own helpers:** zod for fixed shapes (`saveForm`, the submission shape), helpers for answers whose rules depend on the form.
- Fixed schema mistakes and the client/server mismatches that caused "error saving" (for example a label over 200 characters).
- One message per problem, using `continue`.
- **Submission checks:**
  - zod `safeParse` on `{ answers }`
  - wrong shape (array vs string)
  - bad date or number
  - missing required answers
- `MAX_QUESTIONS` constant; icon buttons with tooltips for Import, Export and Copy link. Imported questions get `quest-` ids.
- **`maxLength` limits:**
  - editor: title 100, labels and placeholders 200, options 100
  - answers: text 1000, textarea 5000
- NUMBER is now checked on the client.
- **Export:** readable JSON with question labels as keys and no ids. CSV was tried; I kept JSON.
- Merged `main`, which brought the teammate's `lib/auth` and `lib/permissions`. Resolved the conflicts and pushed.
- **The database was reset by a teammate.** Reseeded my 5 forms into org "1337".
- **SSE:** I don't send events myself. `saveSubmission` calls `publishSubmissionCreated(orgId)`, and the dashboard listens and calls `router.refresh()`.

## 5. Fork D: concepts (Nov 18)
- Listed the React/TS concepts I use in my own code (state, effects, refs, context, hooks, server actions, Prisma…), to practice them.

## 6. Fork E: practice assignments (Nov 18–22)
- Made `practice/assignments.pdf`: 11 assignments unrelated to forms, including 3 on `useContext`, with solutions in a separate file.
- **Review rule:** only say what's good and what doesn't follow the subject, with **no solution code** unless I ask.
- **Results:**
  - **01 Shopping cart:** pass. Lessons: `prev =>` updates; `===` vs `==`.
  - **02 Kanban:** pass. Lessons: a shallow copy is not a deep copy; mutation; the `useState` initial value is used only once; a cleaner swap.
  - **03 Pomodoro:** not passed yet. Lessons: one interval at a time, cleanup on unmount; Claude showed the solution when I asked.
  - **04 useLocalStorage:** reviewed. There's no state, so the value never changes; more issues are listed in that fork.

---

## Current state (Nov 23)

**Modules (need 14):**

| Module | Type | Points | State |
|---|---|---|---|
| Framework front+back (Next.js) | Major | 2 | ✅ Done |
| ORM (Prisma) | Minor | 1 | ✅ Done |
| Advanced search (filter, sort, pagination) | Minor | 1 | ✅ Sorting added |
| SSR | Minor | 1 | 🟡 Be ready to explain |
| Spam protection (custom) | Minor | 1 | 🟡 Done; needs README justification and PR |
| Organization system | Major | 2 | Teammate |
| Advanced permissions | Major | 2 | Teammate (`lib/permissions`) |
| Notifications | Minor | 1 | Planned |
| Analytics dashboard (SSE live updates) | Major | 2 | Teammate, in progress |
| Data export/import | Minor | 1 | JSON export and import done in the editor/submissions |
| OAuth | Minor | 1 | Teammate |
| Webhooks (custom) | Major | 2 | Not started |
| **Planned total** | | **17** | |

**Open items:**
- Organization-membership checks in every form action (`getFormResponses`, `deleteSubmission`, …), using the teammate's permissions helpers.
- Long question titles in the submissions table: truncate them and add a tooltip.
- README sections: modules with points and justification (Spam protection, Webhooks), team roles, schema, contributions.
- Privacy and terms pages still mention file uploads.
- Double scrollbar on the forms list (not diagnosed).
- Next: **Webhooks**, with an HMAC signature, retries, a delivery log, and sending after the response is returned.

**Rules I asked for:**
- Commits go under my name only, with no Claude co-author line; never push unless I ask.
- Keep the code simple enough to explain; change as little UI as possible.
- For practice code: issues only, no solution code.
