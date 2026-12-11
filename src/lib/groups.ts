import { z } from "zod";

export const groupLevels = ["campus", "hub", "network", "community", "household"] as const;
export type GroupLevel = typeof groupLevels[number];
export const groupNameSchema = z.string().trim().min(1, "Enter a name").max(120);
export const affinityCategorySchema = z.string().trim().min(1, "Enter a category").max(80);
export function childLevel(level: GroupLevel): GroupLevel | undefined {
  return groupLevels[groupLevels.indexOf(level) + 1];
}
export function householdSetupLevel(parentLevels: GroupLevel[]): GroupLevel {
  for (const level of ["community", "network", "hub", "campus"] as const) {
    if (parentLevels.includes(level)) return childLevel(level) ?? "household";
  }
  return "campus";
}
export function capacityState(count: number) {
  if (count < 5) return { label: `${count}/5 · Growing`, status: "growing", alert: false };
  if (count === 5) return { label: "5/5 · Target reached", status: "target", alert: false };
  return { label: `${count}/5 · Multiplication needed`, status: "multiply", alert: true };
}
export function eligibleLeaders(level: GroupLevel, members: { person_key: string }[], children: { leader_person_key: string | null }[]) {
  return level === "household" ? members.map(m => m.person_key) : [...new Set(children.flatMap(g => g.leader_person_key ? [g.leader_person_key] : []))];
}