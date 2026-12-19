// Help center article registry. Each article is markdown shipped as a raw string
// via Vite's ?raw import, so non-devs can edit the .md files directly.
import welcome from "./articles/welcome.md?raw";
import roles from "./articles/roles.md?raw";
import signin from "./articles/signin.md?raw";
import fiVisitors from "./articles/fi-visitors.md?raw";
import fiPipeline from "./articles/fi-pipeline.md?raw";
import fiExternal from "./articles/fi-external.md?raw";
import fiFollowups from "./articles/fi-followups.md?raw";
import kidsCheckin from "./articles/kids-checkin.md?raw";
import kidsSetup from "./articles/kids-setup.md?raw";
import orderOfService from "./articles/order-of-service.md?raw";
import kidsFamily from "./articles/kids-family.md?raw";
import teamsRoster from "./articles/teams-roster.md?raw";
import teamsCalendar from "./articles/teams-calendar.md?raw";
import teamsBlocked from "./articles/teams-blocked.md?raw";
import commsEmail from "./articles/comms-email.md?raw";
import commsSmsOptIn from "./articles/comms-sms-optin.md?raw";
import commsBirthdays from "./articles/comms-birthdays.md?raw";
import adminDirectory from "./articles/admin-directory.md?raw";
import adminSources from "./articles/admin-sources.md?raw";
import adminSecurity from "./articles/admin-security.md?raw";
import faq from "./articles/faq.md?raw";
import joinTheMission from "./articles/join-the-mission.md?raw";
import codeOfConduct from "./articles/code-of-conduct.md?raw";
import welcomeCheckin from "./articles/welcome-checkin.md?raw";
import groups from "./articles/groups.md?raw";
import youngAdults from "./articles/young-adults.md?raw";
import events from "./articles/events.md?raw";
import orgChart from "./articles/org-chart.md?raw";
import adminInreach from "./articles/admin-inreach.md?raw";
import adminImportExport from "./articles/admin-import-export.md?raw";

export type ArticleRole = "public" | "member" | "team_lead" | "staff" | "admin";

export interface Article {
  slug: string;
  title: string;
  section: string;
  role: ArticleRole;
  content: string;
}

export const ARTICLES: Article[] = [
  { slug: "welcome", title: "Welcome & system overview", section: "Getting started", role: "public", content: welcome },
  { slug: "roles", title: "Roles explained", section: "Getting started", role: "public", content: roles },
  { slug: "signin", title: "Signing in & profile setup", section: "Getting started", role: "public", content: signin },

  { slug: "join-the-mission", title: "Join the Mission", section: "Getting started", role: "public", content: joinTheMission },
  { slug: "code-of-conduct", title: "Code of Conduct & serving commitments", section: "Getting started", role: "public", content: codeOfConduct },
  { slug: "welcome-checkin", title: "Welcome QR & returning check-in", section: "First Impressions", role: "public", content: welcomeCheckin },
  { slug: "groups", title: "Life & Affinity Groups", section: "Groups & Belonging", role: "member", content: groups },
  { slug: "org-chart", title: "Org Chart", section: "Groups & Belonging", role: "member", content: orgChart },
  { slug: "events", title: "Events, registrations & follow-up", section: "Events", role: "team_lead", content: events },
  { slug: "young-adults", title: "Young Adults attendance & name tags", section: "Young Adults", role: "staff", content: youngAdults },

  { slug: "fi-visitors", title: "Registering a visitor", section: "First Impressions", role: "staff", content: fiVisitors },
  { slug: "fi-pipeline", title: "Outreach pipeline", section: "First Impressions", role: "staff", content: fiPipeline },
  { slug: "fi-external", title: "External sources & legacy outreach", section: "First Impressions", role: "staff", content: fiExternal },
  { slug: "fi-followups", title: "Logging follow-ups & the 'contacted' tag", section: "First Impressions", role: "staff", content: fiFollowups },

  { slug: "kids-setup", title: "Setup guide (kiosk, printer, bridge)", section: "Children's Ministry", role: "staff", content: kidsSetup },
  { slug: "kids-checkin", title: "Check-in / check-out flow", section: "Children's Ministry", role: "staff", content: kidsCheckin },
  { slug: "kids-family", title: "Registering & updating a family", section: "Children's Ministry", role: "staff", content: kidsFamily },
  { slug: "order-of-service", title: "Order of Service & collaborative planning", section: "Teams & Scheduling", role: "team_lead", content: orderOfService },

  { slug: "teams-roster", title: "Building a roster", section: "Teams & Scheduling", role: "team_lead", content: teamsRoster },
  { slug: "teams-calendar", title: "Calendar view", section: "Teams & Scheduling", role: "member", content: teamsCalendar },
  { slug: "teams-blocked", title: "Blocking dates & responding to assignments", section: "Teams & Scheduling", role: "member", content: teamsBlocked },

  { slug: "comms-email", title: "Sending emails & SMS", section: "Communications", role: "team_lead", content: commsEmail },
  { slug: "comms-sms-optin", title: "SMS opt-in rules", section: "Communications", role: "public", content: commsSmsOptIn },
  { slug: "comms-birthdays", title: "Birthday automation", section: "Communications", role: "admin", content: commsBirthdays },

  { slug: "admin-directory", title: "Directory management", section: "Admin", role: "admin", content: adminDirectory },
  { slug: "admin-inreach", title: "Inreach & member engagement", section: "Admin", role: "admin", content: adminInreach },
  { slug: "admin-import-export", title: "Bulk import & exports", section: "Admin", role: "admin", content: adminImportExport },
  { slug: "admin-sources", title: "Event workflows & legacy sources", section: "Admin", role: "admin", content: adminSources },
  { slug: "admin-security", title: "Security & access (plain English)", section: "Admin", role: "admin", content: adminSecurity },

  { slug: "faq", title: "Troubleshooting & FAQ", section: "Help", role: "public", content: faq },
];

export function roleAllows(userRole: ArticleRole, articleRole: ArticleRole): boolean {
  const order: ArticleRole[] = ["public", "member", "team_lead", "staff", "admin"];
  return order.indexOf(userRole) >= order.indexOf(articleRole);
}
