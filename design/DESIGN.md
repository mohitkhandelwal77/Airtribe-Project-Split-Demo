# DESIGN.md: Hisaab Barabar

All screens follow this file. It comes from your Claude design system and screens. The HTML files in `screens/` and `design-system/` are pictures of the design only. Do not copy their code into the app.

*Dosti pakki, kharcha apna apna.* All app text is plain English. Only the name and tagline are Hinglish.

## Look
- **Neo-brutal but friendly.** Cream background, ink text, 2px ink borders, hard offset shadows, big rounded corners.
- **No emoji as icons.** Use simple line icons (24px grid, 2px round strokes).
- **Phone first.** Design at 390 x 844. Side padding 20px. Everything tappable is at least 44px.
- **Navigation.** A floating dark pill bar at the bottom: Groups, Activity, Account. The active tab is a yellow pill with its label.

## Colours
| Name | Code | Use |
|---|---|---|
| Cream | #FFF6E5 | Background of every screen |
| White | #FFFFFF | Cards, inputs, sheets |
| Ink | #1F1A2E | Text, borders, shadows |
| Muted | #5A5470 | Hints and secondary text |
| Purple | #6C4DFF | Brand, hero cards, switches. White text only |
| Lilac / soft lilac | #C9B8FF / #E9E3FF | Chips, icon tiles, quiet panels |
| Pink | #FF5C8A | The one main button per screen. **Ink text, never white** |
| Yellow | #FFD23F | Highlights, secondary button, active tab |
| Mint / soft mint | #7DE0B5 / #D7F5E6 | Good news, on track |
| Sky | #5CC8FF | Fourth category colour |
| Owed (green) | #0B7A4B | Money you will receive |
| Owe (red) | #C42137 | Money you must pay |
| Warning soft | #FFE9B0 | "Watch" state |

Rules: green and red are for money only. Always say it in words too ("You owe Riya ₹640"), never colour alone.

## Type
System font Trebuchet MS (then Segoe UI). Nothing under 11px.
| Style | Size / line | Weight | Use |
|---|---|---|---|
| Display | 40 / 42 | 900 | Big money numbers, welcome title |
| Title | 26 / 29 | 900 | Screen titles |
| Heading | 17 / 22 | 900 | Card headings |
| Body | 15 / 22 | 700 | Rows, inputs, buttons |
| Small | 13 / 18 | 700 | Hints |
| Tiny | 11 / 14 | 800 | Chips and captions |

## Space, corners, shadows
- Space: 4, 8, 12, 16 (card padding), 20 (screen sides), 24, and 44 (tap size).
- Corners: 10 (chips), 14 (buttons, inputs), 20 (cards), 26 (hero cards, sheets), pill.
- Shadows (hard, no blur): 3px (buttons), 4px (cards), 5px (hero cards), all in ink.

## Words
- Buttons are verbs: "Add expense", "Settle up", "Get code", "Share on WhatsApp".
- Say who owes whom: "You owe Riya ₹640", "Aman gets back ₹2,080".
- Rupees in Indian grouping: ₹1,00,000 (last three digits, then pairs). Whole rupees only.
- Errors are calm and specific: "That code is not right. Try again."

## Motion (CSS only)
- Never linear. Default fast start, soft stop. Springs (small overshoot) for anything touched.
- Timing: press 90ms, hover 160ms, menus 240ms, sheets 320ms, screens 420ms. Lists stagger by 40ms, five items at most.
- Press: moves 2px and the shadow shrinks. Hover: lifts 2px.
- Welcome screen: purple blobs merge, then the logo, title and login form appear one by one.
- All motion switches off when the phone asks for reduced motion.

## Components
- **Button:** pink = main (one per screen), yellow = secondary, white with ink border = quiet.
- **Switch:** 64 x 36 track; off is soft lilac, on is mint; always with a visible label.
- **Toast:** dark pill at the bottom with one short line and Undo; stays about 2.4 seconds.
- **Budget gauge:** half-circle dial. Mint to 75%, yellow to 100%, pink over. Always show "left of ₹50,000" or "over the budget" in words plus a status chip.
- **Also in the design:** count-up balances, sliding segmented control, balance bars, spending donut, slide-to-pay with confetti.

## Screens (files in `screens/`)
| File | What it shows |
|---|---|
| create-trip | Group name, what it is for (Trip, Party, Office, Home, Other), optional budget with quick amounts, "Create and invite friends" |
| trip-home | Group name and member count, total spent, per-person amount, "You owe" with Settle up, budget card, tabs for Expenses and Balances, tap an expense to see the split |
| add-expense | Big amount with number keypad, what it was for, category chips, split mode, tap friends to include, "Save expense", then a Saved screen with confetti |
| settle-up | You pay Riya with minus and plus, "Pay the full" shortcut, pay-with choices, UPI ID with copy, slide to pay, "Request sent" |
| empty | "Namaste, Aman", "Start with one group", "Create a group", note that invite links join straight away |

## Login and online screens (from your design link; in the PRD as Phase 2 and 3)
| Screen | What it shows |
|---|---|
| Splash | Purple blobs merge, then the logo, title and login form appear |
| Sign in (built) | "Sign in with Google. No password and no code to type.", Google button, "Skip for now", note that groups stay on this device. Replaces the three screens below, which are kept only as a record |
| Phone (not used now) | "Your mobile number", +91 field, keypad, "We text you a 6-digit code. No password to remember.", "You join Mussoorie Trip after this" when opened from a link, Terms and Privacy line, "Send me a code" |
| Code | Six boxes, "Wrong number?", "Send again in 0:24", "Get the code on WhatsApp instead" |
| Profile | "What should friends call you?", name, pick a colour (8 choices). Number stays hidden |
| Groups | "Namaste, Aman", overall you are owed or you owe, "Needs your attention", list of groups |
| Invite | QR code, invite link, message preview, add by mobile and name |
| Claim | "Is this you?" when a friend was added using your number |
| Activity | Payment confirmations, e.g. "Meera says she paid you ₹500" with "Yes, I got it" and "Not yet" |
| Budget | Gauge, spent and left, "What if we spend more?", where the money is going |
| Account | Name, number, UPI ID, small stats |

**Phases:** Phase 1 (core) uses the five screens in `screens/`. Login, Groups, Invite, Claim and Activity are Phase 2. Budget, UPI settle-up and Account are Phase 3. See docs/PRD.md, docs/BUILD_PLAN.md and docs/API_PLAN.md.

## Replaces earlier drawings
`wireframes.html`, `login-screen.html` and `style-guide.md` came before this design system. Where they differ, this file wins (for example, pink buttons use ink text, and green and red are the darker codes above).
