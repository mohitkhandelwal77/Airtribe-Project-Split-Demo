# Test results, 2026-12-13 (run2)

App: http://localhost:8080 (opened in Microsoft Edge, phone size 390 x 844). Tested by clicking and typing, one check at a time.
Screenshots: tests/screenshots/2026-12-13-run2/

**8 of 8 checks passed.**

| # | Check | Result | What happened |
|---|---|---|---|
| 1 | The empty start | PASS | Saw "Namaste!", "Start with one group" and the Create a group button. |
| 2 | Create a trip | PASS | Blank name showed "Type a name first."; "Goa" opened on the Friends tab with 0 friends, 0 expenses, ₹0. |
| 3 | Friends | PASS | Asha, Ravi, Meera added; "asha" was refused as a duplicate; still 3 friends. |
| 4 | The Goa example | PASS | Settle up showed exactly: Meera pays Asha ₹1,200 and Ravi pays Asha ₹600. Balances: Asha +₹1,800, Ravi -₹600, Meera -₹1,200. |
| 5 | A split between only some friends | PASS | Taxi ₹900 says "split between 3"; Dev stays "all settled". |
| 6 | The leftover rupee | PASS | Note said "₹33 each, plus 1 extra rupee for Asha"; shares were Asha ₹34, Ravi ₹33, Meera ₹33. |
| 7 | Mistakes are handled | PASS | Empty, "12.5" and "abc" amounts all refused with a message and nothing saved; removing Asha (who paid) was blocked. |
| 8 | Refresh, and deleting | PASS | Everything survived a refresh (4 friends, 4 expenses); deleting Snacks changed ₹4,600 to ₹4,500; deleting the group returned to the empty start. |

Browser errors seen during the run: 
- console error: Failed to load resource: the server responded with a status of 404 (Not Found)
Test data cleaned up: yes, the test group was deleted and the app was back to the empty start.
