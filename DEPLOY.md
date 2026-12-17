# Deploy FitPulse AI from Windows

Work through one section at a time. Use the included Next.js project for all steps. You can deploy the guest version with no environment variables.

## A. Check a production build

Stop the development server with Ctrl+C, then run these commands in the VS Code terminal inside the folder with package.json.

```powershell
npm.cmd run check
npm.cmd test
npm.cmd run build
npm.cmd start
```

TypeScript catches inconsistent types. Tests exercise search, plan filtering, API validation, progression and a simulated Gemini response. Next compiles the project into .next. In the build summary, the circle beside / means the page was pre-rendered. The function symbol beside /api/plan and /api/coach means the server runs code for each request. Open the local URL, generate a plan and look at the Network response. Stop the server after testing.

## B. Put source control between your laptop and deployment

1. Install [Git](https://git-scm.com/downloads) if needed. Create an [empty GitHub repository](https://github.com/new) named fitpulse-ai. A private repository is fine. Leave GitHub's README, license and .gitignore options empty.
2. Replace YOUR-USERNAME below with the owner shown on GitHub. Run the first block in the project folder.

```powershell
git init
git add .
git status --short
```

Check that .env.example is present and .env.local, .next and node_modules are absent. Never commit a real key. If Git asks for your name and email, follow its prompt with your own GitHub details.

```powershell
git commit -m "Build FitPulse exercise explorer and workout log"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/fitpulse-ai.git
git push -u origin main
```

Git records a snapshot locally when you commit. Push uploads that snapshot to GitHub. The source repository alone does not run the API routes.

## C. Connect Vercel

1. Open [Vercel New Project](https://vercel.com/new). Connect GitHub, grant access to the repository, and import it. Pick the folder containing package.json as the root. Leave the Next.js preset and its build defaults in place. Use Node 24 if selecting a runtime. Leave the Output Directory override off.
2. Deploy without environment variables. Follow the build log through dependency installation, compilation and route output. Open the assigned HTTPS address. Save it for Supabase.
3. Check the home page, a GIF and POST /api/plan in browser DevTools. Look for status 200 and the Rule-based source. A label ending in “on device” means the fallback ran in the browser. Inspect the request for an error. A 405 when you open the route directly in the address bar is expected because that sends GET.
4. Visit the deployment's runtime logs when an API request fails. Build logs explain errors that happened before your app went live. Runtime logs explain errors while it was serving requests. Never log tokens, passwords, injury details or chat text.

**One safe change** — create a branch with `git switch -c learn-heading`. Edit the heading in components/FitPulse.tsx. Run tests, then use the commands below.

```powershell
git add components/FitPulse.tsx
git commit -m "Try a shorter explorer heading"
git push -u origin learn-heading
```

Open the preview URL from Vercel. Under normal Git integration settings your production address still serves main. Merge the pull request on GitHub when ready. Run `git switch main` followed by `git pull` locally. For a bad release, revert its commit on GitHub or restore the previous working deployment in Vercel. Restoring application code does not undo database changes.

## D. Add Supabase Auth and PostgreSQL

1. Create a [Supabase project](https://supabase.com/dashboard) and keep the database password private. Open SQL Editor, paste the contents of supabase.sql and run once. Inspect the empty training table. Check that email and password authentication is enabled.
2. Under Authentication URL Configuration set Site URL to your production HTTPS address. Allow that address and http://localhost:3000 for redirects. Email confirmation may return you to your Site URL. You can sign in locally after confirming.
3. From project connection settings copy the project URL and the **publishable** key. Never use a secret key or service role key in this app.
4. Run `Copy-Item .env.example .env.local` once in PowerShell. In VS Code set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local. Restart the dev server. Open the profile icon, select Create account, sign up with a test address you control, confirm the email if requested, and sign in.
5. Favorite an exercise. Wait for Saving to disappear. Inspect training in the Supabase Table Editor. One row has your user UUID, a revision and a JSON payload. Refresh and sign in on a second browser to verify persistence. Sign out and the original guest history reappears. Guest data never silently joins your cloud account.
6. In Vercel project settings add the same two names and values to Production environment variables. Redeploy. For isolated previews, use a separate development Supabase project or leave the preview variables unset. Test the production address in a fresh browser.

**Why can the browser have these keys?** The publishable key identifies the project. Supabase Auth issues a user session. The database evaluates row-level security for that session. The SQL policy requires auth.uid() to equal user_id for reads and writes. A second account should see an empty history. Test that with fictional records.

The revision is a simple safeguard against two tabs overwriting each other. Each save updates only the expected revision. After a conflict, reload and reapply your change. This demo rewrites one JSON document on every save. For a larger app, split logs, routines and favorites into related tables with their own policies, migrations and indexes.

## E. Enable Gemini last

1. Create a key in [Google AI Studio](https://aistudio.google.com/apikey). Check the provider's data terms, usage limits and pricing before enabling calls. Use test prompts and configure limits appropriate for your project.
2. Put GEMINI_API_KEY in .env.local. Check GEMINI_MODEL against the models available to your account with generateContent and JSON support. The supplied value is configurable.
3. With Supabase enabled, copy your signed-in user's UUID from Authentication → Users into GEMINI_ALLOWED_USER_IDS. Separate multiple allowed UUIDs with commas. The server verifies the bearer token before matching this list. Production always requires an authenticated, listed user to spend Gemini quota. Local development without Supabase allows a developer with a key to test directly. Keep that server private.
4. Restart locally. Ask “Replace barbell bench press” or generate a plan. Look for Gemini or Gemini + rules. If you see Library guide or Rule-based, check the key, model access, UUID, signed-in session and quota. Pain-related messages matched by the safety filter always use the fixed response. The planner still enforces its exercise ID list.
5. Set the three server-only variables in Vercel Production and redeploy. Keep those values out of NEXT_PUBLIC_ variables. At build time Next.js places public values in browser code. In contrast, the server reads the Gemini key inside lib/gemini.ts. The browser sends your question and training preferences to the app. When Gemini runs, it receives the question or ranking request, goal, level, days and filtered exercise choices. Avoid personal information.

Before inviting real users, add durable per-user rate limits, privacy and deletion controls, stronger data validation and a professional review of exercise advice. Check available deployment protections before sharing a URL. A private Git repository does not determine who can visit a deployment.

## Debug by symptom

| Symptom | First check |
| --- | --- |
| npm not recognized | Reopen VS Code after installing Node. Check node --version and npm.cmd --version. |
| package.json missing | Open the extracted project folder, not its parent. |
| Cloud sign-in missing | Both public variables must be set before the build. Restart or redeploy. |
| Empty history | Check site address, browser profile and whether you are signed in. |
| Cloud save failed | Inspect the failed request in Network, then check the SQL policy, table and revision. |
| No plan API call | Use the local or Vercel app. The separate practice preview runs its rules in the browser. |
| Local works but build fails | Run npm.cmd ci then npm.cmd run build. Check the first error and the case of imported filenames. |

## Official references

[Next.js environment variables](https://nextjs.org/docs/app/guides/environment-variables) · [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs) · [Git deployments](https://vercel.com/docs/git) · [Vercel variables](https://vercel.com/docs/environment-variables) · [Supabase Auth](https://supabase.com/docs/guides/auth/passwords) · [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) · [Row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Gemini models](https://ai.google.dev/gemini-api/docs/models)
