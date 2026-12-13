# How I built Hisaab Barabar with AI

**Hisaab Barabar** is a phone-friendly web app where friends on a trip share one link, add expenses in whole rupees, and see who owes whom. Tagline: "Dosti pakki, kharcha apna apna."
Live: https://hisab-barabar-two.vercel.app/

I am a product manager, not a developer. I decided what to build and for whom. Claude Code wrote the files, ran the tests and set up the online parts.

## 1. AI tools used

| Tool | What it was for |
|---|---|
| Claude Code | The main builder: wrote the PRD, plan, design notes, code, tests, database setup and this document. |
| Claude design (design system and screens) | Made the look and the screen pictures. Used only as pictures and a style guide; its code was never copied. |
| Claude personal skills (`write-prd`, `ai-workflow-doc`) | Reusable instructions so the same document can be written in any project. |
| GitHub | Keeps every version of the project, with a note on each save. |
| Vercel | Puts the app on the internet and updates it by itself after each GitHub save. |
| Supabase | The online database where trips are saved, with rules about who can do what. |
| Google sign-in | An optional way to sign in, so no phone-number codes (which cost money). |
| Microsoft Edge, driven by a test script | Tested the app like a real person: real clicks and typing, one check at a time. |

## 2. The most important prompts

| # | What I asked (shortened) | What it produced |
|---|---|---|
| 1 | "Create CLAUDE.md... I'm a product manager... explain in plain English... ask about the product, not technology." | `CLAUDE.md`: the standing rules for how the AI works with me. |
| 2 | "I want to build Split with friends... create a trip, share a link, add expenses, who owes whom, no login, works on phone... Write a PRD of at most 2 pages... then propose a build plan. Don't write code yet." | `docs/PRD.md` and `docs/BUILD_PLAN.md`. |
| 3 | "Keep the concept but make it friends-style and slang-based... Hinglish... hisaab barabar, dosti pakki kharcha apna apna... the app language should be English." | The name, the tagline and the plain-English text rule. |
| 4 | "Unzip my Claude design system into design/... treat HTML screens only as pictures... write it down as design/DESIGN.md... add one line to CLAUDE.md: All screens follow design/DESIGN.md." | `design/DESIGN.md`, named screen pictures, and the design rule in `CLAUDE.md`. |
| 5 | "Build version 1 from the plan... save in the browser... Write docs/ACCEPTANCE.md: 6 to 8 checks, including the Goa example (Asha 3000, Ravi 600, so Meera pays Asha 1200 and Ravi pays Asha 600)... test in the browser like a real user so I can watch... fix what fails." | The working app, `docs/ACCEPTANCE.md`, and test results with screenshots in `tests/`. |
| 6 | "Save this to my GitHub as a new public project... leave out anything secret... note: First commit." Then "I deployed it on Vercel." | The GitHub repository and the live link. |
| 7 | "Before we touch Supabase: propose how the data should be stored online, in plain words: tables, columns, who can see, add, change or delete what. Say plainly that a secret link is not real privacy." | `docs/API_PLAN.md`, which I approved before anything was created. |
| 8 | "Create it, set up the tables and rules we agreed, switch the app to save trips online. Tell me the cost and wait for my yes. Keep anything secret out of the app." | Supabase tables and rules, `js/api.js`, the rewritten `js/app.js`, and a note in `CLAUDE.md` on what is safe in the page. |

## 3. What I changed or decided myself

- **The idea and the users:** a group trip, no login, one shared link.
- **The name and feel:** I chose the Hinglish name and tagline, and asked for the app text to be plain English.
- **Login:** I rejected mobile-number sign-up because it adds cost, and asked for Google sign-in instead. It stays optional.
- **Who can do what:** I decided the organiser can erase a whole trip; that a friend who paid for something cannot be removed ("so the numbers never break"); and that anyone with the link can edit expenses, with a history and a 30-day restore.
- **Money:** whole rupees only, no paise.
- **Process control:** I asked to see the plan and the cost, and to say yes, before anything was created online.
- **Quality bar:** I asked for tests I can watch, results saved and never overwritten, and test data cleaned up.
- **Safety:** "Leave out anything secret and my personal Claude settings."

