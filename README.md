# Us

A private shared diary for two, made to live on your iPhone home screen.

Pages, replies and reactions, a daily question, moods, "feels loved when…" lists, letters that open on a date, countdowns, a date jar and reminders.

## How it fits together

- **This repo** is the app itself, served free by GitHub Pages.
- **Supabase** (free plan) stores everything and handles sign-in. Only the two email addresses listed in `supabase/schema.sql` can read or write anything.

`config.js` only holds public settings (the Supabase project URL and its public "publishable" key). Your 6-digit codes are never stored in this repo.

## Setup

1. Create a free project at supabase.com.
2. In the project's **SQL editor**, paste all of `supabase/schema.sql`, change the two email addresses at the top to match `PEOPLE` in `config.js`, and run it.
3. In **Authentication → Sign In / Providers → Email**, turn off "Confirm email".
4. In **Authentication → Users**, add each person with their email and a 6-digit code as the password.
5. Copy the project URL and publishable key from **Project Settings → API Keys** into `config.js`.
6. Open the GitHub Pages link in Safari, tap **Share → Add to Home Screen**, then pick your name and enter your code.
