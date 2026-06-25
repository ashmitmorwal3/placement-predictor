# Placement Risk Predictor

A full-stack Next.js application that helps college students track placement eligibility, company-specific fit, and academic risk before placement season.

## Tech Stack

- Next.js App Router with TypeScript
- Tailwind CSS
- Next.js API routes
- SQLite with Prisma ORM
- Signed HTTP-only cookie authentication

## Features

- Student signup/login and editable profile
- Placement eligibility engine with `Eligible`, `At Risk`, and `Not Eligible` statuses
- Company eligibility checker for TCS, Infosys, and Amazon
- Risk alerts for CGPA, attendance, and backlogs
- Admin dashboard with student table, branch/risk filters, analytics, and CSV export
- Seed script with 100 sample students plus an admin account

## Eligibility Rules

Base placement rules:

- CGPA must be `>= 7.0`
- Attendance must be `>= 75%`
- Backlogs must be `0`

Company rules:

- TCS: CGPA `>= 6`, backlogs `0`
- Infosys: CGPA `>= 6.5`, attendance `>= 75%`
- Amazon: CGPA `>= 8`, backlogs `0`

## Setup

1. Install dependencies:

```bash
pnpm install
```

2. Create the environment file:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

3. Create the SQLite database and run migrations:

```bash
pnpm prisma migrate dev --name init
```

4. Seed the database:

```bash
pnpm prisma:seed
```

5. Start the app:

```bash
pnpm dev
```

Open `http://localhost:3000`.

## Demo Accounts

Admin:

- Email: `admin@placement.local`
- Password: `admin12345`

Seeded students:

- Email format: `student1@placement.local` through `student100@placement.local`
- Password: `student12345`

## Folder Structure

```text
placement-risk-predictor/
  app/
    api/
      analytics/
      auth/
      company-check/
      export/
      profile/
      students/
    admin/
    dashboard/
  components/
  lib/
  prisma/
```

## Useful Scripts

- `pnpm dev` starts the development server
- `pnpm build` generates Prisma Client and builds Next.js
- `pnpm prisma:migrate` runs Prisma migrations
- `pnpm prisma:seed` creates sample data

## API Overview

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/profile`
- `PATCH /api/profile`
- `POST /api/company-check`
- `GET /api/students`
- `GET /api/analytics`
- `GET /api/export`
