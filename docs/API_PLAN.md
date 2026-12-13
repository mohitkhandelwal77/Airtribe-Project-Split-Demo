# API plan (the online side)

Phase 1 needs none of this. Phases 2 and 3 need a small online service, because a phone cannot properly check who someone is, or share data with other phones, by itself.

## What the online side must do
| Need | Used for | Phase |
|---|---|---|
| Check the Google sign-in on a server (free; replaces SMS codes) | Login | 2 |
| Store users (Google id, name, email) | Login, profile | 2 |
| Store groups, members, expenses | Groups shared across phones | 2 |
| Create invite links and QR codes (e.g. hisaabbarabar.app/j/7k2m), switch a link off | Invites | 2 |
| Match a Google email to a person who was added earlier | "Is this you?" claim | 2 |
| Payment confirmations and a feed of them | Activity | 2 |
| Store budget per group | Budget gauge | 3 |
| Open the user's UPI app with amount and UPI ID filled in; record "paid" and "confirmed" | UPI settle-up | 3 |

## Rules
- **Secrets stay out of files.** Google client secret and database keys live in the hosting service's private settings, never in the project, never in CLAUDE.md (see CLAUDE.md rules).
- **Sign-in today (demo level):** the app reads the name and email from Google in the browser and does not check Google's signature. That is fine for showing the app, not for protecting data. Phase 2 moves the check to a server.
- **Privacy:** keep only what is needed. A friend's email is hidden from other members. Terms and a privacy policy are linked at sign-in.
- **Who can do what:** only group members can read or add expenses. Only the receiver can confirm a payment.
- **Money:** the app never moves money; it only records who says they paid and who confirmed.
- **Simple stack idea (to decide at Phase 2):** a hosted database with built-in Google login (Supabase has a free plan and both), so we write little server code. This breaks the "nothing to install" rule only for Phase 2 onwards, so it needs your OK first.

## Decisions needed before Phase 2
1. Confirm Supabase (or another free service) for the database and Google login.
2. Real domain name for invite links.
3. Whether phone-number login is ever needed (it costs per SMS).
