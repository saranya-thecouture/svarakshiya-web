# Svarakshiya Fashion Academy — Learner Dashboard (Sections 1–8)

Build all 8 sections from the brief as a front-end app. Everything runs on in-page demo data: no sign-in, saved progress, live chat or payments yet. Demo items keep their `[Demo]` / `[Placeholder]` tags. The Kurti Masterclass (10 Dec 2026, ₹99) and its 5 bonuses (worth ₹6,995) appear exactly as given.

## Look and feel
- "Warm Couture Atelier" theme with the exact Light (Atelier Muslin, the default) and Dark (Evening Velvet) colours from the brief. A sun/moon toggle switches them and the choice is remembered.
- Plus Jakarta Sans throughout, with fixed-width digits for prices, timers and percentages.
- Graph-paper grids and drafting labels appear only on course thumbnails, the live banner and empty states. Cards use 12px corners, hairline borders and dashed "basting stitch" dividers.

## Pages
```text
/            -> Courses workspace (Sections 2–5)
/community   -> Community Hub: Feed + channels (Sections 6–7)
               Messages tab swaps the main area for the inbox (Section 8)
```
Header tabs (Section 1): COURSES → /, COMMUNITY → /community. LIVE WORKSHOPS, BONUS VAULT and HELP DESK open the matching content: Live Workshops opens the masterclass details, Bonus Vault opens the 5-bonus preview, Help Desk opens the support popover. This adds no new pages.

## Sections
1. Sticky header: logo and wordmark, 5 icon tabs with a maroon underline on the active one, theme toggle, bell with 3 demo alerts, "Priya R. [Demo]" profile menu. On mobile the tabs move into a slide-out menu.
2. "Courses & Workshops" heading, search box with a clear button, and a Course/Module/Lesson scope picker that changes the search hint.
3. Status pills (All, In Progress, Completed, Expired, Locked / Upgrade), plus Program and Duration filter windows with select-all, Clear/Apply and a count badge. A drafting-style empty state has "Reset All Filters".
4. A 3/2/1-column grid of the 7 exact courses: drawn SVG thumbnails, lock overlay, badges, progress bars, the right button for each state, and update strips. Masterclass details, 5-bonus preview and upgrade windows.
5. "That's it!" marker, footer with email and social links, and a floating green "Talk to Us" support popover.
6. Community sidebar that collapses to 264→64px (a drawer on mobile): + Create menu, Feed/Messages tabs, 3 collapsible groups with the exact channels and unread counts, locked channels that open the upgrade window, and a "Refer a Tailor Friend [Demo]" card.
7. Feed: emerald live banner with a ticking countdown to 10 Dec 2026 11:00 IST and Zoom info; a Continue Learning strip (45%); a leaderboard with All Time/Month/Week; a filter window for tier and tags; a pinned post from Saranya; 3 learner posts with likes, comments and share. Picking a channel filters the feed and shows "← Back to All Feed".
8. Messages: a 320px thread list with search and filter pills, the 3 demo threads, and a chat pane where sent messages appear with timestamps. On mobile you see the list first, then the chat full screen.

## Technical details
- TanStack Start routes: `src/routes/index.tsx`, `src/routes/community.tsx`. Each sets its own head() title and description. Root meta gets the academy name. Font is loaded via a <link> in root head.
- Theme: `.dark` class on <html>, with an inline head script to apply the saved theme before first paint (avoids a flash). Tokens are oklch in `src/styles.css`, with added `--success`, `--brass`, `--tint`, `--surface-2` tokens.
- Data is in `src/data/courses.ts`, `src/data/community.ts`. Filtering is a pure function in `src/lib/course-filters.ts` with a vitest test (status, program, duration, search; "Expired" gives no results).
- Components are in `src/components/{layout,courses,community,messages}` and use shadcn-style primitives (dialog, popover, dropdown, sheet, checkbox, tabs) via Radix. All state is local React state.
- Countdown starts only on the client to avoid hydration mismatch.
- No Lovable Cloud for now.
