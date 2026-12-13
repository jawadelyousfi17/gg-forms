*This project has been created as part of the 42 curriculum by jel-yous, aouanni, aherrami, aidouahm.*

# Transcendence Forms

## Description

**Transcendence Forms** is a forms platform for teams. An organization builds forms together, shares them with a public link, collects responses, and reads the results in one shared workspace.

Forms live inside an organization. Members see the organization's forms and responses, and their role (Admin or Editor) decides what they can do. Anyone with the link to a published form can answer it without an account.

### Key features

- **Form builder**: 8 question types (short text, long text, email, number, date, single choice, multiple choice, dropdown), required fields, reordering and a preview link.
- **Form status**: a form is a draft, published or closed. A closed form stops accepting answers.
- **Organizations and roles**: create an organization, invite members by email, and give each one the Admin or Editor role.
- **Notifications**: members are notified when forms are created, updated or deleted, and when submissions arrive or are deleted.
- **Analytics**: a dashboard with a responses chart, metric cards, top forms and the latest submissions, for the last 7, 30 or 90 days or a custom range. It refreshes live when a new response arrives.
- **Data export and import**: export all or selected responses as CSV or JSON, and export a form as JSON or import one.
- **Account and privacy**: sign in with email and password or with Google, change your name, download your data, and delete your account after typing your email to confirm.
- **Monitoring**: Prometheus and Grafana dashboards with alerts, served at `/status`.

## Instructions

### Prerequisites

- Docker and Docker Compose (v2)
- Git
- For local development only: Node.js 20 or later and npm

### Run with Docker (one command)

1. Clone the repository:
   ```bash
   git clone git@vogsphere-v2.1337.ma:vogsphere/intra-uuid-1ed241e3-c6d7-4519-bfdc-c94660c0d4b6-7799149-jel-yous ft_transcendence
   cd ft_transcendence/Devops
   ```
2. Create the environment file from the example and fill in the values:
   ```bash
   cp .env.example .env
   ```

   | Variable | Purpose |
   | --- | --- |
   | `DOMAIN_NAME` | Domain used for the self-signed TLS certificate (for example `localhost`) |
   | `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | PostgreSQL database and credentials |
   | `DATABASE_URL` | Prisma connection string to the `postgres` service |
   | `RUN_SEED` | Set to `true` to load demo data on start |
   | `JWT_SECRET` | Secret used to sign session cookies |
   | `NEXT_PUBLIC_URL` | Public URL of the app (for example `https://localhost`) |
   | `CLIENT_ID`, `CLIENT_SECRET`, `REDIRECT_GOOGLE_URI` | Google OAuth 2.0 credentials |
   | `NEXT_PUBLIC_CLIENT_ID`, `NEXT_PUBLIC_REDIRECT_GOOGLE_URI` | Same Google values, exposed to the browser at build time |
   | `RESEND_API_KEY`, `EMAIL_FROM` | Sending emails (verification, invitations, data confirmations) |
   | `GRAFANA_ADMIN_USER`, `GRAFANA_ADMIN_PASSWORD` | Grafana admin login |
   | `ALERT_EMAIL`, `ALERT_EMAIL_FROM` | Where monitoring alerts are sent |

3. Build and start every service:
   ```bash
   docker compose up --build -d
   ```
4. Open **https://localhost** in Google Chrome. The certificate is self-signed, so accept the browser warning once.
5. Grafana is at **https://localhost/status**.

To stop everything: `docker compose down` (add `-v` to also delete the database volume).

### Local development (without Docker for the app)

```bash
npm install
cp Devops/.env.example .env        # point DATABASE_URL at a running PostgreSQL
npx prisma generate                # create the Prisma client code
npx prisma db push                 # create the tables (same command as Docker)
npx prisma db seed                 # optional demo data
npm run dev                        # http://localhost:3000
```

`/status` only works behind Nginx in the Docker setup. In local development it returns 404.

### Backups and restore

The `backup` container dumps the database once a day into `Devops/backup/files/` and keeps the last 7 days. If a dump fails, it retries every minute, and Grafana emails us if the container goes down. Worst case, we lose the last 24 hours.

