# FirstGear OS

A driving school in Pune runs 18 vehicles, 10 instructors and four courses. What happens when Car 7 breaks down before the morning rush? This hackathon prototype connects the instructor, office and learner around the same booking.

![Illustrated road through the Western Ghats](public/road.png)

## Run on your laptop

Use Node.js 24 and npm. Extract the entire archive, including the hidden configuration directory. In the folder containing package.json run the following commands.

```sh
npm ci
npm run build
npm run db:init
npm test
npm run dev
```

Open http://localhost:5173 on the same device. Use localhost for the local cookie flow. Run db:init once per fresh local database. It applies both SQL migrations to local Wrangler state. For subsequent launches use only npm run dev. After schema changes apply only new migrations. npm run check checks TypeScript. The tests use Node SQLite and substitute a local adapter for D1.

## Three-minute demo

1. Show /stack, then /signup. Use a fictional name, a ten-digit sample number, an example.invalid email and an original demo password. Copy the displayed six-digit demo code into /verify. A new account gets a seeded workspace.
2. Book a free car trial with a woman instructor. Inspect its zero fee, assigned resources and conversion form. Switch portals from the header.
3. Open Admin → Simulation → Car 7 breakdown. Open Schedule and assign a replacement. Switch to Learner, choose Aarav Joshi and compare his assigned vehicle and remaining credits. Admin → Settings → Reset demo restores the seeded school.
4. In Instructor → Schedule, choose Anjali, run the safety checklist and submit a skill assessment. Check Learner → Passport. Parent updates are opt-in through Profile. The event appears in Admin → Activity.
5. Record a partial simulated payment. Show the balance and Admin → Financials. Export the filtered collections CSV. The all-time cards and date-filtered collections have different scopes.

## Actual technology

| Layer | Implementation |
| --- | --- |
| Interface | React 19, JSX, responsive CSS, Lucide, native forms and progress bars |
| Framework | Vinext on Vite, Next.js App Router conventions |
| Server | Cloudflare Workers, TypeScript route handlers, JavaScript scheduling and finance rules |
| Storage | Cloudflare D1 (SQLite), Drizzle Kit migrations and private R2 sample objects |
| Authentication | Web Crypto PBKDF2 with independent salts, session token hashes, HttpOnly cookies, one-use verification challenges |
| Testing | Node test runner, in-memory SQLite integration tests, TypeScript checks |

### Data model and API

GET /api/school returns the current workspace snapshot. POST /api/school receives JSON containing op, rev and operation-specific fields. See lib/school.js for the reducer. Each update commits with a revision comparison on one school row. A stale request gets HTTP 409. This conservative design serializes changes across an entire school. Clients poll every ten seconds. For a multi-school production rollout normalize records and enforce resource constraints across rows.

GET /api/auth returns session details. POST supports signup, login, reset, verify and logout. Codes expire after five minutes with five verification attempts, a 30-second request cooldown and a per-email time-window limit. Configure RESEND_API_KEY and MAIL_FROM as Worker secrets for delivery through a verified sender. Use a local ignored .dev.vars file for local testing. Without both secrets the OTP appears on screen and recovery is disabled. Demo codes do not prove mailbox ownership. External delivery has not been tested. Keep secrets out of Git.

GET, POST and DELETE /api/documents use learner and type query parameters. Signed-in sample workspaces have separate R2 prefixes. Files are limited to 2 MB. Use fictional PDFs and images only. Resetting school records does not purge objects, so delete samples before resetting.

### Scope

This is a hackathon sandbox. Each account operates its own school with three switchable roles. Signed-out visitors share the guest school. There is no production staff authorization boundary inside a sandbox. Do not enter real personal information or collect actual payments.

Implemented flows include enquiries, free trials, direct enrollment, pickup status, preference matching, hourly start slots, resource conflict checks, credit accounting, waitlist alerts, skills, a short mock test, progress export, document review, licence dates, service alerts, incident records, monthly teaching time, payroll adjustments and course collections. The report finder uses deterministic keywords. Readiness is a practice indicator.

Simulated features include parent messages, card/UPI payments, cash entries, and operational scenarios. No actual transfers or government submissions occur. Future work includes role-specific staff accounts and permissions, production MFA, full audit and retention controls, file scanning, live GPS, messaging queues, verified payment webhooks, refunds and GST accounting, RTO vehicle reservation, advanced analytics, offline mode, multilingual AI tutoring, voice or OCR services and multi-branch management. Full workflow parity with the original brief remains open.

## Publish the source on GitHub

Create a blank repository, then run these commands in the extracted directory, replacing OWNER and REPOSITORY with your details.

```sh
git init -b main
git add .
git status
git commit -m "Build FirstGear OS hackathon prototype"
git remote add origin https://github.com/OWNER/REPOSITORY.git
git push -u origin main
```

Keep the repository private until you review everything for publication. GitHub stores the code. The application needs a Worker runtime, D1 and R2, so a static GitHub Pages deployment cannot serve the API. For self-hosting, build the Worker, configure your own DB and BUCKET bindings, apply migrations to your own D1 database and use a private access policy. The included config uses local placeholder IDs.
