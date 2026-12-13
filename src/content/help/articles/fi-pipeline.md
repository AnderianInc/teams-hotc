# Outreach pipeline

The pipeline tracks every prospect through five stages:

1. **Interested** — knows about us, hasn't visited
2. **Invited** — has been personally invited
3. **Visited** — attended a service
4. **Connected** — joined a group / ongoing contact
5. **Member** — fully assimilated

Cards advance with the arrow button or are moved automatically:
- New visitor registration → **Visited**
- External source records (prayer / visit / interest) → **Visited** or **Interested** depending on source
- Stage **Member** flips `is_member = true` on the attendee record

Source badges on each card show where the prospect came from.

## New-member household assignment
Promoting a person to **Member** notifies admins in the app so they can arrange household placement. A campus pastor is notified only after the person is associated with that campus. Admins can open **Life & Affinity Groups → Unassigned members** and choose a household, considering nearby members and address context.

This church-membership pipeline is separate from volunteer onboarding. [Join the Mission](/help/join-the-mission) records interest in serving against an existing Directory record; its volunteer stages are **Interested → Training → Volunteer**.
