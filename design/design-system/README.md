# Hisaab Barabar

*Dosti pakki, kharcha apna apna.* A friendly Indian expense-splitting app for trips, flats and parties. Groups, shared expenses, trip budgets and UPI settle-up.

## Content fundamentals

- **Hinglish, warm, short.** Brand lines mix Hindi and English ("Dosti pakki, kharcha apna apna"). Product copy stays plain English with Hindi available in Account.
- **Always say who owes whom, in words.** "You owe Riya ₹640", "Aman gets back ₹2,080". Colour never carries the meaning alone.
- **Rupees in Indian grouping.** ₹1,00,000 not ₹100,000. Use the `fmt` helper: group the last three digits, then pairs.
- **Buttons are verbs.** "Add expense", "Settle up", "Get code", "Share on WhatsApp".
- **Errors are calm and specific.** "That code is not right. Try again." Never blame the user.
- All names, amounts, QR codes and links in the mocks are samples.

## Visual foundations

- **Neo-brutal, but friendly.** Cream background, ink text, 2px ink borders, hard offset shadows (`shadow-sm/md/lg`), big radii.
- **Colour roles.** Purple = brand and active. Pink = the one primary action per screen. Yellow = highlight or secondary action. Mint = good news. Sky and lilac = categories. Green `owed` and red `owe` are for money only.
- **Text on colour.** White text only on purple or ink. Pink, yellow, mint, sky and lilac take ink text. Pink with white text fails at 2.9:1.
- **Type.** Trebuchet MS at weight 900 for headings, 700 for body. Nothing under 11px.
- **Touch.** 44px minimum targets. Phone frames are 390 by 844.
- **Navigation.** A floating ink pill tab bar; the active tab is a yellow pill with its label.
- **No emoji as icons.** Inline SVG, 2px round strokes.

## Motion

All motion is written in CSS with the duration and easing tokens.

1. **Never linear.** Default `ease-out` (fast start, soft stop). Use `ease-spring` for anything touched.
2. **Springs overshoot 4 to 10 percent** then settle: switches, sheets, pops, FAB, bookmarks, hearts.
3. **Stagger lists** by `dur-stagger` (40ms), five items at most.
4. **Timing:** press feedback `dur-tap`, hover and colour `dur-micro`, menus and tooltips `dur-menu`, modals and accordions `dur-sheet`, screens `dur-page`.
5. **Liquid intro.** The welcome screen merges purple blobs through a gooey SVG filter into a pool, then staggers the logo, title and login form in.
6. **Reduced motion.** Under `prefers-reduced-motion: reduce` every animation and transition is off.

Thirty working micro-interactions (hover, button, toggle, checkbox, radio, dropdown, stepper, slider, progress, loading, ripple, heart, share, bookmark, tabs, toast, tooltip, modal, pull to refresh, scroll to top, accordion, expandable text, image zoom, drag and drop, input focus, menu, FAB, like counter, error, success) live on the Motion board of the Hisaab Barabar design canvas.

## Signature widgets

- **Budget gauge.** Half-circle dial, 0 to the trip budget. Green up to 75 percent, yellow 75 to 100, pink over budget. The needle sweeps with `ease-spring`, the arc fills with `ease-out`.
- **Count-up numbers** on every hero balance.
- **Sliding segmented control** for views inside a screen.
- **Diverging balance bars** and a **tappable spending donut**.
- **Slide-to-pay** with confetti on success.

## Iconography

Inline SVG, 24px grid, 2px round caps and joins, ink stroke. Category icons sit in 44px rounded tiles filled with a category colour.
