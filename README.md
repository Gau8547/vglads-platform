# V-GLADS platform

Two separate React applications sharing one Supabase project:

- `public-site/` — public company website, demo gallery, posts, questions and enquiries.
- `admin-portal/` — separate private admin sign-in and content/enquiry management.
- `supabase/` — SQL setup and verification scripts.

## Existing Supabase project

Project URL (from your Supabase dashboard):
`https://guczpbdfyemoibogjymc.supabase.co`

You must add the **publishable/anon key** to each app's `.env` file. Never use the `service_role` or secret key in browser code.

## 1. Install prerequisites

Install Node.js LTS and VS Code. Open this folder in VS Code.

Open a terminal in `public-site` and run:
```bash
npm install
npm run dev
```
Open another terminal in `admin-portal` and run:
```bash
npm install
npm run dev
```

Public site normally runs at `http://localhost:5173`; admin portal at `http://localhost:5174`.

## 2. Configure Supabase keys

In each app, copy `.env.example` to `.env` and set:
```env
VITE_SUPABASE_URL=https://guczpbdfyemoibogjymc.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```
Get the publishable key from Supabase Project Settings → API (or API Keys). It is expected to be public in a browser app; database safety comes from RLS policies. Do not paste keys into chat.

## 3. Database

You already ran the initial schema, API grants, admin role update, and `site-media` bucket policies in Supabase. If you need to recreate the database, review `supabase/schema.sql` first. Do not blindly rerun it on a live database.

## 4. Admin user

Your Auth user and `profiles.role = 'admin'` were created in the earlier setup. The admin portal checks this role after sign-in. If it says access denied, verify the user's UUID in Authentication → Users matches the `profiles.id` row and its role is `admin`.

## 5. Local development and publishing

The two apps are intentionally separate:
- Public app: deploy `public-site` as one Cloudflare Pages project.
- Admin app: deploy `admin-portal` as a second Cloudflare Pages project.
- Configure the same two environment variables in both deployments.
- Later point `www.vglads.com` to the public deployment and `admin.vglads.com` to the admin deployment.

Set Supabase Authentication → URL Configuration:
- Site URL: your admin portal production URL (or your chosen primary URL).
- Add redirect URLs for both local dev URLs and the eventual admin domain.

## Important limitations and security notes

- The public Supabase key is not a secret. RLS policies must remain enabled.
- The `profiles` table role is the authorization source for this starter. Do not expose an admin sign-up form.
- Add CAPTCHA/Turnstile and server-side rate limiting before public launch to reduce spam.
- Public questions/enquiries are anonymous submissions; the starter validates basic lengths but is not a complete anti-abuse system.
- `site-media` is a public bucket: uploaded files can be viewed by anyone. Never upload private customer documents there.
- Video files are not uploaded by this starter. Use YouTube/Vimeo embeds or external video URLs to conserve free storage.
- Free tiers have usage limits, pauses and no guarantee of zero downtime. No system can be guaranteed unhackable.
