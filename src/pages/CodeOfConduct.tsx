import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck } from "lucide-react";

const SECTIONS: { title: string; points: string[] }[] = [
  { title: "Faith and alignment", points: [
    "Embrace and uphold our beliefs and our vision and values.",
    "Pursue a growing, personal walk with God and take part in our in-house discipleship program.",
    "Represent Christ and HOTC well, both when serving and in everyday life.",
  ] },
  { title: "Faithfulness and reliability", points: [
    "Show up on time when you are scheduled, prepared to serve.",
    "Let your team lead know as early as possible if you can't make it.",
    "Respond to scheduling requests and team communication promptly.",
  ] },
  { title: "Humility and honor", points: [
    "Serve with humility, putting people before position or recognition.",
    "Honor leaders and teammates, and receive direction and correction with grace.",
    "Speak with kindness, and settle disagreements privately and respectfully.",
  ] },
  { title: "Care and safety", points: [
    "Treat everyone with dignity, welcoming every guest as family.",
    "Follow all child-safety and check-in procedures without exception.",
    "Keep personal and pastoral information confidential.",
    "Never use your role for personal gain, and avoid any form of harassment or inappropriate conduct.",
  ] },
];

export default function CodeOfConduct() {
  return (
    <div className="min-h-screen bg-background py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <header className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <ShieldCheck className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold leading-tight">Code of Conduct</h1>
            <p className="text-sm text-muted-foreground">For everyone serving with House of Transformation Church</p>
          </div>
        </header>
        <p className="text-sm leading-relaxed">
          Serving at HOTC is a privilege and a commitment to our community. This code describes how we serve together.
          Please read it alongside our{" "}
          <a href="https://hotc.life/vision-values" className="text-primary underline" target="_blank" rel="noopener">Vision &amp; Values</a>{" "}and{" "}
          <a href="https://hotc.life/beliefs" className="text-primary underline" target="_blank" rel="noopener">Beliefs</a>.
        </p>
        {SECTIONS.map((s) => (
          <Card key={s.title}>
            <CardHeader><CardTitle className="text-lg">{s.title}</CardTitle></CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-1.5 text-sm">{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </CardContent>
          </Card>
        ))}
        <p className="text-sm text-muted-foreground">
          We know a time may come when God leads you on a new journey. Whenever that happens, know you will always be loved here.
        </p>
      </div>
    </div>
  );
}
