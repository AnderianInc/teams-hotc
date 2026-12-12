import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const last10 = (p: string | null | undefined) =>
  (p || "").replace(/\D/g, "").slice(-10);

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const admin = createClient(supabaseUrl, serviceRoleKey);

    const body = await req.json();
    const mode = body.mode === "lookup" ? "lookup" : "submit";
    const contact = String(body.contact || "").trim().slice(0, 255);
    const firstNameIn = String(body.firstName || "").trim().slice(0, 50);
    const lastNameIn = String(body.lastName || "").trim().slice(0, 50);
    const preferredTeamIds: string[] = Array.isArray(body.preferredTeamIds) ? body.preferredTeamIds.filter((x: unknown) => typeof x === "string").slice(0, 30) : [];
    const note: string | null = null;
    if (!contact) throw new Error("Enter the email or phone number you use with HOTC");

    const isEmail = contact.includes("@");
    let candidates: any[] = [];
    if (isEmail) {
      const { data } = await admin.from("attendees").select("id, first_name, last_name, email, phone").ilike("email", contact.toLowerCase()).limit(10);
      candidates = data || [];
    } else if (!/\d/.test(contact)) {
      const parts = contact.replace(/[%_,]/g, " ").split(/\s+/).filter(Boolean);
      if (!parts.length) throw new Error("Enter your name, an email, or a phone number");
      const sel = "id, first_name, last_name, email, phone";
      if (parts.length === 1) {
        const { data } = await admin.from("attendees").select(sel)
          .or(`first_name.ilike.${parts[0]},last_name.ilike.${parts[0]}`).limit(10);
        candidates = data || [];
      } else {
        const first = parts[0], last = parts.slice(1).join(" ");
        let { data } = await admin.from("attendees").select(sel).ilike("first_name", first).ilike("last_name", last).limit(10);
        if (!data?.length) ({ data } = await admin.from("attendees").select(sel).ilike("first_name", `${first}%`).ilike("last_name", `${last}%`).limit(10));
        candidates = data || [];
      }
      if (candidates.length > 1) {
        return new Response(JSON.stringify({ found: false, ambiguous: true, byName: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
    } else {
      const digits = last10(contact);
      if (digits.length !== 10) throw new Error("Enter your full name, an email, or a 10-digit phone number");
      const { data } = await admin.from("attendees").select("id, first_name, last_name, email, phone").ilike("phone", `%${digits.slice(-4)}%`).limit(500);
      candidates = (data || []).filter((a: any) => last10(a.phone) === digits);
    }
    const norm = (v: string) => v.trim().toLowerCase();
    if (candidates.length > 1 && firstNameIn) {
      candidates = candidates.filter((a: any) => norm(a.first_name || "") === norm(firstNameIn) && (!lastNameIn || norm(a.last_name || "") === norm(lastNameIn)));
    }
    const json = (o: unknown) => new Response(JSON.stringify(o), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    if (candidates.length === 0) return json({ found: false });
    if (candidates.length > 1) return json({ found: false, ambiguous: true });
    const person = candidates[0];
    if (mode === "lookup") return json({ found: true, firstName: person.first_name, lastInitial: (person.last_name || "").slice(0, 1) });

    if (body.covenantAccepted !== true) throw new Error("Please agree to the commitment to continue");
    const attendeeId: string = person.id;
    const matched = true;
    const firstName = person.first_name || "";
    const lastName = person.last_name || "";
    const email: string | null = person.email || null;
    const phone: string | null = person.phone || null;
    {
      const { data: existing } = await admin.from("attendees").select("tags").eq("id", attendeeId).maybeSingle();
      const tags = new Set<string>([...(existing?.tags || []), "source:join-team", "covenant:join-the-mission"]);
      for (const tid of preferredTeamIds) tags.add(`team-pref:${tid}`);
      await admin.from("attendees").update({ tags: Array.from(tags) }).eq("id", attendeeId);
    }

    // Upsert volunteer_onboarding row at "interested" stage (skip if active row exists)
    const { data: existingOnb } = await admin
      .from("volunteer_onboarding")
      .select("id, preferred_team_ids")
      .eq("attendee_id", attendeeId)
      .is("completed_at", null)
      .maybeSingle();

    let onboardingId: string;
    if (existingOnb?.id) {
      const merged = Array.from(new Set([...(existingOnb.preferred_team_ids || []), ...preferredTeamIds]));
      await admin
        .from("volunteer_onboarding")
        .update({
          preferred_team_ids: merged,
          notes: `Accepted Join the Mission commitment on ${new Date().toISOString().slice(0,10)}`,
        })
        .eq("id", existingOnb.id);
      onboardingId = existingOnb.id;
    } else {
      const { data: ins, error } = await admin
        .from("volunteer_onboarding")
        .insert({
          attendee_id: attendeeId,
          stage: "interested",
          source: "join-team",
          preferred_team_ids: preferredTeamIds,
          notes: `Accepted Join the Mission commitment on ${new Date().toISOString().slice(0,10)}`,
        })
        .select("id")
        .single();
      if (error) throw error;
      onboardingId = ins.id;
    }

    const fullName = `${firstName} ${lastName}`;

    // Send invitation/confirmation email to the volunteer
    if (resendApiKey && email) {
      try {
        const supabaseAnon = Deno.env.get("SUPABASE_ANON_KEY")!;
        await fetch(`${supabaseUrl}/functions/v1/send-email`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${supabaseAnon}`,
            "apikey": supabaseAnon,
          },
          body: JSON.stringify({
            to: email,
            to_name: fullName,
            related_attendee_id: attendeeId,
            subject: "Welcome to the mission, " + firstName,
            html: `
              <h1>Welcome to the mission, ${firstName}!</h1>
              <p>Thank you for committing to serve our community alongside House of Transformation Church. We're honored to walk this journey with you.</p>
              <h2>What happens next</h2>
              <ol>
                <li>A member of our staff will review your sign-up and reach out personally.</li>
                <li>You'll be invited to our in-house discipleship program and team training.</li>
                <li>Once training is complete, we'll match you with the right team and get you serving.</li>
              </ol>
              <p>If anything changes or you have questions, just reply to this email — we'd love to hear from you.</p>
              <p>Welcome to the family,<br/>The HOTC Team</p>
            `,
          }),
        });
      } catch (e) {
        console.error("volunteer invite email failed", e);
      }
    }



    // Notify admins + staff team members
    try {
      const { data: admins } = await admin.from("user_roles").select("user_id").eq("role", "admin");
      const { data: staff } = await admin
        .from("team_members")
        .select("user_id, teams!inner(slug)")
        .eq("teams.slug", "staff");
      const recipientIds = new Set<string>([
        ...(admins ?? []).map((r: any) => r.user_id),
        ...(staff ?? []).map((r: any) => r.user_id),
      ]);
      if (recipientIds.size) {
        await admin.from("notifications").insert(
          Array.from(recipientIds).map((uid) => ({
            recipient_id: uid,
            type: "volunteer_interest",
            title: "New Join the Mission signup",
            body: `${fullName} committed to Join the Mission.`,
            url: "/admin?tab=volunteer-onboarding",
            data: { attendee_id: attendeeId, onboarding_id: onboardingId },
          })),
        );
      }

      if (resendApiKey && recipientIds.size) {
        const { data: profs } = await admin
          .from("profiles")
          .select("email")
          .in("user_id", Array.from(recipientIds));
        const toEmails = (profs || []).map((p: any) => p.email).filter(Boolean);
        if (toEmails.length) {
          const teamLines = preferredTeamIds.length
            ? `<li>Preferred teams: ${preferredTeamIds.length}</li>`
            : "";
          const html = `<div style="font-family:sans-serif;max-width:520px">
            <h2>New volunteer signup</h2>
            <p><strong>${fullName}</strong> committed via Join the Mission.</p>
            <ul>
              ${email ? `<li>Email: ${email}</li>` : ""}
              ${phone ? `<li>Phone: ${phone}</li>` : ""}
              <li>${matched ? "Matched existing visitor record" : "Created new visitor record"}</li>
              ${teamLines}
            </ul>
            
            <p>Review them in the Volunteer Onboarding pipeline.</p>
          </div>`;
          await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: { Authorization: `Bearer ${resendApiKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              from: "HOTC <community@hotc.life>",
              to: toEmails,
              subject: `Join the Mission: ${fullName}`,
              html,
            }),
          });
        }
      }
    } catch (e) {
      console.error("notify failed", e);
    }

    return new Response(
      JSON.stringify({ success: true, attendeeId, onboardingId, matched }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error: any) {
    console.error("register-volunteer-interest error", error);
    return new Response(JSON.stringify({ error: error.message || "Unknown error" }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
