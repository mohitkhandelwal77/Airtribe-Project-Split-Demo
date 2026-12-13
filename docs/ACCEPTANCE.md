# Acceptance checks (version 1)

The app passes only if every check below passes. Each one reads: when I do X, I should see Y.

**1. The empty start.**
When I open the app for the first time, I should see "Namaste!", "Start with one group" and a pink "Create a group" button. No groups, no errors.

**2. Create a trip.**
When I tap "Create a group", type "Goa", keep "Trip" selected and tap "Create group", I should land inside "Goa" on the Friends tab, with "0 friends · 0 expenses" and "Total spent ₹0". Then, when I try to create a group with a blank name, I should see "Type a name first." and no group is made.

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

**8. Everything stays after a refresh, and deleting works.**
When I refresh the page, I should see my groups, friends and expenses exactly as they were. When I delete an expense and confirm, the total and balances change. When I delete the group and confirm, I should see the empty start again.

**9. Sign-in screen (when a Google client ID is set).**
When the app has a Google client ID and I am not signed in, I should see the sign-in screen: "Sign in with Google", the Google button area and "Skip for now". When I skip, I should see my groups list with a "Sign in" button. When I am signed in as Mohit, I should see "Namaste, Mohit!" and a "Sign out" button. A group I make while signed in is not there after I sign out and skip. (This is tested with a fake sign-in, because a test cannot pick a real Google account.)

**10. Real Google sign-in (you check this by hand, after deploying).**
When I tap the Google button on the live site and pick my real Google account, I should see "Namaste, <my first name>!". When I refresh, I should still be signed in. When I tap "Sign out", I should see the sign-in screen again.
