# Acceptance checks (version 2: trips saved online)

The app passes only if every check below passes. Each one reads: when I do X, I should see Y.
Trips now live online and open from a link. Checks 1 to 8 are the same as version 1 (with "trip" wording); 9 to 12 are new or changed.

**1. The empty start.**
When I open the app for the first time, I should see "Namaste!", "Start with one trip" and a pink "Create a trip" button. No trips, no errors.

**2. Create a trip.**
When I tap "Create a trip", type "Goa", keep "Trip" selected and tap "Create trip", I should land inside "Goa" on the Friends tab, with "0 friends · 0 expenses" and "Total spent ₹0". With a blank name I should see "Type a name first." and no trip is made. The address of the page now holds the trip's long random code.

**3. Friends.**
When I add Asha, Ravi and Meera, I should see all three in the list. When I add "asha" again, I should see "asha is already in this group." and no fourth friend.

**4. The Goa example.**
Trip "Goa", friends Asha, Ravi, Meera. Asha pays 3000 for the hotel and Ravi pays 600 for dinner, both split between all three. When I open Settle up, I should see: **Meera pays Asha ₹1,200** and **Ravi pays Asha ₹600**, and nothing else. On the Balances tab I should see Asha gets back ₹1,800, Ravi owes ₹600 and Meera owes ₹1,200.

**5. A split between only some friends.**
When I add a fourth friend, Dev, and add a ₹900 expense paid by Asha and split between only Asha, Ravi and Meera, I should see "split between 3" on the expense, and Dev's balance stays "all settled".

**6. The leftover rupee.**
When I add a ₹100 expense split between Asha, Ravi and Meera, I should see a note "₹100 between 3: ₹33 each, plus 1 extra rupee for Asha", and in the expense's details Asha's share is ₹34, Ravi's ₹33 and Meera's ₹33.

**7. Mistakes are handled.**
When I try to save an expense with no amount, or with "12.5" or "abc", I should see a clear message and nothing is saved. When I try to remove a friend who paid for or shares an expense, I should see "cannot be removed" and the friend stays.

**8. Everything stays after a refresh, and deleting an expense works.**
When I refresh the page, I should see the trip, friends and expenses exactly as they were. When I delete an expense and confirm, the total changes, and the expense appears under "Recently deleted" in the History tab. When I tap Restore, it comes back.

**9. A friend opens the link on another phone.**
When a second, separate browser (a different person, nothing saved on it) opens the trip link, I should see the same trip, friends and total. When that person adds an expense, I should see it on the first phone after a refresh, and the History tab shows it. The second person is not the organiser, so they do not get an "Erase for everyone" button.

**10. The database is locked.**
When anyone asks the database for the trips table directly (without a link), I should get "permission denied" and no data. When a wrong or made-up trip code is used, I should see "That trip link is not valid, or the trip was erased."

**11. Erase for everyone.**
When the organiser taps the bin, then "Erase for everyone", I should see the empty start. When the second person refreshes the old link, they should see "That trip link is not valid, or the trip was erased." No test trips are left behind.

**12. Sign-in screen (when a Google client ID is set).**
When the app has a Google client ID and I am not signed in, I should see the sign-in screen: "Sign in with Google", the Google button area and "Skip for now". When I skip, I should see my trips list with a "Sign in" button. When I am signed in as Mohit, I should see "Namaste, Mohit!" and a "Sign out" button. (Tested with a fake sign-in, because a test cannot pick a real Google account.)

**13. Real Google sign-in (you check this by hand, after deploying).**
When I tap the Google button on the live site and pick my real Google account, I should see "Namaste, <my first name>!". When I refresh, I should still be signed in. When I tap "Sign out", I should see the sign-in screen again.
