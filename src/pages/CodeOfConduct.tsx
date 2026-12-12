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

const RULES: { title: string; summary: string; verse: string; verseRef: string; also: string[] }[] = [
  {
    title: "Thou shalt love the Lord and thy neighbor.",
    summary: "Love God first, with all your heart, and love one another as yourself. Every fellow worker is your neighbor in Christ.",
    verse: "Thou shalt love the Lord thy God with all thy heart... and thy neighbour as thyself.",
    verseRef: "Matthew 22:37-39, KJV",
    also: ["John 13:34-35", "1 John 4:20-21"],
  },
  {
    title: "Thou shalt not assume.",
    summary: "When in doubt, ask. We pursue clarity through honest questions until everyone is aligned and no word is left unclear. Asking questions is not a sign of weakness; it is a sign of wisdom.",
    verse: "He that answereth a matter before he heareth it, it is folly and shame unto him.",
    verseRef: "Proverbs 18:13, KJV",
    also: ["Proverbs 18:15", "Proverbs 14:15", "James 1:5"],
  },
  {
    title: "Thou shalt fight only for one another.",
    summary: "Whatever the issue, we stand on the same side and work toward peace. Even in correction, we protect unity and speak the truth in love.",
    verse: "Speaking the truth in love, may grow up into him in all things.",
    verseRef: "Ephesians 4:15, KJV",
    also: ["Ephesians 4:3", "Romans 12:18", "Galatians 6:1", "Ephesians 6:12"],
  },
  {
    title: "Thou shalt grow together.",
    summary: "Keep learning, and wherever possible, learn and grow side by side. We go further when we build one another up in knowledge and faith.",
    verse: "Iron sharpeneth iron; so a man sharpeneth the countenance of his friend.",
    verseRef: "Proverbs 27:17, KJV",
    also: ["1 Thessalonians 5:11", "Hebrews 10:24-25", "Colossians 3:16"],
  },
  {
    title: "Thou shalt be hospitable.",
    summary: "Welcome one another warmly at all times. Create an atmosphere where every person feels valued and at home.",
    verse: "Wherefore receive ye one another, as Christ also received us to the glory of God.",
    verseRef: "Romans 15:7, KJV",
    also: ["Romans 12:13", "1 Peter 4:9", "Hebrews 13:2"],
  },
  {
    title: "Thou shalt not gossip.",
    summary: "Do not pass along secondhand words or \u201che said, she said.\u201d When information is needed, bring all parties directly into the conversation.",
    verse: "Where no wood is, there the fire goeth out: so where there is no talebearer, the strife ceaseth.",
    verseRef: "Proverbs 26:20, KJV",
    also: ["Proverbs 16:28", "Matthew 18:15-16", "Leviticus 19:16"],
  },
  {
    title: "Thou shalt not form cliques.",
    summary: "We are one family in Christ. Let there be no exclusive groups that divide us. Our only bond is the love that makes us brothers and sisters.",
    verse: "There is neither Jew nor Greek... for ye are all one in Christ Jesus.",
    verseRef: "Galatians 3:28, KJV",
    also: ["1 Corinthians 1:10", "James 2:1-4", "John 17:21"],
  },
  {
    title: "Thou shalt care for both people and results.",
    summary: "If thou carest only for results and not for the people, in time thou shalt lose them both. We value the mission, but never at the expense of those who carry it. We never use people to get results; we build people to get results.",
    verse: "Being affectionately desirous of you, we were willing to have imparted unto you, not the gospel of God only, but also our own souls, because ye were dear unto us.",
    verseRef: "1 Thessalonians 2:8, KJV",
    also: ["Ephesians 4:11-12", "Philippians 2:3-4", "Mark 10:45"],
  },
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

        <section className="space-y-4 pt-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-display font-bold leading-tight">Rules of Engagement</h2>
            <p className="text-sm text-muted-foreground mt-1">
              The commitments that keep us one family as we serve together.
            </p>
          </div>
          {RULES.map((rule, i) => (
            <Card key={rule.title}>
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <div className="space-y-2 min-w-0">
                    <h3 className="font-display font-semibold leading-snug">{rule.title}</h3>
                    <p className="text-sm leading-relaxed">{rule.summary}</p>
                    <blockquote className="border-l-2 border-primary/40 pl-3 text-sm italic leading-relaxed text-muted-foreground">
                      &ldquo;{rule.verse}&rdquo;
                      <span className="not-italic"> ({rule.verseRef})</span>
                    </blockquote>
                    <p className="text-xs text-muted-foreground">
                      Also: {rule.also.join("; ")}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </section>

        <p className="text-sm text-muted-foreground">
          We know a time may come when God leads you on a new journey. Whenever that happens, know you will always be loved here.
        </p>
      </div>
    </div>
  );
}
