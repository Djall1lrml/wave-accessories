# Wave Accessories

Retro gaming e-commerce for Algeria: Next.js (App Router) + Supabase.

## Setup

1. Run the SQL files in the Supabase SQL editor, in this order:
   - `01_schema.sql` (your existing schema from the first step)
   - `supabase/02_wilayas_seed.sql`
   - `supabase/03_storage.sql`
2. Create an admin user in Supabase Auth, then run:
   `insert into public.admins (user_id) values ('<uuid>');`
3. Copy `.env.example` to `.env.local` and fill in your project URL and anon key.
4. `npm install` then `npm run dev`.

## Assets to add

- `public/images/logo.png`: the official Wave Accessories logo (keep its original aspect ratio).
- `public/images/retro-bg.jpg`: the retro gaming illustration used as the landing background.

## Category slugs

The navigation links `/shop?category=watches` and `/shop?category=jewelry`. Create categories with these slugs
(the slug is generated from the English name: "Consoles" becomes `consoles`, "Accessories" becomes `accessories`).

## Route layout

- `app/(store)/`: storefront, with navbar and footer.
- `app/admin/login`: admin sign-in.
- `app/admin/(panel)/`: admin area, guarded by `is_admin()` in the layout and by RLS.

## Notes

- Delivery fees are empty until entered in Delivery & Wilaya Management. Checkout only lists enabled wilayas.
- Orders snapshot the delivery fee and product prices at placement time.
- Deleting a category that still has products is blocked by the database and reported in the admin.
