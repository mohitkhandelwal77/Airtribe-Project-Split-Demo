# Test results, 2026-12-13 (run7)

App: http://localhost:8080/ (opened in Microsoft Edge, phone size 390 x 844). Tested by clicking and typing, one check at a time.
Screenshots: tests/screenshots/2026-12-13-run7/

**12 of 12 checks passed.**

| # | Check | Result | What happened |
|---|---|---|---|
| 1 | The empty start | PASS | Saw "Namaste!", "Start with one trip" and the Create a group button. |
| 2 | Create a trip | PASS | Blank name showed "Type a name first."; "Goa" opened on the Friends tab with 0 friends, 0 expenses, ₹0. |
| 3 | Friends | PASS | Asha, Ravi, Meera added; "asha" was refused as a duplicate; still 3 friends. |
| 4 | The Goa example | PASS | Settle up showed exactly: Meera pays Asha ₹1,200 and Ravi pays Asha ₹600. Balances: Asha +₹1,800, Ravi -₹600, Meera -₹1,200. |
| 5 | A split between only some friends | PASS | Taxi ₹900 says "split between 3"; Dev stays "all settled". |
| 6 | The leftover rupee | PASS | Note said "₹33 each, plus 1 extra rupee for Asha"; shares were Asha ₹34, Ravi ₹33, Meera ₹33. |
| 7 | Mistakes are handled | PASS | Empty, "12.5" and "abc" amounts all refused with a message and nothing saved; removing Asha (who paid) was blocked. |
| 8 | Refresh, and deleting an expense | PASS | Trip code is in the address and survived a refresh (4 friends, 4 expenses); deleting Snacks changed ₹4,600 to ₹4,500; it showed under Recently deleted and Restore brought it back (₹4,600); deleted again for the next checks. |
| 9 | A friend opens the link | PASS | A second browser with nothing saved opened the link and saw Goa, 4 friends and ₹4,500; no "Erase for everyone" for them; their Chai ₹250 appeared on the first phone and in History. |
| 10 | The database is locked | PASS | Reading the trips table directly was refused ("permission denied"); a made-up code gave "That trip link is not valid, or the trip was erased." both from the database and on screen. |
| 11 | Erase for everyone | PASS | The organiser erased Goa for everyone and saw the empty start; the friend refreshing the old link saw "That trip link is not valid, or the trip was erased." |
| 12 | Sign-in screen | PASS | Sign-in screen showed the Google button area and "Skip for now"; skipping gave the groups list with a "Sign in" button; fake sign-in showed "Namaste, Mohit!" and "Sign out"; signing out brought back the sign-in screen and skipping gave the empty start. |

Browser errors seen during the run: 
- console error: Failed to load resource: the server responded with a status of 401 ()
- console error: Failed to load resource: the server responded with a status of 400 ()
- console error: Failed to load resource: the server responded with a status of 400 ()
Test data cleaned up: yes, the test trip was erased online and the app was back to the empty start.

Notes: the three browser errors (one 401, two 400) are expected: they are the deliberate checks that the database refuses direct table reading (check 10) and a made-up trip code (checks 10 and 11).
Screenshots named check-12-friend-sees-trip, check-12-history-shows-friend belong to check 9 (a naming slip in the test script).
Run 6 (results-2026-12-13-run6.md) is kept as the failed run: it found a real bug, "Erase for everyone" failed because friends were removed before expenses. Fixed in the database, then run 7 passed 12 of 12.
