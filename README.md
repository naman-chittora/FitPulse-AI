# FitPulse AI

Learn full-stack development by following a workout from a click to a saved record. You can complete lessons 1–4 with no accounts or keys. Use invented data while learning.

## 1. Start on your laptop

Install [Node.js 24 LTS](https://nodejs.org/) and [VS Code](https://code.visualstudio.com/). Extract the ZIP. In VS Code, choose **File → Open Folder** and select the folder that contains `package.json`. Open **Terminal → New Terminal**.

```powershell
node --version
npm.cmd ci
npm.cmd run dev
```

Use `npm` in place of `npm.cmd` on macOS or Linux. The first command checks Node. The second installs the exact dependency versions recorded in the lockfile. The last starts a development server. Leave it running and open [localhost on port 3000](http://localhost:3000), or the address the terminal prints. Press Ctrl+C to stop it.

**First experiment** — click Chest to clear the selection. Search for “chest exercises with dumbbells for beginners”. You should see Dumbbell Bench Press and Dumbbell Fly. Open Dumbbell Fly, tap the heart, add it to a workout called Practice day, then log 3 sets of 10 at 6 kg. Refresh and open Progress. Try changing the chart metric to Total reps. You should see 30.

The separate hosted practice preview runs in the browser. Do the Network lessons using this Next.js project. Guest data belongs to a browser and site address, so each address starts with a separate history.

## 2. Follow one click in React

Open `app/page.tsx`. It loads the FitPulse component. The root layout supplies global styles, document language and the title. Next.js generates initial HTML, then React attaches the event handlers in the browser. This last step is called hydration.

| File | Look for | What to try |
| --- | --- | --- |
| `components/MuscleMap.tsx` | `group(name)` | Click a muscle. Each SVG shape passes a name to the parent. |
| `components/Explorer.tsx` | `useState` and `filtered` | Change the default from Chest to Biceps. Reload to reset the initial state. |
| `lib/exercises.json` | ID 228 | Edit a cue for Dumbbell Fly and reopen it. Keep the ID stable. |
| `lib/training.ts` | `matches` | Add a synonym and a test. This parser uses words and tags, so no paid search request occurs. |
| `app/globals.css` | `--lime` and `--color-lime` | Change both accent values and watch the browser update. |
| `components/ui/button.tsx` | `buttonVariants` | See how a local shadcn-style component maps props to Tailwind classes. |

**Check yourself** — why does a muscle click feel instant? The browser already has 53 exercise records. A state update causes React to filter that list and render matching cards. The browser may request more images, but there is no database lookup per click.

## 3. Observe a real backend request

Press F12 in Chrome, open **Network**, choose **Fetch/XHR** and clear the list. Open **Workouts → Generate plan** and generate a three-day week. Select the `plan` request.

1. **Payload** shows the goal, level, equipment, injury filter and days. In `components/Assistant.tsx`, the planner leaves age and weight out.
2. **Headers** shows POST and the path `/api/plan`. The helper in `lib/cloud.ts` sends JSON from the browser.
3. **Server** — Next.js runs `app/api/plan/route.ts`. It validates the body, tries the optional ranking service, and calls `makePlan`. The function in `lib/training.ts` selects allowed exercises for each day.
4. **Response** contains a plan of exercise IDs and a source label. React looks up the names and renders the plan. Click **Save as workouts** to persist it.

Try calling that route without React. In a second PowerShell terminal, run the following while the first terminal is still running.

```powershell
$plan = @{
  goal = 'Build muscle'
  days = 3
  equipment = 'Dumbbells'
  level = 'Beginner'
  injury = 'None'
}
Invoke-RestMethod -Method Post -Uri 'http://localhost:3000/api/plan' -ContentType 'application/json' -Body ($plan | ConvertTo-Json) | ConvertTo-Json -Depth 5
```

Change days to 9 and run both commands again. HTTP 400 means the server rejected invalid input. A browser dropdown alone could never protect this route. Repeat the Network experiment with the coach for `/api/coach`. Each message is independent.

## 4. Find where a workout goes

In Chrome, open **Application → Local Storage → your localhost address**. Select `fitpulse-guest-v1`. Look for exercise ID 228 in the favorites array, a routine and a log.

- `components/Workouts.tsx` builds a log from the form. A row stores sets with the same weight and reps. Enter separate rows for different loads.
- `components/FitPulse.tsx` merges the log with the current data and sorts by date.
- `lib/cloud.ts` updates React state and writes JSON to localStorage for guests. Clearing browser data removes those guest records.
- `progression` compares two recent entries for the selected exercise. Try adding a record for yesterday with the same load and reps. Read the hint, then inspect the condition that changed it.

**Mini assignment** — add a Volume (kg) option to the chart. Compute sets × reps × kg for each row. The practice entry should produce 180. Decide how to label bodyweight exercise volume when the recorded external load is zero.

## 5. Deploy your first version

Read [DEPLOY.md](DEPLOY.md). It takes you from a working local app through GitHub, Vercel, optional Supabase Auth and PostgreSQL, and finally Gemini. Deploy in guest mode first. A green deployment plus a working POST request gives you a baseline before introducing accounts.

## Scope and credits

The source uses Next.js App Router, TypeScript, Tailwind CSS, a local shadcn-style Button and Radix Dialog, Supabase JS and server-side Gemini REST calls. The two-frame GIFs are pose references. Bundled media in `public/moves` keeps the first deployment simple. No S3 bucket, Cloudinary account or upload handling is needed.

This is a learning project. Plans are templates, search uses rules, and coaching has no long-term conversational memory. Injury choices are coarse exclusions. An exercise still appearing does not establish safety. Stop a painful movement and consult a qualified clinician. The knee warning references [NHS knee pain guidance](https://www.nhs.uk/symptoms/knee-pain/).

- Exercise images and underlying records come from [Free Exercise DB](https://github.com/yuhonas/free-exercise-db). See EXERCISES-LICENSE.txt. Titles, group labels, difficulty, coaching cues and demos are adapted for this app.
- SVG paths are adapted from [react-native-body-highlighter](https://www.npmjs.com/package/react-native-body-highlighter) 3.2.0. See ANATOMY-LICENSE.txt.
- Manrope and Inter are included under their bundled font licenses. Icons come from [Lucide](https://lucide.dev/).
