# Test result: Phase 1, step 2 (page skeleton)

Date: 2026-12-13. Checked in Microsoft Edge (headless), opening index.html straight from the folder.

| Check | Result |
|---|---|
| Page opens with nothing to install | Pass |
| Looks right at phone width 390px | Pass (see tests/step-2-phone-390-and-320.png) |
| Looks right at small phone width 320px | Pass (same picture) |
| No sideways scrolling or cut-off text | Pass |
| Colours, type, pink button with ink text, floating bottom bar follow design/DESIGN.md | Pass by eye |
| JavaScript file has no syntax errors | Checked with node |
| Tapping "Create a group" shows the toast | Not tested by a real tap yet. Please try it. |
| Reduced-motion setting turns animation off | Written in the CSS, not tested on a device |

Not tested yet: a real phone, and large desktop width (the app stays one centred column).
