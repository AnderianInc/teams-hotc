# Roadmap

## Current — Visual role organogram
- [x] Add persistent role hierarchy with admin-only changes and cycle protection
- [x] Replace both chart views with connected draggable role cards and above/below creation
- [x] Verify above/below creation, drag-to-supervisor, saved layout, assignment, mobile editing, safe deletion and signed-in read-only view; nine tests passed and temporary roles removed

## Current — Help Center refresh
- [x] Add guides for Join the Mission, conduct, groups, Welcome QR, Events and Young Adults
- [x] Refresh family, printing and collaborative service instructions
- [x] Verify nine article views, title search, signed-in/public visibility and Code of Conduct navigation

## Current — New-member household assignment alerts
- [x] Trace every outreach-to-member promotion path
- [x] Notify admins and the relevant campus pastor with assignment context
- [x] Cover direct and imported promotion paths with permission tests
- [x] Verify the notification appears after promotion

## Current — Standard Life Group name format
- [x] Use uppercase LEVEL A0001 suggestions for every Life Group level
- [x] Verify the next household suggestion is HOUSEHOLD A0004

## Current — Sequential Life Group names
- [x] Suggest the next name from the newest group at the selected level
- [x] Preserve existing numeric patterns and keep suggestions editable
- [x] Verify sequencing and dialog behavior

## Current — Structural Life Group capacity
- [x] Count only the immediate structural child level, even when cross-level associations exist
- [x] Verify campus, hub, network and community capacity rules in tests and the signed-in UI

## Current — Group membership and leadership selection
- [x] Exclude household-assigned people and allow multi-member assignment
- [x] Derive upper-level leadership membership from directly associated lower-level leaders
- [x] Verify direct household-to-campus association and signed-in multi-select workflows (30 tests passed; two-person assignment, exclusion, direct campus association and derived leadership checked; temporary records removed)

## Current — Flexible Life Group associations
- [x] Enable independent levels, authorized reassignment, and deletion preserving child groups
- [x] Simplify creation/editing and show five-group formation prompts
- [x] Verify signed-in creation, association, deletion, and regression rules (28 tests passed; five households formed into a community, moved, and preserved after deletion; temporary records removed)

## Current — Network and Community missing-parent setup
- [x] Verify signed-in Network and Community creation through missing parents, correct branch selection, and cleanup (desktop Network and mobile Community saved/read back; nine temporary groups removed)
- [x] Correct setup issues and run focused regression tests (selected-branch parent choices, requested-level prompts; nine tests passed)

## Current — Household setup and navigation
- [x] Move Life & Affinity Groups beside Org Chart in the lower menu
- [x] Add guided household creation through missing hierarchy levels and verify member assignment (signed-in creation/readback passed; temporary records removed; six rule tests passed)

## Current — Bridge usability and AirPrint landscape
- [x] Return AirPrint labels to landscape (104 × 62 mm pages)
- [x] Open status always goes to the bridge, never back into the app
- [x] Mac bridge: one double-click setup, runs in background, auto-starts at login, restarts if it stops; Desktop control uses Mac buttons
- [ ] Publish new bridge release (tag print-bridge-v1.2.1) and test on a real Mac (needs user)

## Current — Device resets, Welcome errors, profile updates, bridge setup
- [x] Add local device reset and admin paired-device count/revocation
- [x] Keep phone lookup errors next to the input and reuse the number in registration
- [x] Remove recursive profile update policy while retaining privilege guards
- [x] Package one-time macOS setup with manual start/stop and optional login startup; update guides
- [x] Verify rules, authenticated Kunle profile editing/device controls, and Welcome error/reset flows without live messages
- [ ] Generate a new downloadable bridge release and confirm installer/login startup on macOS (requires GitHub release runner and a real Mac; existing downloads remain unchanged)

