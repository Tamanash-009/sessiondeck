# SessionDeck / Facilitator desk

**[Open the live app](https://sessiondeck-alpha.vercel.app/)** · [Verified QA](docs/QA.md)

**Stay in the session.** A private, offline-ready agenda and timing workstation for technical workshops, class activities and community meetups. No logins, no remote timeline, no attendee tracking. This source release is newly reconstructed, not a byte-identical restore of the earlier temporary build.

## App preview

![Workshop agenda and live desk](docs/facilitator-desktop.png)

![Presentation stage with a large clock and upcoming block](docs/presentation-desktop.png)

| Mobile live desk | Mobile presentation |
| --- | --- |
| ![Phone-width facilitator view](docs/facilitator-390.png) | ![Phone-width presentation](docs/presentation-mobile.png) |

[Actual QA results](docs/QA.md) · [Sample printable PDF](docs/sample-print.pdf)

## Who it is for and why it matters

**Workshop facilitators, lecturers, community organizers and internal training teams** need a simple way to manage a timed agenda without juggling a spreadsheet and a separate stopwatch. SessionDeck combines a sequenced plan, a live clock, private facilitator notes and a distraction-free presentation view in one browser.

Prepare the agenda, adjust activities, keep track of overtime, show the current and next block to participants, and export the run sheet for future reuse. The presentation mode hides your private notes; it is designed for a shared screen in the same tab, not a remote broadcast.

## Core workflow

1. Create or rename a workshop; add up to 60 agenda blocks. Each block has a title, 1–180 minute planned duration, activity type and optional facilitator notes.
2. Reorder blocks or use a block directly. The agenda calculates cumulative planned minutes.
3. Start, pause and resume an elapsed-time clock. The clock uses an epoch timestamp rather than decrementing a counter, and recovers on reload, including when offline. Overtime is labeled explicitly. Advancing/resetting an elapsed clock requires confirmation; the next block starts paused, not automatically.
4. Open presentation view to show the workshop, active block, large clock and next block without the private facilitator notes. It runs within the same browser tab, not a remote second-screen connection.
5. Download the agenda as Markdown or print an A4 layout. Download a portable JSON backup to retain content; restore validates fields and pauses the imported timer.

The fictional cloud-app workshop sample is supplied so the interface can be explored without collecting actual student details.

## Run

Node.js 20+ and Python 3; no runtime dependencies.

```sh
npm test
npm run build
npm run serve
```

Open http://localhost:8012. Static host output directory: `dist/`. The Vercel production deployment uses restrictive security headers. First access requires a network; the PWA shell can cache for later offline use. An install prompt may appear on supported browsers; no physical-device install has been tested.

Browser tests require Python Playwright and a compatible Chromium executable. Start the server, then run `CHROMIUM_EXECUTABLE=/path/to/chromium python tests/browser.py`. See the QA record for actual completed checks.

## Architecture

```mermaid
flowchart TD
    A[Agenda blocks and notes] --> B[app.js facilitator controls]
    B --> C[model.js validated agenda state]
    C --> D[Epoch-based timer and reorder logic]
    D --> E[Facilitator desk]
    D --> F[Presentation stage without notes]
    C --> G[Browser local storage]
    C --> H[Markdown, print, JSON backup]
    I[Static build and manifest] --> J[Service worker offline shell]
    J --> B
```

`public/app.js` connects the facilitator and presentation views, while `public/model.js` validates workshop state and calculates elapsed time, planned minutes, reordering and exports. `build.mjs` produces the static deployment.

## Privacy, security & limits

- No remote backend, API keys, analytics, auth or third-party requests.
- Workshop and timer remain in browser local storage. Local storage is not encrypted; shared-browser users should avoid confidential notes.
- Stored unreadable data is preserved; a valid backup restores only after explicit confirmation.
- Cross-tab updates are observed; stale writes rejected.
- Imported data is validated and rendered through DOM text nodes; Markdown escapes HTML and Markdown characters.
- The timer uses the computer clock. A materially changed system time can affect elapsed; the timer is not a certified timekeeping device.
- No guarantee that background audio alerts or screen wake will occur. The app intentionally does not record attendees, broadcast to a second device or send an agenda over the network.
- No real organization, event or client endorsement is implied.

## Product design

A high-contrast cobalt and paper layout with a dedicated clock panel, restrained chartless agenda, original app icon, direct controls, visible elapsed progress and accessible native dialogs. Motion is intentionally minimal and reduced-motion preferences are respected. Mobile prioritizes the live clock; a presentation view hides planning controls.

## Release verification

Public production demo: https://sessiondeck-alpha.vercel.app/. Signed-out 390px Chromium smoke verified the fictional five-block, 60-minute agenda, actual start/pause timer, presentation view with facilitator notes hidden, actual Markdown download, no horizontal overflow and no JavaScript page errors. All nine served static assets matched the locally verified build byte-for-byte. Cold offline timer/reload and offline agenda writes were verified locally; hosted offline and physical phone installation were not verified.
