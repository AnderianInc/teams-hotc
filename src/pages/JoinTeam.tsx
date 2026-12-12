import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Compass, CheckCircle2, Heart, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Team = { id: string; name: string; slug: string };
type Match = { firstName: string; lastInitial: string };

const COMMITMENTS = [
  "Agree with and uphold the beliefs and values of House of Transformation Church.",
  "Show up when I am scheduled, and communicate early when I can't.",
  "Serve with humility, putting people and the community before position.",
  "Go through our in-house discipleship program for a deeper walk with God.",
];

export default function JoinTeam() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [contact, setContact] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [needsName, setNeedsName] = useState(false);
  const [nameAmbiguous, setNameAmbiguous] = useState(false);
  const [match, setMatch] = useState<Match | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [preferredTeamIds, setPreferredTeamIds] = useState<string[]>([]);
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    supabase.from("teams").select("id, name, slug").neq("slug", "staff").order("name")
      .then(({ data }) => setTeams((data as Team[]) || []));
  }, []);

  const call = async (body: Record<string, unknown>) => {
    const { data, error: fnError } = await supabase.functions.invoke("register-volunteer-interest", {
      body: { contact, firstName, lastName, ...body },
    });
    if (fnError) throw fnError;
    if ((data as any)?.error) throw new Error((data as any).error);
    return data as any;
  };

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setNotFound(false); setMatch(null); setNameAmbiguous(false);
    setLoading(true);
    try {
      const res = await call({ mode: "lookup" });
      if (res.found) { setMatch({ firstName: res.firstName, lastInitial: res.lastInitial }); setNeedsName(false); }
      else if (res.ambiguous && res.byName) setNameAmbiguous(true);
      else if (res.ambiguous) setNeedsName(true);
      else setNotFound(true);
    } catch (err: any) { setError(err.message || "Something went wrong. Please try again."); }
    finally { setLoading(false); }
  };

  const submit = async () => {
    setError(""); setLoading(true);
    try {
      await call({ mode: "submit", preferredTeamIds, covenantAccepted: accepted });
      setSubmitted(true);
    } catch (err: any) { setError(err.message || "Something went wrong. Please try again."); }
    finally { setLoading(false); }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-8 pb-8 space-y-4">
            <div className="flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent">
                <CheckCircle2 className="h-8 w-8 text-accent-foreground" />
              </div>
            </div>
            <h2 className="text-2xl font-display font-bold">Welcome to the mission, {match?.firstName}!</h2>
            <p className="text-muted-foreground">
              Thank you for committing to serve our community with HOTC. Someone from our team will reach out about discipleship and next steps.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
              <Compass className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl font-display">Join the Mission</CardTitle>
          <CardDescription>
            You've been walking with us for a while — now we invite you to commit to serving our community on this journey with House of Transformation Church.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <form onSubmit={lookup} className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="contact">Find yourself in our church family</Label>
              <div className="flex gap-2">
                <Input id="contact" value={contact} onChange={(e) => { setContact(e.target.value); setMatch(null); setNotFound(false); }}
                  placeholder="Full name, email or phone" maxLength={255} required />
                <Button type="submit" variant="outline" disabled={loading}><Search className="h-4 w-4 mr-1" />Find me</Button>
              </div>
            </div>
            {needsName && !match && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">More than one person shares this contact. Please add your name.</p>
                <div className="grid grid-cols-2 gap-2">
                  <Input aria-label="First name" placeholder="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} maxLength={50} />
                  <Input aria-label="Last name" placeholder="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} maxLength={50} />
                </div>
              </div>
            )}
            {nameAmbiguous && (
              <p className="text-sm text-muted-foreground">More than one person matches that name. Try your full first and last name, or search with your email or phone.</p>
            )}
            {notFound && (
              <p className="text-sm text-muted-foreground">
                We couldn't find you with that. Try the other contact you gave us, or stop by the Welcome desk and we'll get you connected.
              </p>
            )}
          </form>

          {match && (
            <div className="space-y-5">
              <p className="rounded-md bg-accent/40 p-3 text-sm">Great to see you, <strong>{match.firstName} {match.lastInitial}.</strong></p>

              {teams.length > 0 && (
                <div className="space-y-2">
                  <Label>Where would you like to serve? <span className="text-muted-foreground text-xs">(optional)</span></Label>
                  <div className="flex flex-wrap gap-2">
                    {teams.map((t) => {
                      const active = preferredTeamIds.includes(t.id);
                      return (
                        <button type="button" key={t.id} className="focus:outline-none"
                          onClick={() => setPreferredTeamIds((p) => active ? p.filter((x) => x !== t.id) : [...p, t.id])}>
                          <Badge variant={active ? "default" : "outline"} className="cursor-pointer">{t.name}</Badge>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="rounded-md border-2 border-primary/30 bg-muted/30 p-4 space-y-3">
                <div className="text-sm font-semibold">Our ask of you</div>
                <ul className="list-disc pl-5 space-y-1 text-sm">
                  {COMMITMENTS.map((c) => <li key={c}>{c}</li>)}
                </ul>
                <p className="text-xs text-muted-foreground">
                  Please read our{" "}
                  <a href="https://hotc.life/vision-values" target="_blank" rel="noopener" className="text-primary underline">Vision &amp; Values</a>,{" "}
                  <a href="https://hotc.life/beliefs" target="_blank" rel="noopener" className="text-primary underline">Beliefs</a> and{" "}
                  <a href="/code-of-conduct" target="_blank" rel="noopener" className="text-primary underline">Code of Conduct</a>.
                </p>
                <label className="flex items-start gap-2 cursor-pointer pt-1">
                  <Checkbox checked={accepted} onCheckedChange={(v) => setAccepted(v === true)} className="mt-0.5" />
                  <span className="text-sm">I commit to this journey of serving with HOTC.</span>
                </label>
              </div>

              <p className="flex gap-2 text-xs text-muted-foreground">
                <Heart className="h-4 w-4 shrink-0 text-primary" />
                We know a time may come when God leads you on a new journey. Whenever that happens, know you will always be loved here.
              </p>

              <Button className="w-full" disabled={loading || !accepted} onClick={submit}>
                {loading ? "Submitting..." : "I'm in — join the mission"}
              </Button>
            </div>
          )}
          {error && <p className="text-sm text-destructive">{error}</p>}
        </CardContent>
      </Card>
    </div>
  );
}
