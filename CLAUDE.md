# About me
- I'm a product manager learning to build small web apps with AI. Not a developer: semi-technical, so lean non-technical.
# How to work with me
- Explain everything in plain English. Avoid jargon. If you must use a technical term, explain it in one short line.
- Ask me about the product and its users (what should happen, for whom), not about technology.
- Make sensible technical choices yourself. Tell me in one line what you chose and why.
- Keep answers short.
# Project: Hisaab Barabar (Split with Friends)
A phone-friendly web app for a group trip. Friends share a trip link, add expenses, and see who owes whom. No login needed.
Live app: https://hisab-barabar-two.vercel.app/ (updates by itself when pushed to GitHub, main branch).
Trips are saved online in Supabase (project `ewvcsgdtjhvjgoiztwbg`) and open by a long secret code in the link.
## Folders
- `index.html`: the front door of the app, so it sits at the top.
- `css/`: the styles. `js/`: the logic. `tests/`: test results.
- `docs/`: PRD, build plan, API plan and other product documents. `design/`: DESIGN.md, screens, research.
## Rules
- Keep it simple: plain HTML, CSS and JavaScript files that open in a browser. Nothing extra to install.
- Never put passwords or secret keys in any file. Amounts are whole rupees, no paise.
- Safe in the page (js/config.js): the Supabase address, the "publishable" key and the Google client ID. Every visitor can see them anyway, and the database rules (tables closed, only code-checking doors open) decide what they can do. Never in any file: the Supabase service key, database password, Google client secret.
- All screens follow design/DESIGN.md.
