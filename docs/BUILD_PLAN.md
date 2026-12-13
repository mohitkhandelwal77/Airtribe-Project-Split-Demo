# Build plan

Each step ends with something you can open and check. All screens follow design/DESIGN.md. Phase 1 uses plain HTML, CSS and JavaScript with nothing to install. Phases 2 and 3 need an online service (see API_PLAN.md).

**Status (2026-12-13):** Phase 1 is built (steps 1 to 8). All 8 checks in ACCEPTANCE.md pass; results are in tests/. In version 1 there is no "You" or profile yet (that comes with login in Phase 2), so balances are shown for every friend. Google sign-in screen added (demo level, add your client ID in js/config.js). Next: deploy to Vercel, then Phase 2.

## Phase 1: core app (this browser only)
| # | Step | You can check | Test result in |
|---|---|---|---|
| 1 | Design: DESIGN.md and the screens | Done: you approve the look | design/ |
| 2 | Page skeleton: index.html, styles using the DESIGN.md colours and type | Opens on a phone-size screen | tests/ |
| 3 | Groups and friends: create a group (Trip, Party, Office, Home, Other), add and remove friends, pick name and colour | Survives a refresh | tests/ |
| 4 | Expenses: add (what, who paid, amount in whole ₹, who shares), list, delete | Shows in the list | tests/ |
| 5 | Balances: owed in green, owe in red, always in words | Hand-checked on 3 sample groups | tests/ |
| 6 | Settle-up list: fewest "A pays B ₹X" | Everyone reaches zero | tests/ |
| 7 | Phone polish: tap sizes, number keypad, Indian ₹ format, empty states, motion that respects reduced motion | Try on a real phone | tests/ |
| 8 | Review against the PRD | Phase 1 checklist green | tests/ |

## Phase 2: online (login, sharing, invites)
| # | Step | You can check |
|---|---|---|
| 9 | Pick the online service and agree costs (API_PLAN.md decisions) | Your OK |
| 10 | Online store set up (docs/API_PLAN.md): trips by link, history, 30-day restore, organiser link | Open one trip link on two phones |
| 11 | "Share this trip" button moves a phone trip online | Expense added on one phone shows on the other |
| 12 | Optional Google sign-in checked on a server: my trips follow me, verified name | Sign in on a second phone and see the same trips |
| 13 | Groups list and Activity | Overall owed and owe numbers match |

## Phase 3: extras
| # | Step | You can check |
|---|---|---|
| 14 | Trip budget: gauge, remaining in words, "what if we spend more" | Needle and numbers match the expenses |
| 15 | UPI settle-up: pay full or part, slide to pay, receiver confirms | Balance updates after confirmation |
| 16 | Account screen and final review | PRD checklist green |

## Decisions made
- Money is whole rupees only. Extra rupees go one each to the first people in the split.
- Settle-up matches the biggest debtor with the biggest creditor, which gives the fewest payments.
- Keep all app text in one place so wording is easy to change.

- Deleting or leaving a group (your decision): it only disappears from your own list. Other members keep it. An organiser who wants to leave first hands the organiser role to another member. The group is erased only when its last member leaves.

- Removing a member who paid for, or shares, an expense is blocked, so the numbers never break (your decision).
- Only the person who added an expense, plus the organiser, can edit or delete it (your decision).

## Open questions (product)
None right now.
