# SkillSwap — Peer Time Bank & Skill Exchange

**Roll No:** `2601040054`  
**Live Link:** Local build ready for zero-config Vercel deployment (`vercel.json` included; not yet deployed to a remote URL from this local workspace).

SkillSwap is a client-side peer skill-exchange ("time bank") web application built with **React + Vite**. Students teach what they know, learn what they need, and transact using **time credits** instead of money. All state and the active demo member persist in `localStorage`, and all business rules live in [`src/logic.js`](src/logic.js).

---

## Tech Stack & Architecture

- **Frontend:** React 19 + Vite 6 + Lucide React icons
- **Fonts & Palette:** Bricolage Grotesque (headings) + Instrument Sans (body), Deep Ultramarine (`#1B1F8A`), Signal Yellow (`#FFD23F`), Coral (`#FF5A5F`), White (`#FFFFFF`), Ink (`#14142B`)
- **State & Persistence:** Pure business logic in [`src/logic.js`](src/logic.js); UI components never mutate credits, bookings, or ratings directly. Everything persists under `localStorage` key `skillswap_state_v1`.
- **Deployment:** Static SPA ready for Vercel out of the box via [`vercel.json`](vercel.json) (`npm run build` outputs `dist/`).

---

## Core Features

1. **Landing Hero & Circular Credit Dial**
   - Displays `Roll No: 2601040054` and the active member's animated SVG circular time-credit dial ([`src/components/CreditDial.jsx`](src/components/CreditDial.jsx)).
2. **Marketplace** ([`src/components/MarketplacePage.jsx`](src/components/MarketplacePage.jsx))
   - 14 seeded peer offers with title, mentor, category, level (`Beginner` / `Intermediate` / `Advanced`), duration (`30` or `60` min), cost (`1–5` credits), computed average rating, and open future slots count.
   - Combined search (title or mentor), category filter, level filter, sort (`cost-asc`, `cost-desc`, `rating-desc`, `rating-asc`), `Clear filters`, and empty state.
   - Offers with 0 open future slots display **Fully Booked** with booking disabled.
3. **Wallet** ([`src/components/WalletPage.jsx`](src/components/WalletPage.jsx))
   - New members start with `10` credits.
   - Ledger records `booking`, `refund`, and `earning` entries with date, amount, booking ID, and skill.
   - Displays live formula verification: `10 + sum(ledger entries) = balance`.
4. **My Sessions** ([`src/components/MySessionsPage.jsx`](src/components/MySessionsPage.jsx))
   - Lists bookings with Booking ID, skill, mentor, date/time, credits, and status (`Booked`, `Cancelled`, `Completed`).
   - Cancellation with automatic refund calculation and slot reopening.
   - One-time `1–5` star rating on `Completed` sessions that updates the offer's average rating.
5. **Mentor Desk** ([`src/components/MentorDeskPage.jsx`](src/components/MentorDeskPage.jsx))
   - Create new skill offers with validated title, category, level, duration (`30` or `60`), cost (`1–5`), and future non-overlapping slots.
   - View bookings on your own offers sorted chronologically by start time and mark started `Booked` sessions `Completed` to earn credits.
6. **In-Page Controls & Extras**
   - **Demo Member Switcher** in the header (every view updates immediately).
   - **Reset Demo** with an in-page confirmation banner (no `window.alert()` or `window.confirm()`).
   - **How to test** interactive panel ([`src/components/HowToTestPanel.jsx`](src/components/HowToTestPanel.jsx)) with quick member switchers.
   - **Extras:** Dark mode toggle (persisted), CSV ledger export, Top Mentors Leaderboard, Category-based Offer Recommendations, and 7-day Upcoming Sessions Calendar.

---

## Business Rules (`src/logic.js`)

- **Balance Formula:** `balance = 10 + sum(member ledger entries)`.
- **Booking Blocks (exact in-page reasons):**
  - `You cannot book your own offer`
  - `Slot unavailable: already booked`
  - `Slot unavailable: time has passed`
  - `Booking limit reached: 3 active bookings`
  - `Not enough credits`
  - `You already have a session that overlaps this time` (active `Booked` sessions only; cancelled sessions do not count; back-to-back sessions where `endA === startB` are allowed)
- **Cancellation & Refunds:**
  - Allowed only while status is `Booked` and before start time.
  - `>= 2 hours` before start: 100% refund.
  - `< 2 hours` before start: `Math.floor(cost / 2)` (50% rounded down). The forfeited portion is **not** paid to the mentor. The slot reopens.
