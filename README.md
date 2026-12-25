# Wake Pathways

The site at https://wakepathways.com. Plain HTML, CSS and one script. No framework, no database, no accounts.

- `src/data.js`: every listing.
- `src/pages.mjs`: the words and layout of every page except the listings.
- `src/app.js`, `src/site.css`: how it works and how it looks.
- `public/`: photos, fonts and icons.
- `build.mjs`: writes the whole site into `dist/`, with one page per listing, the sitemap and the not-found page.
- `vercel.json`: where old links go, and how long browsers keep files.

See it on your own computer: `npm start`, then open http://localhost:8930.

Put changes live: push to `main`. Vercel builds it and updates the site. Push to any other branch to get a test copy at its own address first.

If a listing comes down, its page shows "We can't find that page" with a search box. If another listing replaces it, add a line to `redirects` in `vercel.json` so the old link still works.

The suggest and contact forms send email through Web3Forms. The key in `src/pages.mjs` is meant to be public.

The first version of the site (Next.js and Supabase) is in this repository's history, tagged `old-site`.
