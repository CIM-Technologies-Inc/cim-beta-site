# Setup for the Vercel deployer (invitation-only site)

The site is static pages plus a small gate: `middleware.js` runs before EVERY request and lets a visitor through
only with a valid invite session and an accepted agreement. Nothing else needs a framework or a build step.

## 1. Vercel project
- Import this repo. Framework Preset **Other**. Leave root directory, build command and output directory empty.
- Vercel installs the one dependency (`@vercel/functions`) from `package.json` automatically.
- Plan: the free **Hobby** plan is for personal, non-commercial use. A company beta site should be on **Pro** (or another
  suitable plan). The code works the same on any plan, so this is a licensing decision, not a technical one.

## 2. Environment variables (Project Settings > Environment Variables, Production AND Preview)
| Name | Value |
|---|---|
| `ACCESS_SECRET` | A long random string (32+ characters). Signs the session cookies. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
| `INVITES` | JSON of invite codes (see section 4). |
| `SUPABASE_URL` | Project URL, for example `https://xxxx.supabase.co` |
| `SUPABASE_SERVICE_KEY` | The **service role** key. Server side only. Never put it in a page or commit it. |

Do not set `ALLOW_UNRECORDED_ACCEPTANCE` in production (testing only). Without Supabase configured, acceptance FAILS CLOSED:
nobody gets past the agreement page, by design, so there is always a record.

## 3. Create the acceptance table (once)
Run `supabase/beta_nda_acceptances.sql` in the Supabase SQL editor. It enables row level security with no public
policies, so only the server (service key) can read or write it. Each acceptance stores: company, signer name,
position, email, agreement version, time, IP and browser.

## 4. Inviting a company
```
node tools/make-invite.mjs "Acme Builders Corp" 2027-01-31
```
It prints a new code and the JSON entry. Add the entry to `INVITES`, for example:
```
{"CIM-XXXX-XXXX-XXXX-XXXX":{"company":"Acme Builders Corp","expires":"2027-01-31"}}
```
Then redeploy (env var changes apply to new deployments). Send the company the code and the site address.
- **Revoke:** delete that entry from `INVITES` and redeploy. Existing sessions for that code stop working.
- **Expiry:** the optional `expires` date ends access automatically.
- Codes are never stored in the cookie and are compared by hash.

## 5. Check the Preview deployment before going live
1. Open the preview URL. You should land on `/login`. `/manual`, `/index.html` and `/assets/room.png` must redirect to `/login`.
2. Enter a valid code. You should land on the agreement page. Scroll it, tick both boxes, fill your details, accept.
3. You should reach the pitch page with a "Prepared for <company>" bar and a faint watermark. `/manual` should work.
4. Check a row appeared in `beta_nda_acceptances`.
5. **Verify the pass-through works on Vercel** (this cannot be tested off Vercel): step 3 loading pages proves it. If every page
   shows a blank or error after login, tell Red; the `next()` fallback in `middleware.js` may need adjusting.
6. Remove the invite from `INVITES`, redeploy, and confirm the old session is cut off.

## 6. Changing the agreement
Edit `legal/content.mjs`, bump `VERSION`, then run `node _src/build_legal.mjs` (regenerates `accept.html`, `terms.html`).
Everyone is asked to accept the new version at their next visit. The Word version: `node _src/build_docx.mjs` (needs `npm i docx`).

## 7. Local checks
`node tools/test-gate.mjs` runs 28 checks of the gate logic with no network.
`python _src/build.py` regenerates `manual.html` from `_src/content.py`.
