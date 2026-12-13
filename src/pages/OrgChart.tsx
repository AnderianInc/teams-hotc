import { Network } from "lucide-react";
import Organogram from "@/components/admin/Organogram";

export default function OrgChart() {
  return <div className="space-y-6 min-w-0">
    <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary"><Network className="h-5 w-5 text-primary-foreground" /></div><div><h1 className="text-3xl font-display font-bold tracking-tight">Org Chart</h1><p className="text-muted-foreground">Our people, purpose and leadership at HOTC</p></div></div>
    <Organogram />
  </div>;
}
