# Laitmawroh Ramkheng Village Cooperative

A mobile-first website for a village cooperative near Shillong, Meghalaya. Visitors can explore the Wei Kyllang waterfall trail, village experiences, and small-batch products, then send a visit or product enquiry on WhatsApp. The owner workspace is at `/admin`.

The interface follows the supplied Stitch designs: warm off-white, jungle green, turquoise, gold, Fraunces display type, and DM Sans body type. It combines CSS illustrations with owner-supplied photography and video; no stock or social-media images were added.

## What is included

- Next.js App Router, TypeScript, Tailwind CSS, and responsive customer pages.
- Home, dedicated Wei Kyllang trek SEO landing page, trek and packages, experiences, village shop and product details, and village pages.
- GSAP + ScrollTrigger day-to-night scroll scene, Framer Motion trail route, and Lenis smooth scrolling. Reduced-motion and low-power devices skip the heavier effects.
- Enquiry form with validation, honeypot, a Supabase-backed per-IP rate limit, database persistence, and WhatsApp hand-off.
- Supabase Auth owner sign-in, RLS-protected editing, media uploads, product availability, enquiry status, and site settings.
- Supabase SQL migration and placeholder seed data.
- Open Graph image, LocalBusiness / TouristTrip / Product JSON-LD, sitemap, and robots rules.

## Local development

Use Node.js 20.9 or later and npm.

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Without Supabase environment variables, public pages use clearly identified sample content and the owner page shows the required setup values. Enquiries cannot be saved or handed off until Supabase and the WhatsApp number are configured.

To type-check and lint:

```powershell
npm run typecheck
npm run lint
npm run build
```

## Supabase setup

1. Create a Supabase project and open **Project Settings → API**.
2. Copy the project URL and publishable/anon key into `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Copy the `service_role` key into `SUPABASE_SERVICE_ROLE_KEY`. It is only read by the server-side enquiry route; never prefix it with `NEXT_PUBLIC_` or expose it in browser code.
4. Set `RATE_LIMIT_SECRET` to a separate random secret. For example:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

5. In **SQL Editor**, run `supabase/migrations/20261128000000_initial_schema.sql`. This creates the tables, owner-only RLS policies, public-read policies, a private enquiry rate-limit table/RPC, and the public `cooperative-media` storage bucket with a 25 MB file limit.
6. Review `supabase/seed.sql` and run it once. It contains example products, packages, route notes, and prices marked `PLACEHOLDER`; it contains no real contact number or food-certification claims. The seed uses upserts and is intended for setup, not repeated after the owner has edited content.
7. In **Authentication → Users**, create the one owner account. Disable public sign-ups in **Authentication → Settings**. Edit the owner’s **app metadata** to include:

   ```json
   { "role": "owner" }
   ```

   Do not put this role in user-editable metadata. RLS policies check the signed JWT app metadata; sign out and back in after changing the role.
8. Start the website, sign in at `/admin`, and replace every placeholder trek fact, package/product price, description, safety note, village detail, and sample image with owner-confirmed content before launch. Set the verified WhatsApp number and contact details in **Settings**.

The public browser uses the anon key and can only read published content. Public enquiry inserts and rate-limit RPC calls use the server-only service role key. Enquiries are private to the owner. Storage reads are public for published media; upload, update, and delete require an authenticated user with the owner app role.

## Environment variables

See [.env.example](./.env.example). `NEXT_PUBLIC_SITE_URL` should be the canonical production origin. WhatsApp and public contact details are managed in `site_settings` from the owner workspace; keep them empty until verified.

## Deploy to Vercel

1. Push the project to a Git provider and import it into Vercel as a Next.js project.
2. Add the same variables from `.env.example` in **Project Settings → Environment Variables**. Add the Supabase service-role key and rate-limit secret only as server environment variables; never give them the `NEXT_PUBLIC_` prefix.
3. Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS domain and add that domain to the Supabase project's allowed Auth redirect URLs.
4. Deploy. Verify `/`, `/trek`, `/experiences`, `/shop`, `/village`, `/admin`, `/sitemap.xml`, and `/robots.txt`.
5. Sign in at `/admin` and confirm that edits, enquiries, image uploads, and WhatsApp links work with the production Supabase project.

Uploaded images are compressed client-side to WebP where supported. Direct uploads accept JPEG, PNG, WebP, AVIF, MP4, or WebM, with video uploads limited to 25 MB; larger videos can be linked from YouTube or Vimeo in an experience. The hero and unfilled photo/video areas remain placeholders until the owner adds real media.

## Content and launch notes

- Sample facts, prices, contact details, and descriptions are not verified claims. Confirm all of them locally before publishing.
- No FSSAI number, phone number, or third-party image is included.
- Customers do not create accounts. V1 intentionally has no cart or online payment.
- Enquiry requests are limited to five per IP per 15 minutes. A keyed HMAC hash, rather than a raw client IP, is stored in the rate-limit table.
- Admin content changes invalidate the public page cache after a successful save.
