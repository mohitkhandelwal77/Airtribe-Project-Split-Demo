# API plan: storing data online (Phase 2)

Phase 1 saves on each phone only. Phase 2 stores trips online so one link works on every phone. Nothing is created online yet. This is the agreed plan.

## Decisions (agreed)
1. **Edit and delete:** anyone with the trip link can edit or delete an expense. Every change goes into a history, and deleted expenses can be restored for 30 days.
2. **Organiser link:** a second, private link lets only the organiser rename or delete the whole trip.
3. **Old trips:** a trip with no activity for 12 months is erased automatically.
4. **Google sign-in stays, as an optional extra.** Trips work by link with no login. Signing in adds extras (see "What Google sign-in adds").

## How access works
- Each trip has a long random code in its link (about 22 random letters and digits). Anyone with the link can see and add to that trip.
- The app asks for "the trip with code X". The database answers only for that exact code. There is no way to ask for a list of all trips or to look at another trip.
- A second code, the organiser code, is given only to the person who creates the trip.

## Plain warning: this is not real privacy
The long code stops strangers **guessing** a trip. It does not stop anyone who **has** the link. Anyone it is forwarded to, or who sees it in a chat preview, a screenshot or someone's browser history, can read everything and change it. Do not put anything sensitive in a trip. We store only names, amounts and what they were for. We never store phone numbers, passwords or card details. Signed-in people also have a Google id and email stored, and nobody else can see those.

## The tabs (tables)

**trips**
| Column | Holds |
|---|---|
| id | Internal number |
| share_code | The long random code in the shared link |
| organiser_code | Second code, only given to the creator. Nobody can read it back |
| name, type | "Goa"; Trip, Party, Office, Home or Other |
| created_at, last_activity_at | Dates, used to find trips idle for 12 months |

**friends**
| Column | Holds |
|---|---|
| id, trip_id | Which friend, which trip |
| name, colour | As typed; avatar colour |
| position | Order added. It decides who gets the leftover rupee |

**expenses**
| Column | Holds |
|---|---|
| id, trip_id | Which expense, which trip |
| description, category | "Hotel"; Stay, Food, Travel, Fun or Other |
| amount_rupees | Whole rupees, from 1 to 1,00,00,000 |
| paid_by | The friend who paid |
| added_by_name | Name typed on that phone. **Not verified** |
| added_by_user | Verified Google user, only if they were signed in |
| created_at | When it was added |
| deleted_at | When it was deleted. Restorable for 30 days, then erased for good |

**expense_shares**
| Column | Holds |
|---|---|
| expense_id, friend_id | This expense is shared with this friend |

The rupee split is worked out by the app each time, not saved, so the numbers cannot drift apart.

**history**
| Column | Holds |
|---|---|
| trip_id, at | Which trip, when |
| what_happened | "Ravi added Dinner ₹600", "Asha deleted Taxi ₹900", "Taxi restored" |
| by_name, by_user | Name typed on that phone (not verified), and the verified Google user if signed in |

**my_trips** (only for signed-in people)
| Column | Holds |
|---|---|
| user_id | The signed-in Google user |
| trip_id | A trip they opened or created |
| is_organiser | Yes if they created it |
| joined_at | When it was added to their list |

## Who can do what
| Action | Anyone with the share link | Only the organiser (organiser link, or the signed-in creator) | Nobody |
|---|---|---|---|
| See the trip, friends, expenses, history, balances | Yes | | |
| See another trip, or a list of all trips | | | Yes |
| Add a friend | Yes | | |
| Remove a friend | Yes, but blocked if they paid or share any expense | | |
| Add an expense | Yes | | |
| Edit or delete an expense | Yes (logged in history) | | |
| Restore a deleted expense (within 30 days) | Yes | | |
| Rename the trip | | Yes | |
| Delete the whole trip | | Yes | |
| Read the organiser code | | | Yes |
| See someone else's my_trips list | | | Yes |

## What Google sign-in adds (optional)
- **My trips follow you.** Your list of trips is saved to your account, so clearing your browser or switching phones does not lose it. Without sign-in the list lives only on that phone, and the link is the only way back in.
- **Verified name.** Your expenses and history entries carry your real Google name instead of a typed one.
- **Organiser is never lost.** The trip's creator, if signed in, is the organiser through their account, with no private link to keep safe.
- **Real sign-in check.** The server checks Google's signature, which fixes the "demo level" limit in today's sign-in.
- Signing in never limits what link holders can do. They can still view and add without an account.

## Limits the database enforces
- Up to 20 friends and 500 expenses per trip.
- Names up to 20 letters, descriptions up to 40 letters.
- Whole rupees only, 1 up to 1,00,00,000.
- A friend who paid or shares an expense cannot be removed.
- Too many requests in a short time are slowed down, so a leaked link cannot be used to flood a trip.

## Housekeeping
- Trips idle for 12 months are erased, with their friends, expenses and history.
- Deleted expenses are erased for good after 30 days.
- "Remove from my phone" only hides a trip on that phone. Only the organiser can erase it for everyone.
- Organiser "Erase for everyone" is a real erase (nothing is kept), done in the right order: expenses first, then the trip.
- Status: built and live in Supabase (functions create_trip, get_trip, add_friend, remove_friend, add_expense, update_expense, delete_expense, restore_expense, rename_trip, delete_trip; sign-in extras remember_trip, claim_organiser, list_my_trips exist but are not used by the app until real Google sign-in is connected to Supabase). A daily cleanup runs at 03:00 India time.

## Moving the trips already on phones
A "Share this trip" button uploads a trip from the phone to the online store and gives back the link. Trips not shared stay on the phone.

## Keys and secrets
- The Google client ID and the database's public address and public key are meant to be public. They can live in `js/config.js`.
- Private keys (the database's service key, the Google client secret) never go in any file in this project. They are kept in the hosting settings only.

## Before we create anything
1. You OK the plan above (done) and the free Supabase plan.
2. You create the Supabase project, or tell me to. A region near India (Mumbai) is best.
3. You create the Google client ID (docs/DEPLOY.md, Part 2) and add it in Supabase's Google sign-in settings.
4. This breaks the "nothing extra to install" rule from Phase 2 on, because the page then loads a small database library. This was approved.