To restore, run this from `Devops/`:

```sh
sh backup/conf/restore.sh backup/files/<backup file>.sql
```

The script stops the app, loads the backup in a single transaction and starts the app again. If anything fails, the database is left untouched. If the database volume is gone, run `docker compose up -d` first, then restore.

## Resources

### References

- [Next.js documentation](https://nextjs.org/docs): App Router, Server Actions, Route Handlers
- [React documentation](https://react.dev)
- [Prisma documentation](https://www.prisma.io/docs)
- [PostgreSQL documentation](https://www.postgresql.org/docs/)
- [Zod](https://zod.dev) and [shadcn/ui](https://ui.shadcn.com)
- [Tailwind CSS](https://tailwindcss.com/docs) and [Recharts](https://recharts.org)
- [Google OAuth 2.0 for web server apps](https://developers.google.com/identity/protocols/oauth2/web-server)
- [Prometheus](https://prometheus.io/docs) and [Grafana](https://grafana.com/docs) documentation
- [Docker Compose documentation](https://docs.docker.com/compose/)
- [GDPR overview (gdpr.eu)](https://gdpr.eu)
- [MDN: Server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)

### How AI was used

We used AI in the follwing fields:

- **Explaining and learning**: understanding Next.js App Router concepts, Prisma relations, Docker networking and Prometheus queries.
- **Debugging**: reading error messages (for example React hydration errors and dev-server issues) and suggesting where to look.
- **Review**: reviewing our code and changes to point out bugs and edge cases, which we then fixed ourselves.


## Team Information

| Login | Role(s) | Area | Responsibilities |
| --- | --- | --- | --- |
| **aherrami** (Ahmed) | Product Owner, Project Manager, UI/UX designer, Developer | Foundation, design system and insights | Prisma schema ownership and merging schema changes; design system on shadcn/ui, shared components, responsive layouts and the dashboard shell (header, sidebar, navigation); legal pages and accessibility QA; task board and team rituals; notification service, bell and notification center; responses viewer (list, details, search, filters, sorting, pagination); analytics dashboard |
| **aouanni** (Amin) | Tech Lead, DevOps engineer, Developer | Infrastructure and observability | Docker Compose with one-command startup; Nginx reverse proxy and HTTPS; `.env` and secrets handling; test strategy and setup; health checks, status page, automated backups and disaster recovery; Prometheus metrics and exporters, Grafana dashboards, alert rules and secured Grafana access; export and import services for the data export/import module |
| **aidouahm** (Ayoub) | Developer | Identity, access and organizations | Email/password authentication, OAuth sign-in with account linking, sessions (JWT) and route guards; organization CRUD, invitations, roles and organization switching; profile and settings; privacy settings (account deletion and personal data export); authorization enforcement on the server |
| **jel-yous** (Jawad) | Developer | Forms and public submission | Form builder: CRUD, question management and reordering, field types, per-field settings, publish and close, preview, per-form access control; public form rendering, validation and transactional submission; export and import buttons and pages; owner of the Next.js conventions (routing, Server Actions and API structure) |

## Project Management

- **Work split**: each member owned one area of the product (see the table above) and the modules that belong to it. Everyone builds on Next.js and Prisma, but each has an owner: jel-yous sets the Next.js conventions and aherrami owns the Prisma schema and merges schema changes.
- **Shared foundations**: one Prisma schema, one design system (shadcn/ui), and shared server helpers for permission checks, so every feature follows the same rules.
- **Git workflow**: one branch per feature, merged into `main` through GitHub pull requests.
- **Roles**: aherrami is Product Owner and Project Manager (task board and team rituals), and aouanni is Tech Lead.
- **Tools**: Notion for the task board and planning (tasks, owners, progress), and GitHub for the repository, branches and pull requests.
- **Communication**: Discord for daily messages, questions and team calls.

## Technical Stack

| Layer | Technology | Why |
| --- | --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript | Frontend and backend in one app: pages are rendered on the server and Server Actions replace a separate API |
| Interface | Tailwind CSS 4, shadcn/ui (Radix), Lucide icons | Accessible components, light and dark themes |
| Charts | Recharts | Analytics dashboard |
| Validation | Zod | The same input schemas run on the client and the server |
| Database | PostgreSQL 16 | Relational data (organizations, members, forms, questions, answers) with strong consistency and transactions |
| ORM | Prisma 7 | Typed queries and migrations |
| Auth | JWT in HTTP-only cookies, bcrypt, OAuth 2.0 (Google) | Sessions and hashed passwords |
| Realtime | Server-sent events | Live dashboard refresh when a response arrives |
| Email | Resend | Verification, invitations and data confirmations |
| Infrastructure | Docker Compose, Nginx (TLS) | One-command start, HTTPS |
| Monitoring | Prometheus, Grafana, node / cAdvisor / Postgres / Nginx exporters | Metrics, dashboards and alerts |

**Architecture**

```
Browser ──HTTPS──▶ Nginx (reverse proxy, TLS)
                     │
                     ├──▶ Next.js app (server-rendered pages, Server Actions, API routes, SSE)
                     │        │ Prisma
                     │        ▼
                     │     PostgreSQL ◀── backup service
                     │
                     └──▶ /status ──▶ Grafana ◀── Prometheus ◀── exporters
```

## Database Schema

PostgreSQL, managed with Prisma (`prisma/schema.prisma`).

```
User ──< OrgMember >── Organization ──< Form ──< Question ──< QuestionOption
 │                         │              │          │
 │                         │              │          └──< Answer >── Submission
 ├──< Account (OAuth)       ├──< OrganizationInvitation        ▲
 └──< Notification >────────┘              └──< Submission ────┘
                                           └── Insights (1:1)
```

| Table | Key fields | Relations |
| --- | --- | --- |
| `User` | `id`, `email` (unique), `name`, `passwordHash?`, `emailVerifiedAt?`, `verificationToken?` | has memberships, OAuth accounts, notifications |
| `Account` | `provider`, `providerAccountId` | belongs to a User (Google sign-in) |
| `Organization` | `id`, `name`, `description?` | has members, invitations, forms |
| `OrgMember` | `role` (`ADMIN` / `EDITOR`) | joins User and Organization |
| `OrganizationInvitation` | `email`, `tokenHash`, `role`, `status` (`PENDING` / `ACCEPTED` / `REJECTED` / `REVOKED`), `expiresAt` | belongs to an Organization |
| `Form` | `title`, `status` (`DRAFT` / `PUBLISHED` / `CLOSED`), `publishedAt?` | belongs to an Organization, has questions and submissions |
| `Question` | `type` (8 types), `label`, `placeholder?`, `required`, `position`, `deletedAt?` (soft delete) | belongs to a Form, has options and answers |
| `QuestionOption` | `label`, `position` | belongs to a choice Question |
| `Submission` | `submittedAt` | belongs to a Form, has answers |
| `Answer` | `value` (text), `valueNumber` (float), `valueJson` (checkbox lists) | joins Submission and Question |
| `Insights` | `visits`, `completed` | one per Form (completion rate) |
| `Notification` | `type`, `title`, `message`, `href?`, `isRead` | belongs to a User and an Organization |

Questions are soft-deleted, so answers given before a question was removed stay readable.

## Features List

| Feature | Description | Team member(s) |
| --- | --- | --- |
| Form builder | Add, edit, reorder and delete questions of 8 types, required fields, options for choice questions | jel-yous |
| Publish, unpublish, preview | Change a form's status, preview it before publishing, copy its public link | jel-yous |
| Public forms | Answer a published form without an account, with client and server validation | jel-yous |
| Spam protection | Rate limiting, honeypot field and minimum fill time on public forms | jel-yous |
| Forms list | Server-rendered list with search, status filters, sorting and pagination kept in the URL | jel-yous |
| Submissions page | Table of responses, answer search, details panel, delete, completion stats | jel-yous |
| Export and import | Export all or selected responses as CSV or JSON, export or import a form as JSON | aouanni (services), jel-yous (buttons and pages) |
| Authentication | Sign up, log in, email verification, sessions with JWT cookies, route protection | aidouahm |
| Google sign-in | OAuth 2.0 login with a Google account | aidouahm |
| Organizations | Create organizations, invite members by email, accept or reject invitations, change roles | aidouahm |
| Roles and permissions | Admin and Editor roles, admin-only actions checked on the server | aidouahm |
| Account settings | Change name, download personal data as JSON, delete account after typing your email to confirm | aidouahm, aouanni |
| Landing page and layout | Landing page, app shell, sidebar, light and dark themes | aherrami |
| Privacy Policy and Terms | Accessible legal pages linked from the landing page | aherrami |
| Analytics dashboard | Responses chart, metric cards, top forms, latest submissions, date ranges, live refresh | aherrami |
| Notifications | Notifications page, mark as read, unread badge | aherrami |
| Docker deployment | All services started with one Docker Compose command | aouanni |
| HTTPS | Nginx reverse proxy with TLS | aouanni |
| Monitoring and alerts | Prometheus, exporters, Grafana dashboards, email alerts | aouanni |
| Health checks and status page | Container health checks and Grafana served at `/status` | aouanni |
| Database backups | Scheduled PostgreSQL backups with monitoring | aouanni |

## Modules

Major modules are worth 2 points and minor modules 1 point.

| # | Module | Category | Type | Points | Owner(s) |
| --- | --- | --- | --- | --- | --- |
| 1 | Use a framework for frontend and backend (Next.js) | Web | Major | 2 | jel-yous |
| 2 | Use an ORM (Prisma) | Web | Minor | 1 | aherrami |
| 3 | Server-side rendering (SSR) | Web | Minor | 1 | jel-yous |
| 4 | Notification system | Web | Minor | 1 | aherrami |
| 5 | Spam protection (module of choice) | Web | Minor | 1 | jel-yous |
| 6 | Advanced search with filters, sorting and pagination | Web | Minor | 1 | jel-yous |
| 7 | Advanced permissions (roles) | User Management | Major | 2 | aidouahm |
| 8 | Organization system | User Management | Major | 2 | aidouahm |
| 9 | Remote authentication with OAuth 2.0 (Google) | User Management | Minor | 1 | aidouahm |
| 10 | Advanced analytics dashboard with data visualization | Analytics | Major | 2 | aherrami |
| 11 | Data export and import | Data | Minor | 1 | aouanni, jel-yous |
| 12 | GDPR compliance features | Data | Minor | 1 | aidouahm, aouanni |
| 13 | Monitoring with Prometheus and Grafana | DevOps | Major | 2 | aouanni |
| 14 | Health check and status page | DevOps | Minor | 1 | aouanni |
| | **Total: 5 major + 9 minor** | | | **19** | |

### Justification and implementation

- **Next.js (Major)**: one TypeScript codebase for the UI and the backend. Pages are React Server Components, and mutations are Server Actions that check permissions on the server. API routes are used for the Google OAuth callback and the live-events stream.
- **Prisma (Minor)**: every database access goes through Prisma, with a single schema and migrations. Multi-step writes, such as saving a form and its questions, run in a transaction.
- **SSR (Minor)**: forms lists, the dashboard and the submissions page are rendered on the server and read the database directly, so pages arrive with their data.
- **Notification system (Minor)**: form and submission events create a notification for every member of the organization. The notifications page shows them, and the sidebar shows an unread count.
- **Spam protection (Minor, module of choice)**: public forms accept answers from anyone, which makes them a spam target. We check three things on the server before saving: a rate limit per form, a hidden honeypot field that only bots fill in, and a minimum time between opening and submitting. Suspicious submissions are dropped silently, so bots get no signal. It adds real value because a public form without protection quickly fills with junk, and it goes beyond a trivial feature because each check runs on the server and a bot cannot bypass it from the browser.
- **Pagination (Minor)**: the forms list is paginated on the server, with search, status filters and sorting kept in the URL so views can be shared and bookmarked.
- **Advanced permissions (Major)**: Admin and Editor roles per organization. Admin-only actions (editing forms, deleting submissions, managing members) are checked in shared server helpers, not only hidden in the UI.
- **Organization system (Major)**: users create organizations, invite members by email with expiring hashed tokens, accept or reject invitations, change roles and leave. All forms and data belong to an organization.
- **OAuth 2.0 (Minor)**: Sign in with Google using the authorization-code flow. Google accounts are linked to users through the `Account` table.
- **Analytics dashboard (Major)**: a responses-over-time chart, metric cards, top forms and the latest submissions, filtered by form and date range (7, 30, 90 days or custom). It refreshes live through server-sent events when a response arrives, and its data can be exported as CSV.
- **Data export and import (Minor)**: export all or selected responses as CSV or JSON, export a form's structure as JSON, and import a form from JSON validated with Zod.
- **GDPR (Minor)**: users can download a readable copy of their data (JSON) and delete their account and personal data after typing their email to confirm. A confirmation email is sent after each of these data operations.
- **Prometheus and Grafana (Major)**: Prometheus scrapes the host (node-exporter), containers (cAdvisor), PostgreSQL and Nginx. Grafana shows dashboards, and alert rules send emails when something fails.
- **Health check and status page (Minor)**: every core container has a Docker health check, alerts fire when the site, Nginx, PostgreSQL or backups are down, and the Grafana status dashboards are served at `/status`.

## Individual Contributions

### jel-yous (Developer): Forms and public submission
- Built the form builder: question types, options, reordering, required fields, client and server validation, save and publish.
- Built public forms and the submission flow, with server-side validation of every answer type.
- Implemented spam protection: rate limiting, honeypot field and minimum fill time.
- Built the forms list (SSR, search, filters, sorting, pagination).
- Added the export and import buttons and pages that call the export and import services.
- Owned the Next.js conventions: routing, Server Actions and API route structure.
- **Challenges**: keeping old answers readable after a question is edited or deleted, solved with soft deletes. Preventing overlapping Save and Publish requests, solved by disabling the actions while one is running.

### aidouahm (Developer): Identity, access and organizations
- Implemented sign up, log in, JWT sessions and route protection in middleware.
- Built organizations, invitations with hashed expiring tokens, member management and role changes.
- Added Google sign-in with OAuth 2.0.
- Built account settings, email verification and account deletion (confirmed by typing your email).
- **Challenges**: making sure permission checks happen on the server for every action, solved with shared permission helpers.

### aherrami (Product Owner, Project Manager, UI/UX, Developer): Foundation, design system and insights
- As PO and PM: kept the task board, ran the team rituals, and prioritized and validated features.
- Owned the Prisma schema and merged everyone's schema changes.
- Built the design system on shadcn/ui, the shared components and the responsive dashboard shell (header, sidebar, navigation), and did accessibility QA.
- Built the responses viewer: list, details, search, filters, sorting and pagination.
- Built the landing page and the light and dark themes.
- Built the analytics dashboard with charts, metric cards, date ranges and live refresh through server-sent events.
- Built the notification service, the unread badge and the notification center.
- Wrote the Privacy Policy and Terms of Service pages.
- **Challenges**: refreshing the dashboard in real time without polling, solved with server-sent events.

### aouanni (Tech Lead, DevOps engineer, Developer): Infrastructure and observability
- As Tech Lead: oversaw the architecture and the test strategy and setup.
- Wrote the Docker images and the Docker Compose setup that starts every service with one command.
- Set up Nginx as a reverse proxy with HTTPS, and the `.env` and secrets handling.
- Set up Prometheus, exporters, Grafana dashboards and email alerts, and the `/status` page.
- Added scheduled database backups with monitoring and alerts, and the restore (disaster recovery) procedure.
- Built the export and import services (responses as CSV or JSON, form import with validation).
- Worked on the GDPR module.
- **Challenges**: passing build-time variables (such as the public URL and Google client ID) into the Next.js image, solved with build arguments in Compose.

## Known Limitations

- The TLS certificate is self-signed, so browsers show a warning on first visit.