- **Completion & Ratings:**
  - `Mark Completed` is allowed only for `Booked` sessions after their start time; credits are added to the mentor's ledger (`earning`). `Cancelled` sessions cannot be completed.
  - `Completed` sessions can be rated once (`1–5`).
- **Offer Creation:**
  - Rejects empty titles, costs outside integer `1–5`, durations outside `30`/`60`, missing/past slots, and overlapping slots.

---

## Demo Members (Seed Data Relative to First Load)

| Member | Starting Credits | Seeded Role & Test Purpose |
| :--- | :--- | :--- |
| **Aarav Mehta** (`aarav`) | `10` | Zero booking/ledger history; owns *CSS Grid & Responsive Layouts* (`off-8`). |
| **Diya Nair** (`diya`) | `4` | 1 active booking (`4` cr) + 1 completed (`2` cr). Blocked by `Not enough credits` on the 5-credit offer. |
| **Kabir Sharma** (`kabir`) | `5` | 3 active `Booked` sessions (`1 + 2 + 2 = 5` cr spent). Hits `Booking limit reached: 3 active bookings`. |
| **Meera Iyer** (`meera`) | `13` | Mentor with Rohan's already-started session `BK-1001` (`-20m`), Kabir's future `BK-1006`, and Vikram's cancelled `BK-1010`. |
| **Rohan Verma** (`rohan`) | `5` | Has started `Booked` session `BK-1001` with Meera and completed, unrated session `BK-1002` with Priya. |
| **Priya Kapoor** (`priya`) | `6` | Mentor for React Hooks, SQL Query Optimization, Fingerpicking, and French Lab. |
| **Vikram Rao** (`vikram`) | `15` | Mentor for 5-credit *System Design & Scaling 101*, Spanish Basics, and Speaking. |
| **Zoya Khan** (`zoya`) | `9` | Mentor for Fully Booked *Linear Algebra for ML*, *Portfolio & Resume Critique*, and *Music Theory*. |

---

## Local Setup & Test Steps

```bash
npm install
npm run dev
```

To build and preview production assets locally:

```bash
npm run build
npm run preview
```

### Key Test Flows
1. **Booking Guards:** Try booking Aarav's own *CSS Grid & Responsive Layouts*; switch to Diya and try 5-credit *System Design & Scaling 101*; switch to Kabir and try any open slot; switch to Aarav and select the booked slot on *Conversational Spanish Basics* and the past slot on *UI Prototyping in Figma*.
2. **Overlap vs Back-to-Back:** As Aarav, book *Portfolio & Resume Critique* (`+20h`), then try *SQL Query Optimization* at `+20h` (blocked overlap) vs `+20h 30m` (allowed back-to-back).
3. **Refund Math:** As Aarav, book the 3-credit slots on *UI Prototyping in Figma* (`+5.5h`) and *Python Data Cleaning with Pandas* (`+90m`). Cancel both in **My Sessions**: `+5.5h` refunds `3` credits; `+90m` refunds `1` credit (`Math.floor(3 / 2)`), and Meera's balance remains unchanged (`13`).
4. **Completion & Rating:** Switch to **Meera** -> **Mentor Desk** to mark `BK-1001` Completed (`+3` credits) and test future/cancelled blocks. Switch to **Rohan** -> **My Sessions** to rate `BK-1002` (`1–5`) and confirm *React Hooks & State Patterns* rating updates to `4.5`.
5. **Persistence & Reset:** Refresh the page after making changes to verify `localStorage` persistence, then use **Reset Demo** -> **Yes, Reset Demo** to restore initial seed data.

---

## AI Tools Used

- Built with AI pair-programming assistance (Google Antigravity agent) for architecture, React/Vite implementation, CSS design system, and automated verification scripts.

## Known Issues

- **Relative Seed Timestamps:** Seed slot timestamps are generated relative to first load (`Date.now()`). If a user leaves a seeded session open across a long period without clicking **Reset Demo**, relative windows (such as the `~90 minutes` late-cancel test slot) will naturally age in real time. Clicking **Reset Demo** regenerates fresh relative timestamps.
- **No Remote Deployment Link Yet:** Tested locally via `vite preview` and headless Chrome; no live Vercel URL is provisioned yet until deployed from the repository.
