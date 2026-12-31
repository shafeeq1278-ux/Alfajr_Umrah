# Al Fajr Umrah

Website for Al Fajr Umrah, built with Next.js for hosting on Vercel, with a Postgres database.

## Pages

Home, Packages, Schedules, Guidelines, Duas and Contact us, plus Apply (`/apply`), Track (`/track`) and Staff (`/staff`).

## How it works

- Applications, trips, packages and testimonies are in Postgres. The tables are created, and the samples in `lib/seed.ts` added, the first time the site uses an empty database.
- Each application locks its trip while slots are counted, so a trip is never overbooked. The rules are in `lib/booking.ts`, the queries in `lib/repo.ts`.
- `/staff` needs the staff password. A session lasts 12 hours, and changing the password signs everyone out. Every staff change checks the session again on the server (`app/staff/actions.ts`).
- Public pages never receive applications, only the number of slots left. Applying, tracking and signing in are rate limited.
- Without a database the site shows the samples and asks people to call instead of applying.

## Settings

| Name | Value |
| --- | --- |
| `DATABASE_URL` | Postgres address. Vercel adds it when you connect a Neon database. |
| `STAFF_PASSWORD` | At least 12 characters. |
| `RESEND_API_KEY` | Optional. Turns on email alerts for new applications. |

## Set up on Vercel

1. Import this repository in Vercel.
2. In the project, open **Storage**, create a **Neon** database on the Free plan in **Singapore**, with **Auth** off. Connect it to this project for **Production** only, so test versions of the site cannot touch real applications.
3. In **Settings**, **Environment Variables**, add `STAFF_PASSWORD` for Production.
4. In **Deployments**, redeploy the latest production deployment. Settings only reach new deployments.

`vercel.json` runs the site in Singapore, beside the database.

## Email alerts

Alerts go to the address in `lib/site.ts` through [Resend](https://resend.com), free up to 100 emails a day. Until a domain is verified there, Resend only delivers to the address that owns the account, so the account must use that same address. The staff page can send a test email and warns when the last alert failed.

## Run it

```
npm install
cp .env.example .env.local   # then fill it in, or skip to run without a database
npm run dev
```

`npm test` checks the booking, login and validation rules. Set `TEST_DATABASE_URL` to an empty Postgres database to test the database too.

## Before real customers use it

1. Edit or delete the sample trips and packages on the staff page, and add real testimonies.
2. Add the licence number in `lib/site.ts`, and remove the `robots` setting in `app/layout.tsx`.
3. Have a scholar review `lib/duas.ts` and the Guidelines page.
4. Move to Vercel Pro, because the free plan is for non-commercial use.

## Photos

Credits are in the site footer. Both photos are from Wikimedia Commons under CC BY 2.0 and CC BY-SA 4.0.