## 4. Key trade-offs

- **Plain files over a big framework:** nothing to install and easy for me to understand, over faster building of fancy features.
- **Link only, no login:** easiest for friends to join in one tap, over real privacy. The link is a long random code, hard to guess but not a lock. The app says so.
- **Google sign-in as optional:** free and quick, over a heavier sign-in. At this stage it is demo level: it reads the name from Google but the database does not yet check it.
- **Database rules first:** the tables are fully closed and the page can only use a few named "doors" that check the trip's code. A bit more setup, but a stolen public key cannot read or change anything else.
- **Whole rupees, leftover rupee to the first people:** ₹100 between 3 is ₹34, ₹33, ₹33. Simple and fair enough, over paise.
- **Free plan:** Supabase and Vercel on free plans, so the cost is ₹0. The database is in Seoul rather than Mumbai, which is slightly slower but fine for this app.
- **Soft delete for expenses:** deleted expenses can come back for 30 days, at the cost of keeping them a while. Erasing a whole trip is a real erase.

## 5. Technical concepts used

- **Design system:** one agreed set of colours, fonts and button styles so every screen looks like the same app. *Where it shows up here:* `design/DESIGN.md` and `css/styles.css`.
- **localStorage:** a small storage box inside your browser that keeps data on that one phone. *Where it shows up here:* version 1 saved trips there; now `js/storage.js` only remembers which trips this phone has opened.
- **Git commit:** a saved snapshot of the project with a note, so you can go back. *Where it shows up here:* "First commit" and "Save trips online" in the project history.
- **GitHub repository:** the project's online home that stores all those snapshots. *Where it shows up here:* the repository `Airtribe-Project-Split-Demo`.
- **Deployment:** putting the app on the internet so anyone can open it. *Where it shows up here:* Vercel updates the live site by itself after each push to GitHub.
- **Database table:** a spreadsheet tab with fixed columns. *Where it shows up here:* `trips`, `friends`, `expenses`, `expense_shares`, `history` and `my_trips` in Supabase.
- **Row-level rules (RLS):** a switch that says no one may read or change rows unless a rule allows it. *Where it shows up here:* switched on for every table with no open rules, so tables cannot be read directly. A test checks this and sees "permission denied".
- **Database function ("door"):** a small program inside the database that checks the trip code and then does one job. *Where it shows up here:* `create_trip`, `get_trip`, `add_expense`, `delete_trip` and the others; `js/api.js` knocks on them.
- **Public key and its rules:** a key that is meant to be seen by everyone, so safety comes from the rules behind it, not from hiding it. *Where it shows up here:* the Supabase address and publishable key in `js/config.js`. The private service key is never in any file.
- **Secret key:** a password-like value that must never be in the page or in GitHub. *Where it shows up here:* the rule in `CLAUDE.md`, and a check of the files before each save.
- **API call:** the page asking the online database a question and getting an answer. *Where it shows up here:* every save and refresh of a trip.
- **Hash routing:** the part of the address after `#` decides which screen shows. *Where it shows up here:* `#/t/<trip code>/settle` opens the Settle up screen of that trip, so a link opens the right trip.
- **Acceptance check (test):** a plain sentence "when I do X, I should see Y" that is then tried for real. *Where it shows up here:* `docs/ACCEPTANCE.md` and results in `tests/`. One failed run found a real bug (erasing a trip failed), which was fixed and re-tested.
- **Sign-in (Google):** letting Google confirm who you are so the app never handles passwords. *Where it shows up here:* `js/auth.js` and the sign-in screen, switched on once a Google client ID is added.
