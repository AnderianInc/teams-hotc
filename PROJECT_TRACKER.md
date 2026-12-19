# Kingdom Builders — Project Tracker

> Last reviewed: 2026-12-19 (checked against the code on `main`)
> Previous review: 2026-04-26
> Day-to-day task list: `roadmap.md` · User guides: Help Center (`/help`)

---

## Table of Contents

1. [Project Summary](#1-project-summary)
2. [What Is Built](#2-what-is-built)
3. [Status of the April 2026 Plan](#3-status-of-the-april-2026-plan)
4. [Open Items](#4-open-items)
5. [Planned Next](#5-planned-next)
6. [Known Technical Risks](#6-known-technical-risks)
7. [Documentation Status](#7-documentation-status)
8. [Change Log](#8-change-log)

---

## 1. Project Summary

**Kingdom Builders** (formerly HOTC Volunteers / HOTC Volunteer Hub) is the church management platform for **House of Transformation Church (HOTC)**. Primary address: `teams.hotc.life`.

| Area | Description |
|---|---|
| Welcome & First Impressions | Shared `/welcome` QR page, returning-device recognition, visitor follow-up, outreach pipeline |
| Children & Young Adults | Check-in, guardian pickup, label printing, Young Adults attendance and name tags |
| Teams & Serving | Teams, volunteers, roster calendar, availability, Join the Mission, onboarding pipeline |
| Services | Order of Service, collaborative team planning, Worship setlists, weekly automation |
| People | Church Directory, families, attendance, inreach, Life Groups and Affinity Groups, Org Chart |
| Communications | Email, SMS, templates, contact groups, scheduled sends, Events workflows |
| Platform | Roles and access, notifications, Help Center, installable offline-capable app |

**Stack:** React 18 + TypeScript · Vite 5 · Tailwind CSS 3 + shadcn/ui · TanStack Query · React Flow (`@xyflow/react`) · Recharts · Lovable Cloud (database, sign-in, backend functions, scheduled jobs) · PWA with IndexedDB offline queue · Resend (email) · Twilio (SMS) · Node print bridge for Brother QL printers

**Roles:** Admin, Staff, Team Lead, Member. Team types: Ministry, Volunteer, Staff.

---

## 2. What Is Built

### Sign-in & access
- [x] Email/password sign-in, password reset, profile completion via magic link (`/complete-profile`)
- [x] Role-based access (Admin, Staff, Team Lead, Member) with protected pages
- [x] Ownership-only profile updates with a separate privilege-protection guard
- [x] Account deletion requests with admin approval

### Welcome & First Impressions
- [x] Shared `/welcome` page: signed-in check-in, remembered device, phone lookup, first-time registration
- [x] Device recognition with opaque hashed tokens; "Forget this device"; admin device counts and revocation
- [x] Duplicate-safe registration (name and contact details matched together)
- [x] Inline lookup errors with phone number carried into registration
- [x] Visitor list, follow-up queue with activity log, overdue highlighting, CSV export
- [x] Outreach pipeline through to member, including Growth Track
- [x] Welcome email and next-day welcome follow-up text
- [x] SMS consent enforcement, `/sms-policy`, `/proof-of-consent`, `/unsubscribe`

### Events (owns all automated messaging)
- [x] Events list, manual setup, AI setup wizard, workflow builder, event dashboard
- [x] Public registration at `/e/:slug`, `/upcoming-events`, `/interest-meeting`
- [x] Editable email/SMS templates and workflow steps rendered at send time
- [x] Registration and message menus with edit/delete (unsent messages only)
- [x] Read-only legacy outreach archive with JSON/CSV backups

### Children's Ministry & Young Adults
- [x] Family and child search, registration, Families tab with quick edit and Add Child
- [x] Age-based classes from date of birth: Little Lambs 0–4, Kingdom Kids 5–9, Young Leaders 10–14
- [x] Eligibility enforced in the app and in the database, including offline sync
- [x] Guardian pickup / check-out with pickup codes
- [x] Label printing confirmed by the operator before attendance is saved
- [x] Reprint labels from today's check-ins, search and success screens
- [x] Young Adults (15–19) daily attendance roster and name-tag printing
- [x] Offline-first kiosk with local cache and sync queue

### Printing
- [x] Print Bridge (Node) for Brother QL printers, including the cutter
- [x] AirPrint option with landscape 104 × 62 mm labels
- [x] macOS one-time installer, background service, login startup toggle, Desktop start/stop control
- [x] Web Bluetooth / USB support for the QL-800 series

### Teams & serving
- [x] Teams, team role types, multi-team membership, search-before-invite
- [x] Roster calendar with recurring events, cross-team conflict visibility, accept/decline
- [x] Volunteer availability on the profile, checked when assigning
- [x] Join the Mission (`/join-team`): lookup by name, email or phone; serving commitment; welcome email
- [x] Volunteer onboarding pipeline: Interested → Training → Volunteer
- [x] Public Code of Conduct (`/code-of-conduct`): Rules of Engagement and A through E virtues

### Services
- [x] Order of Service and run sheet, guest names without directory entries
- [x] Atomic draft creation/reset from templates or past services
- [x] Team-scoped planning: each team manages its own draft slots; published services are frozen
- [x] Worship setlists shared with the Order of Service
- [x] Automatic weekly draft (Monday) and admin reminder (Tuesday 09:00 Pacific), editable settings and copy

### People
- [x] Church Directory with individual and family detail pages
- [x] Weekly attendance with trend charts and CSV export; linked attendance kept in sync
- [x] Inreach dashboard with engagement bands (Active, Drifting, At Risk, Inactive) and trigger settings
- [x] Birthday emails (daily, Pacific)
- [x] Bulk import for volunteers and families
- [x] Life Groups (`/groups`): Household → Community → Network → Hub → Campus
  - Any level can be created on its own and associated later
  - Target of five with alerts; five-group formation prompt
  - One household per person; multi-select member assignment; unassigned members queue
  - Upper-level rosters come from the leaders of the groups beneath
  - Suggested names in the form `LEVEL A0001`
  - First campus: Koinonia
- [x] Affinity Groups: optional, extensible, private member lists, self-join and self-leave
- [x] New-member alerts to admins, and to the campus pastor once the member is linked to their campus
- [x] Org Chart (`/org-chart`): draggable role cards, whole branch moves together, drop to change reporting line, add role above/below, vacant roles, read-only for non-admins

### Communications
- [x] Email composer with AI drafting, templates with placeholders, email log, scheduled emails
- [x] SMS composer, scheduled texts, inbound replies, opt-out handling, SMS log
- [x] Contact groups (static and smart) for multi-send
- [x] Feedback: submission, admin review and response

### Notifications
- [x] In-app bell and drawer, per-category settings, browser push
- [x] In place: roster assigned, roster reminder, follow-up assigned, follow-up overdue, feedback received, inreach trigger, inactive volunteer, new member

### Help Center
- [x] Role-filtered guides at `/help` (27 articles), public and signed-in views

---

## 3. Status of the April 2026 Plan

| April item | Status |
|---|---|
| Roster Calendar access for team leads | Done |
| Push notifications and in-app bell | Done |
| Follow-up activity log, assignee and overdue handling | Done |
| Outreach pipeline | Done |
| Welcome email automation | Done |
| Inreach dashboard, engagement bands, trigger settings | Done |
| Data export (volunteers, attendance, follow-ups) | Done |
| Attendance trend charts | Done |
| Bulk import (volunteers, families) | Done |
| Kids check-out / guardian pickup | Done |
| Volunteer availability | Done |
| Email template placeholders | Done |
| "First visit logged" alert to First Impressions lead | Not confirmed — label exists, no sender found |
| "Deletion request" alert to admins | Not confirmed — shown in admin tasks, no bell alert found |
| Engagement summary PDF | Not built (was optional) |

The detailed designs and SQL from the April tracker have been removed; the database is now the source of truth.

---

## 4. Open Items

### Waiting on the church
- [ ] Appoint the Koinonia campus pastor
- [ ] Publish Print Bridge release `print-bridge-v1.2.1` and test install and login startup on a real Mac
- [ ] Confirm real iPad and PC label output on the Brother printers (62 mm stock)
- [ ] Decide whether to hide USB/bridge options once AirPrint testing is complete
- [ ] Service time(s) and address for confirmation messages (placeholders in use)
- [ ] Default location text for interest meetings
- [ ] Publish the app: changes since 2026-12-05 are not yet live

### Open in the app
- [ ] Every signed-in account can see service templates (open security finding)
- [ ] Texting event registrants who are not in the directory may be blocked by consent checks (email works)
- [ ] Join the Mission welcome email has not been test-sent
- [ ] No message is sent to people with duties when an Order of Service is published
- [ ] Groups have no built-in messaging (deliberately skipped for now)

---

## 5. Planned Next

### 5.1 Connect Hub on `/welcome` (agreed, not built)
One QR code and address for everything, keeping today's first-timer and member check-in:
- [ ] Prayer requests routed to a pastoral care queue
- [ ] Feedback
- [ ] Giving link
- [ ] Testimony requests with sharing preferences
- [ ] Admin-managed tiles to add, edit, reorder or hide options
- Pending: giving page address

### 5.2 Weekly text reminders (agreed, not built)
- [ ] Reminder to send a post-Sunday encouragement text
- [ ] Reminder to send a Saturday evening "come expecting a miracle" text
- [ ] Two starter templates with shortcuts into the SMS composer
- Pending: Monday or Tuesday morning for the post-Sunday reminder

### 5.3 Express mobile children's check-in (discussed)
- [ ] Parent checks children in from their phone; labels print at the Kids desk
- [ ] NFC: tap signs work today with the `/welcome` address; badge/keyfob tap needs a saved tag ID and a desk reader

### 5.4 Backlog
- [ ] AI help assistant (per-user conversation, help articles as context, chat bubble)
- [ ] Android label printing
- [ ] Social media posting (deferred)

---

## 6. Known Technical Risks

These are places where two parts of the app do the same job separately and can drift apart.

| Area | Risk | Size of fix |
|---|---|---|
| Kids offline check-in | Offline replay does not save the pickup code and can miss the service | Large |
| Events sending | Immediate and scheduled sends handle failures and cancellations differently | Small |
| Kids class selection | App and database choose the room separately; overlapping ages or midnight birthdays can differ | Large |
| Org Chart layout saves | Branch drag and auto-arrange save one card at a time; a failure can leave a branch half moved | Large |
| Today's check-ins vs pickup | The two lists use different day boundaries | Small |
| Org Chart titles | Editing a filled role does not update the staff title shown in Directory and Profile | Decision needed |
| Text recipients | Recipient picker and Load group apply opt-in rules differently | Small |
| New run sheets | Three entry points copy different content from a template | Large |

---

## 7. Documentation Status

| Topic | Help Center |
|---|---|
| Welcome QR, Join the Mission, Code of Conduct, Groups, Events, Young Adults | Covered |
| Kids check-in, family editing, printer setup and troubleshooting | Covered |
| Order of Service collaborative planning | Covered |
| Org Chart (drag, add above/below, vacant roles, auto-arrange) | Covered (`org-chart`) |
| New-member alerts and campus pastor routing | Covered (in Groups and Outreach pipeline guides) |
| Inreach dashboard and trigger settings | Covered (`admin-inreach`) |
| Bulk import and CSV exports | Covered (`admin-import-export`) |
| Volunteer availability | Covered (Blocking dates guide) |

---

## 8. Change Log

| Date | Change |
|---|---|
| 2026-12-19 | Help Center gaps closed: Org Chart, Inreach, Bulk import & exports guides added |
| 2026-12-19 | Full review against the code; April gaps closed; new systems added; open items and plans consolidated |
| 2026-12-18 | Rebranded to Kingdom Builders |
| 2026-12 | Org Chart, Life and Affinity Groups, new-member alerts, Join the Mission, Code of Conduct, Help Center refresh, collaborative service planning |
| 2026-04-26 | Previous tracker review |
