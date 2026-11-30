# IKSS Deployment Guide — Step by Step (Beginner Friendly)

You have already completed:
- [x] Code is committed to GitHub
- [x] Production build passes

Now follow these steps to deploy:

---

## Step 1: Get Your Supabase Credentials

1. Go to [supabase.com](https://supabase.com) and log in
2. Open your existing project
3. Go to **Settings → API**
4. Copy these two values:
   - **Project URL** (looks like `https://xxxxxx.supabase.co`)
   - **anon public** key (long string starting with `eyJ...`)
5. Go to **Settings → API** and copy the **service_role** key (keep this secret!)

## Step 2: Apply Database Migrations

1. In Supabase Dashboard, go to **SQL Editor**
2. Copy and paste the contents of each migration file, one at a time, in this order:
   - `supabase/migrations/20260828000000_initial_schema.sql`
   - `supabase/migrations/20260831000000_membership_schema.sql`
   - `supabase/migrations/20260831000001_settings_payment_numbers.sql`
   - `supabase/migrations/20260904000000_event_materials_storage_hardening.sql`
3. Click **Run** for each file

## Step 3: Create Storage Buckets

1. In Supabase Dashboard, go to **Storage**
2. Click **New Bucket** and create these three buckets:
   - `event-images` (Public bucket)
   - `event-materials` (Private bucket)
   - `profile-images` (Private bucket)

## Step 4: Deploy to Vercel

Run this command in your terminal:

```bash
vercel
```

Follow the prompts:
- **Set up and deploy?** → Yes
- **Which scope?** → Select your account
- **Link to existing project?** → No (create new)
- **Project name:** `ikss`
- **Directory:** `./` (current directory)
- **Override settings?** → No

After deployment, Vercel will give you a URL like `https://ikss-xxx.vercel.app`

## Step 5: Add Environment Variables to Vercel

1. Go to [vercel.com](https://vercel.com) and log in
2. Open your IKSS project
3. Go to **Settings → Environment Variables**
4. Add these variables (one at a time):

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL from Step 1 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key from Step 1 |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service_role key from Step 1 |
| `QURAN_API_KEY` | (Skip if you don't have one) |

5. Click **Redeploy** after adding all variables

## Step 6: Configure Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Go to **APIs & Services → Credentials**
3. Find your OAuth 2.0 Client ID and click it
4. Under **Authorized redirect URIs**, click **Add URI**
5. Add: `https://ikss-xxx.vercel.app/auth/callback` (use your actual Vercel URL)
6. Click **Save**

7. In Supabase Dashboard, go to **Authentication → URL Configuration**
8. Set **Site URL** to: `https://ikss-xxx.vercel.app`
9. Add **Redirect URL**: `https://ikss-xxx.vercel.app/auth/callback`
10. Click **Save**

## Step 7: Test Your Deployment

1. Visit your Vercel URL
2. Try signing in with Google
3. Check that the homepage loads
4. Try the membership application flow

---

## Quick Commands Reference

```bash
# Login to Vercel (first time only)
vercel login

# Deploy to production
vercel --prod

# Check deployment status
vercel ls
```

---

## If Something Goes Wrong

- **Build fails:** Run `npm run build` locally to see errors
- **Login doesn't work:** Check Google OAuth redirect URLs match your Vercel URL
- **Database errors:** Make sure all 4 migration files were run in Supabase SQL Editor
- **Environment variables not working:** Redeploy after adding variables in Vercel dashboard