## Current — iPad-first AirPrint with PC support
- [x] Prepare isolated upright label pages before the Print tap; retain PC and bridge support
- [x] Require physical-print confirmation for Young Adults as well as Children; cancellation never saves
- [x] Verify signed-in print requests with active user tap, cancellation with zero attendance writes, matching 720 × 1208 previews, and one/three 62 × 104 mm PDF pages on PC/tablet layouts; real iPadOS print sheet not available in sandbox
- [ ] Confirm real iPad/PC printer output (requires user's Brother printers)

## Current — Young Adults mobile printing
- [x] Bound the print dialog to the viewport, scroll its contents, and keep print/cancel visible
- [x] Constrain the app content width and wrap team tabs/printer controls on phones and tablets
- [x] Verify the signed-in student dialog on phone, tablet, and reduced-size zoom-equivalent views without sending labels or writing attendance

## Current — Checked-in label recovery
- [x] Add reprint from today's check-ins, existing-child search, and check-in success
- [x] Preserve original pickup code and assigned room; never create attendance during reprint
- [x] Verify signed-in reprint for an existing check-in, three labels, preview cancel, retry enabled, and zero attendance writes; 15 safety tests passed (physical printer not exercised)

## Current — Children's check-in corrections
- [x] Enforce ages 0–14 and assign the matching class from date of birth, including database/offline insert enforcement
- [x] Remove mixed-size page transitions and use uniform 62 × 104 mm AirPrint pages without changing bridge output
- [x] Require confirmed printed labels before saving check-in; cancel never saves
- [x] Verify age rules in signed-in UI/database, cancellation with zero attendance writes (isolated displayed child), and exactly three 62 × 104 mm PDF pages; 13 safety tests passed
- [ ] Confirm physical printer output after selecting correct 62 mm stock on PC (requires user's printer; app cannot override driver defaults or detect physical completion)

## Current — Monitoring fixes
- [x] Verify outreach address and current connection health — health 200; all three sources succeeded at 21:00 UTC
- [x] Match welcome registrations by submitted name as well as shared contact details
- [x] Verify family registration and repeat-registration behavior without live alerts — isolated handler and matching tests passed; deployed both welcome functions

## Current — Welcome QR and attendance
- [x] Shared /welcome: signed-in, remembered device, phone lookup, first registration
- [x] Secure device recognition, duplicate-safe registration, atomic bidirectional attendance
- [x] Correct paginated, deduplicated attendance trends and refresh after changes
- [x] Align both QR codes and verify real check-in flows

## Current — Order of Service guests
- [x] Add guest-name assignments without creating Directory entries
- [x] Verify guest names save, display in print view, and can be removed

## Current — Simplified tables and legacy outreach
- [x] Three-dot edit/delete menus in Events registrations and messages
- [x] Compact shared table styling without removing details
- [x] Read and export legacy outreach safely without sending messages or changing originals
- [x] Verify authenticated menus, full backup counts, temporary registration deletion, and unsent-message safety tests

## Phase 1 — Automation fixes
- [x] Fix outreach-dispatch cron (headers via net.http_post, remove duplicate hourly job)
- [x] Welcome follow-up SMS: sent-marker instead of 22–26h window, hourly Pacific
- [x] Birthday emails via send-email (DNC, unsubscribe, logging, Pacific timezone)
- [x] SMS consent: indexed phone match instead of .limit(50) in-memory
- [x] outreach-dispatch: bulk loads, batched admin alerts
- [x] Scheduled SMS/email dispatchers: retry transient errors (3 attempts)
- [x] Pause broken outreach-sync cron
- [x] outreach-sync: unmatched records -> funnel_leads

## Phase 2 — Plan a Visit funnel
- [x] funnel_leads + funnel_messages tables, RLS, grants
- [x] plan-visit-submit edge function (validated, honeypot, rate limit)
- [x] /plan-a-visit public page (form, UTM capture, confirmation)
- [x] Planned Visits management view (FI + Admin), Mark Attended -> promote_funnel_lead RPC
- [x] Follow-up sequence: confirmation, Sat reminder, Sun nudge, Mon no-show

## Phase 2b — Unified funnel (visits + interest meetings)
- [x] lead_type ('visit'|'interest') + preferred_team_ids on funnel_leads
- [x] interest_meeting_sessions table + admin session manager (Settings > Interest Meetings)
- [x] /interest-meeting public page + interest-meeting-submit edge function
- [x] promote_funnel_lead: interest leads -> volunteer_onboarding (stage: interested)
- [x] Planned Visits page: All / Sunday Visits / Interest Meetings tabs, team badges
- [x] outreach-sync: lead_type mapping, sms_consent copy, message queueing
- [x] outreach-sync cron: hourly (0 * * * *) instead of 15-min

## Phase 3 — Events app (replaces Planned Outreach)
- [x] Data: events, event_workflow_steps, source mappings, lead tags, template categories
- [x] Seed Interest Meeting event + 6 editable templates; link existing leads
- [x] event-register endpoint + template-rendering dispatcher
- [x] Events app UI: list, manual setup, workflow builder, event dashboard
- [x] Public /e/:slug + /interest-meeting on dynamic page; remove /plan-a-visit
- [x] Registrant tags usable in composers / contact groups (leads not in directory)
- [x] AI setup wizard
- [x] Retire Planned Outreach + old submit functions; end-to-end test

## Phase 4 — AI help assistant
- [ ] assistant_messages table (per-user conversation)
- [ ] ai-assistant edge function (help articles + role context, markdown)
- [ ] Chat bubble UI on every page

## Blocked / deferred
- Texting registrants not in the directory from the SMS composer may be blocked by consent checks (email works)
- Open item: service time(s) + address for confirmations (placeholders in use)
- Open item: interest meeting default location text
- Social media posting feature (deferred)

- [x] Add AirPrint option for QL-820NWB (bridge kept as-is)
- [x] Children classes by age: Little Lambs 0-4, Kingdom Kids 5-9, Young Leaders 10-14; Kids Ministry renamed Young Adults (15-19)
- [ ] Hide USB/bridge options after AirPrint testing (waiting on user)

## Current — Collaborative weekly Order of Service
- [x] Atomic draft creation from templates/past services, manual dates and safe reset
- [x] Team-scoped draft assignments and Worship setlists, published freeze
- [x] Monday automatic draft and Tuesday 09:00 reminder with editable settings/copy
- [x] Verify authenticated creation, team planning, permissions and schedule rules
- [x] Use Tuesday 09:00 Pacific (America/Los_Angeles), including daylight saving time

## Current — Life Groups and Affinity Groups
- [x] Secure campus hierarchy, single household membership and optional affinity memberships
- [x] Group management, leaders, member assignment, unassigned members and target-five alerts
- [x] Verify authenticated workflows and scoped access (17 tests and desktop/mobile signed-in workflows)

- [x] Add confirmed first campus: Koinonia
- [ ] Appoint Koinonia campus pastor (waiting for user's selection)

## Current — Kingdom Builders rebrand
- [x] Replace app-name references in pages, help, metadata, installed app, push defaults and outgoing communications; email functions deployed, templates had no old app-name references
- [x] Verify desktop/mobile branding, help guide, installed-app manifest, signed-in sidebar and unchanged navigation; email delivery and existing installed shortcuts not exercised

## Current — Help Center gaps
- [x] Add Org Chart, Inreach and Bulk import & exports guides; availability and new-member alerts were already covered
- [x] Verify the three guides list and render signed in, related links work, admin guides hidden when signed out
