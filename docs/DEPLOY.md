# Put it live (Vercel) and turn on Google sign-in

Everything here is free. The app is plain files, so there is nothing to build.

## Part 1: Put the site on Vercel (about 3 minutes)
1. Go to vercel.com and log in (use "Continue with GitHub").
2. Click **Add New**, then **Project**.
3. Find **Airtribe-Project-Split-Demo** in the list and click **Import**. (If it is missing, click "Adjust GitHub App Permissions" and allow that repository.)
4. Leave the settings as they are: Framework Preset **Other**, Build Command empty, Output Directory empty.
5. Click **Deploy**. When it finishes you get an address like `https://airtribe-project-split-demo.vercel.app`. Copy it.
6. Open it on your phone. The app works already. Without a Google client ID it skips sign-in and opens to your groups.

From now on, every time we save changes to GitHub, Vercel updates the live site by itself.

## Part 2: Get a Google client ID (about 10 minutes, once)
1. Go to console.cloud.google.com and log in with your Google account.
2. Top bar: **Select a project**, then **New project**. Name it "Hisaab Barabar". Create it.
3. Left menu: **APIs & Services**, then **OAuth consent screen** (it may be called **Google Auth Platform**). Click **Get started** and fill in:
   - App name: Hisaab Barabar
   - Support email: your email
   - Audience: **External**
   - Contact email: your email
4. Left menu: **Credentials**, then **Create credentials**, then **OAuth client ID**.
   - Application type: **Web application**
   - Authorized JavaScript origins: click **Add URI** and add your Vercel address (from Part 1, with no slash at the end). Add a second one, `http://localhost:8080`, if you want to test on your computer.
   - Leave "Authorized redirect URIs" empty.
   - Click **Create**.
5. Copy the **Client ID**. It looks like `123456-abc.apps.googleusercontent.com`. Do not copy the client secret; we do not need it.
6. **So that anyone can sign in:** go back to the OAuth consent screen (Audience) and click **Publish app**. Until you do, only people you list as "Test users" can sign in. (Our sign-in only asks for name and email, so Google does not need to review it.)

## Part 3: Switch it on
1. Send me the Client ID, or open `js/config.js` and paste it between the quotes after `googleClientId:`.
2. Save and push to GitHub. Vercel updates the site in about a minute.
3. Open the live site: you should see the sign-in screen. Check #10 in docs/ACCEPTANCE.md by hand.

## Good to know
- The Client ID is **not a secret**. It is safe to keep in GitHub.
- Never paste a client secret, password or any key into a file in this project.
- In this version, groups are saved on each person's own phone. Showing the app to someone means they see their own empty app, not yours. Sharing between phones comes in Phase 2 (see API_PLAN.md).
- Sign-in here is for the demo. It reads the name and email from Google in the browser and does not check Google's signature on a server. That check arrives in Phase 2.
