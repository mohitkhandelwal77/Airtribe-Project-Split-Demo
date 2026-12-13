# API plan (the online side)

Phase 1 needs none of this. Phases 2 and 3 need a small online service, because a phone cannot check a login code or share data with other phones by itself.

## What the online side must do
| Need | Used for | Phase |
|---|---|---|
| Send and check a 6-digit code (SMS, and WhatsApp as the backup) | Login | 2 |
| Store users (mobile, name, colour) | Login, profile | 2 |
| Store groups, members, expenses | Groups shared across phones | 2 |
| Create invite links and QR codes (e.g. hisaabbarabar.app/j/7k2m), switch a link off | Invites | 2 |
| Match a mobile number to a person who was added earlier | "Is this you?" claim | 2 |
| Payment confirmations and a feed of them | Activity | 2 |
| Store budget per group | Budget gauge | 3 |
| Open the user's UPI app with amount and UPI ID filled in; record "paid" and "confirmed" | UPI settle-up | 3 |

## Rules
- **Secrets stay out of files.** SMS, WhatsApp and database keys live in the hosting service's private settings, never in the project, never in CLAUDE.md (see CLAUDE.md rules).
- **Code limits:** codes expire in a few minutes, a number can ask for only a few codes an hour (stops misuse and cost).
- **Privacy:** keep only what is needed. A friend's mobile number is hidden from other members. Terms and a privacy policy are shown at login.
- **Who can do what:** only group members can read or add expenses. Only the receiver can confirm a payment.
- **Money:** the app never moves money; it only records who says they paid and who confirmed.
- **Simple stack idea (to decide at Phase 2):** a hosted database with built-in login by mobile code, so we write little server code. This breaks the "nothing to install" rule only for Phase 2 onwards, so it needs your OK first.

## Decisions needed before Phase 2
1. Which service sends the codes (cost per code matters at scale).
2. Real domain name for invite links.
3. Whether the WhatsApp code option is in the first online release.
