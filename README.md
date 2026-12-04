# MO OS — Crest Edition

A personal, mobile-first life operating system, designed for low-friction choices and tracking.

**Live site:** https://mofrye92.github.io/life-os/

## Identity

Mo's family-crest palette: Onyx `#171717`, Olive `#777C58`, Stone `#AFAFAF`, Bone `#F2EDE3`, Brass `#AD9259`.

Values: **REBEL · INSPIRE · CREATE · EVOLVE**. Motto: **Built Different. Together.**

## Lifestyle pages

| Page | Main entry point | Purpose |
| --- | --- | --- |
| Chapter 35 | `pages/chapter-35.html` | 2027 discovery and rediscovery journal |
| Adventures | `pages/adventures.html` | December 2026 onward monthly adventure choices |
| 1-3-3 Lifestyle | `pages/133-lifestyle.html` | 1 weekend/month, 3 out-of-state/quarter, 3 international/2027–2029 |
| The Studio | `pages/studio.html` | Creative Roulette, Workbench, Idea Vault |
| My Library | `pages/library.html` | Today-first seven-show TV rotation, December 2026 familiar-film roulette, new-film picks for 2027 and monthly books |
| Bookshelf | `pages/bookshelf.html` | Owned books, December 2026 book selection, 2027 twelve-book plan and one active book |
| Maintenance | `pages/maintenance.html` | Optional recurring self-care, last done and gentle upcoming reminders |

## Implementation notes

- No framework or paid backend required. Static HTML, CSS and JavaScript.
- `css/mo-crest.css` contains the shared Crest Edition design system.
- `js/mo-shell.js` adds the lifestyle page rail and brand values.
- `js/life-core.js` preserves the shared lifestyle records in browser localStorage.
- `js/mo-adventures-data.js` and `js/mo-adventure-board.js` handle the Dec–Mar selection board.
- `js/mo-travel-progress.js` derives scheduled and completed travel counts from shared experience records.
- `js/mo-studio-workbench.js` stores quick ideas and reuses the shared Studio projects.
- `js/mo-library-today.js` displays the weekday TV lineup and this month's movie and book.
- `js/mo-december-rewatch.js` reads Watched and Safe Movies from the older What We Watching? localStorage; it does not invent watched titles. It restores seven selected shows on empty week rotation and imports explicitly watched movie status safely.
- `js/mo-monthly-movies.js` uses only that previous-watches pool for December 2026, then monthly new-film selections for January–December 2027. User-selected films and previously watched statuses are never overwritten by automatic recommendation re-seeding.
- `js/mo-maintenance-dashboard.js` adds the approved four-area care tracker.
- `js/books-data.js` includes a curated initial collection and unowned series continuations.

## Storage and privacy

Daily progress and private notes are saved **on the current browser/device**. There is **no automatic iPhone ↔ Mac synchronization**. Use the available export/import backups before resetting or switching browsers.

The GitHub repository is public: **seed titles, recommendations and source code are publicly readable**, while information saved only to localStorage is not uploaded to this repository.

Calendar actions are manual `.ics` exports. No bookings, Apple Reminders sync, automatic push notifications, ticket availability or real-time event data are implied.

Place images are looked up from accurately named Wikipedia pages and omitted when no reliable match is available. Book cover art is looked up from Open Library using exact title/author matching.

## Test checklist

1. Open `pages/adventures.html` on iPhone. Choose one solo and one weekend experience. Save a date, then see it under 1-3-3.
2. In 1-3-3, confirm scheduled and completed counts are separate and international shows 2027–2029.
3. In Studio, add an idea, promote it to a project, record a next step and resume it.
4. In Library, check the seven December shows and the December rewatch roulette. Random picks must come only from previously watched or Safe Movies, not from 2027 discovery. Verify older Watched entries appear as Seen Before without altering 2027 goal counts. In Bookshelf, choose December's book without affecting the 2027 plan.
5. In Maintenance, add a recurring grooming item, mark done, and see its next date.
6. Check mobile navigation, focus states, readability and saved progress after refresh.

## Maintenance

New scripts are versioned in page URLs to avoid stale browser caches. For changes to the shared brand CSS or JavaScript, bump the query version on relevant HTML pages. Do not overwrite browser storage keys or remove existing modules during styling changes.
