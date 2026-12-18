# Deploy steps, in plain order (for the Vercel developer)

You need three things open: **GitHub** (this repo), **Supabase** (a project), **Vercel**.
Do the steps in this order. Nothing here needs coding. Total time: about 30 minutes.

---------------------------------------------------------------------------------------------------
## STEP 1. Supabase: create the table that records agreement acceptances
1. Go to https://supabase.com/dashboard and open the project you will use.
   (Tip: a separate small project is safer than the one that holds plugin licensing, because the key you
   create in Step 2 can read and write everything in the project it belongs to.)
2. Left menu: **SQL Editor** > **New query**.
3. Open the file `supabase/beta_nda_acceptances.sql` from this repo, copy ALL of it, paste it, click **Run**.
4. You should see "Success". Check: left menu **Table Editor** shows a table named `beta_nda_acceptances`.

## STEP 2. Supabase: get the two Supabase values
Left menu: **Project Settings** (gear icon) > **API** (newer dashboards: **API Keys**).

| Variable | Where it is | What it looks like |
|---|---|---|
| `SUPABASE_URL` | **Project URL** at the top of the API page | `https://abcdefghijkl.supabase.co` (no trailing slash needed) |
| `SUPABASE_SERVICE_KEY` | The **service_role** key (older UI: under "Project API keys"; newer UI: "Legacy API keys" tab, or the **Secret key**) | a very long text starting with `eyJ...` (service_role) or `sb_secret_...` (secret key) |

* Click **Reveal** / **Copy** on the service_role (or Secret) key. **Do NOT use the "anon" or "publishable" key.**
* Either key type works with this site. Never paste this key into GitHub, chat, email or any page. It only goes
  into Vercel's environment variables (Step 4).

## STEP 3. Make the two values that are not from Supabase
**ACCESS_SECRET** - any long random string (at least 32 characters). Red may already have sent you one. To make your own, run:
```
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```
Copy the line it prints. (Any password generator with 40+ characters also works.)

**INVITES** - the list of companies allowed in. It is ONE line of JSON. Make each entry with the helper:
```
node tools/make-invite.mjs "CIM Internal Test" 2027-01-17
```
It prints a code and the entry to use. For one company the final value looks exactly like this:
```
{"CIM-9JZG-9UQP-FZFZ-3GC3":{"company":"CIM Internal Test","expires":"2027-01-17"}}
```
For several companies, separate entries with a comma INSIDE the outer braces:
```
{"CODE-ONE":{"company":"Acme Builders","expires":"2027-03-01"},"CODE-TWO":{"company":"Beta Corp","expires":"2027-03-01"}}
```
Rules: straight double quotes only (not curly quotes), no line breaks, no comma after the last entry.
`expires` is optional. The first entry is only for you to test the preview. Remove it before real invitations go out.

## STEP 4. Vercel: create the project and paste the variables
1. https://vercel.com > **Add New** > **Project** > import the GitHub repo `CIM-Technologies-Inc/cim-beta-site`
   (if it is not listed, click "Adjust GitHub App Permissions" and allow that repo).
2. Framework Preset: **Other**. Leave Root Directory, Build Command, Output Directory and Install Command EMPTY.
3. Before clicking Deploy, open **Environment Variables** on the same screen and add these four, one at a time.
   For each: type the **Name**, paste the **Value**, keep all environments ticked (Production + Preview), click **Add**.

   | Name | Value to paste |
   |---|---|
   | `ACCESS_SECRET` | the long random string from Step 3 |
   | `INVITES` | the one-line JSON from Step 3 |
   | `SUPABASE_URL` | the Project URL from Step 2 |
   | `SUPABASE_SERVICE_KEY` | the service_role / Secret key from Step 2 |

   Do NOT add `ALLOW_UNRECORDED_ACCEPTANCE`.
4. Click **Deploy**. (Plan note: the free Hobby plan is for personal, non-commercial use. A company site should be on Pro.)

Variables can be changed later at: Project > **Settings** > **Environment Variables**. **After any change you must
Redeploy** (Project > Deployments > the latest one > "..." > **Redeploy**), because variables only apply to new deployments.

## STEP 5. Test the deployment (use the URL Vercel shows, ending in .vercel.app)
1. Open the URL. You must land on a page titled **Invitation only**. Also try `/manual` and `/assets/room.png`: both must
   send you to the login page.
2. Enter the test code from Step 3. You must see the **agreement** page. Scroll its text box to the bottom, fill in name,
   position and email, tick both boxes, click **I agree and continue**.
3. You must reach the pitch page with a bar at the bottom saying "Prepared for CIM Internal Test" and a faint watermark.
   `/manual` must open too.
4. In Supabase > Table Editor > `beta_nda_acceptances` there must be one new row.
5. Remove the test invite from `INVITES` (or let it expire), Redeploy, and confirm the old browser session is sent
   back to the login page.

## If something fails
| What you see | Most likely cause |
|---|---|
| Login says the code is not valid | `INVITES` has a typo (curly quotes, missing brace), or you did not Redeploy after editing it. Check the code is typed exactly. |
| After login, "We could not record your acceptance" | `SUPABASE_URL` or `SUPABASE_SERVICE_KEY` is wrong or missing, or Step 1 was not run. Vercel > Deployment > **Logs** shows the exact error. |
| Every page is blank or a Vercel error right after login | The middleware pass-through may need adjusting on Vercel. Open Deployment > **Logs**, copy the error and send it to Red. |
| Everything redirects to login even with a valid code | `ACCESS_SECRET` is missing or shorter than 32 characters. |
| You changed a variable and nothing changed | You must Redeploy (see Step 4). |

## Before going public
Do NOT share the site address or any invite code until Red confirms. Real invitations are made with the helper in
Step 3, one entry per company.
