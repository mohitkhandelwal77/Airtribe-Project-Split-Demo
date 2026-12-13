# Hisaab Barabar (concept: "Split with Friends"): PRD

## 0. Name, tagline and feel
- **Name:** Hisaab Barabar (other options: Scene Settle, Bill Bhai, Dosti Ka Hisaab). **Tagline:** "Dosti pakki, kharcha apna apna."
- **Promise:** 6 friends, everyone paid their share, nobody feels they paid more, no cracks in the friendship.
- **Feel:** playful, like a friends' group chat, not a bank app. Cream and purple, bold outlines, bouncy buttons, confetti when settled. All app text is casual English (look and rules: design/DESIGN.md).

## 1. Problem statement
6 or 7 friends go on a trip and everyone pays for something. Later nobody remembers who spent what, and the quiet feeling "I paid more" strains the friendship. The money is rarely the problem; the **doubt** is. People also have different friends for different occasions (a Mussoorie trip, a bachelorette party, an office outing) and want a separate group for each. Splitwise does the maths but feels like a finance tool, and now has ads and free-use limits. We want a fun, fast alternative: one group per occasion, join by link, add expenses, see who owes whom, settle on UPI.

## 2. Target users
- Friend groups of 3 to 10 people in India (trips, parties, flats, outings), amounts in rupees.
- Phone-only users. They will join from a WhatsApp, Instagram or email link, and sign in with their Google account (free, no SMS cost).

## 3. User personas
| Persona | Who | Wants |
|---|---|---|
| **Riya, the organiser (26)** | Plans trips, pays for most bookings | Create a group per occasion and invite friends in a minute |
| **Aman, the casual friend (25)** | Pays for the odd meal or cab | Join from a link, add an expense in a few taps, pay back on UPI |
| **Neha, the careful one (28)** | Hates being short-changed | A clear balance, a budget she can watch, numbers she can trust |

## 4. User journey
1. **Sign in:** with Google (one tap, no password, no code).
2. **Create a group:** name, type (Trip, Party, Office, Home, Other), optional budget.
3. **Invite:** share a link on WhatsApp, Instagram or email, show a QR code, or add a friend by name or email.
4. **Join:** a friend opens the link, logs in and lands in the group (or confirms "Is this you?").
5. **Add expenses:** what, who paid, amount in ₹, who shares (equally).
6. **Check:** balances, total spent, budget left.
7. **Settle up:** fewest payments, pay on UPI, receiver confirms, confetti.

## 5. Key pain points
- Nobody remembers who paid for what, so doubt builds.
- Sign-ups and passwords just to split a bill.
- One mixed list for every set of friends.
- Hidden balances; too many small payments to settle.
- Overspending noticed too late.
- Typing amounts on a phone.

## 6. Success metrics (targets are guesses to test)
| Metric | Target |
|---|---|
| Add one expense | under 30 seconds |
| Sign in with Google | under 15 seconds, 90% succeed |
| Invited friends who join from the link | at least 70% |
| Groups with 3 or more expenses | at least 60% |
| Settle-up list correct (balances reach zero) | 100% |
| Groups that set a budget | at least 40% |

## 7. MVP scope (built in phases)
**Phase 1, core:** groups, friends, expenses (equal split, whole rupees), balances, simplest "who pays whom", settled-state confetti. Saved in this browser only.
**Phase 2, online:** trips shared by link across phones, optional Google sign-in (your trips follow you to any phone), invite link and QR, "Is this you?" claim, Activity.
**Phase 3, extras:** trip budget gauge and "what if we spend more", UPI settle-up with confirmation, Account screen.
**Out for now:** unequal splits, other currencies, receipts, holding or moving money inside the app.

## 8. Assumptions
- Trips work by a private link, with no login needed. Anyone with the link can view, add and edit, so friends must trust each other. Every change is logged and deleted expenses can be restored for 30 days. Only the organiser can rename or delete the whole trip. A long random code stops guessing, but this is not real privacy (docs/API_PLAN.md).
- A member who paid for or shares an expense cannot be removed from the group.
- "Deleting" a group removes it from your own list only. Other members keep seeing it. The organiser can leave once another member takes over as organiser. A group is erased fully only when its last member leaves.
- Whole rupees only, equal split. Any extra rupee goes to the first people in the split.
- **Phase 1 data lives only in one browser.** Login, shared groups and links need online services (docs/API_PLAN.md).
- The app never holds money. UPI opens the user's own UPI app; the receiver confirms.
- We store only what is needed (Google name and email). A privacy policy is needed before launch; emails stay hidden from friends.
- Sign-in uses Google (free) instead of SMS codes, which cost money per message. Phone-number login can return later if needed.
- Groups are small (up to about 10 people).

## 9. Features
| Must-have | Nice-to-have |
|---|---|
| P1: groups, friends, expenses, balances, fewest-payments list | Edit an expense |
| P1: phone-first layout, light animation, confetti when settled | Unequal splits |
| P2: optional Google sign-in (trip list follows you, verified name) | Dark mode, sound effects |
| P2: name and colour profile | Hindi text option |
| P2: invite by link, QR or email; "Is this you?" | Spending donut by category |
| P2: groups list with owed and owe totals; Activity | Recurring expenses |
| P3: budget gauge, amount left in words, "what if we spend more" | Settle-up card for WhatsApp |
| P3: UPI settle-up with slide to pay and receiver confirmation | Notifications outside the app |

*P1, P2, P3 = Phase 1, 2, 3.*
