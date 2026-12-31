# Al Fajr Umrah

Website prototype for Al Fajr Umrah, built with Next.js for hosting on Vercel.

## Pages

Home, Packages, Schedules, Guidelines, Duas and Contact us, plus Apply (`/apply`), Track (`/track`) and Staff (`/staff`).

## Prototype limits

- Packages, trips, prices, flights and past trips are samples, all in `lib/seed.ts`. Testimonies are placeholders.
- Applications and staff changes are saved in the visitor's own browser. Nothing is sent to a server, so staff on another device cannot see them.
- `/staff` has no login. Do not connect a real database until it does.
- Search engines are asked not to index the site (`app/layout.tsx`).

## Run it

```
npm install
npm run dev
```

`npm test` checks the booking rules and `npm run build` makes a production build.

## Deploy

Import this repository in Vercel. No settings or environment variables are needed.

## Going live

1. Replace the browser storage in `lib/store.ts` with a server and database (for example Neon Postgres). Booking rules stay in `lib/booking.ts`.
2. Add a staff login, and rate limits on applying and tracking.
3. Replace the samples, add the licence number in `lib/site.ts`, and remove the prototype banner and `robots` setting in `app/layout.tsx`.
4. Have a scholar review `lib/duas.ts` and the Guidelines page.
5. Move to Vercel Pro, because the free plan is for non-commercial use.

## Photos

Credits are in the site footer. Both photos are from Wikimedia Commons under CC BY 2.0 and CC BY-SA 4.0.
