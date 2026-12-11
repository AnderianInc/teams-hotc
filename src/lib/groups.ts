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
type SetupGroup = { id: string; parent_id: string | null; level: string };
export function setupParents<T extends SetupGroup>(parents: T[], current?: T): T[] {
  if (!current) return parents;
  const ancestors = new Set<string>();
  for (let node: T | undefined = current; node && !ancestors.has(node.id); node = parents.find(g => g.id === node?.parent_id)) ancestors.add(node.id);
  return parents.filter(g => {
    if (ancestors.has(g.id)) return true;
    const visited = new Set<string>();
    for (let node: T | undefined = g; node && !visited.has(node.id); node = parents.find(p => p.id === node?.parent_id)) {
      if (node.parent_id === current.id) return true;
      visited.add(node.id);
    }
    return false;
  });
}
export function groupSetupLevel(target: GroupLevel, parentLevels: string[]): GroupLevel {
  let level = target;
  while (level !== "campus" && !parentLevels.includes(groupLevels[groupLevels.indexOf(level) - 1])) {
    level = groupLevels[groupLevels.indexOf(level) - 1];
  }
  return level;
}
export function capacityState(count: number) {
  if (count < 5) return { label: `${count}/5 · Growing`, status: "growing", alert: false };
  if (count === 5) return { label: "5/5 · Target reached", status: "target", alert: false };
  return { label: `${count}/5 · Multiplication needed`, status: "multiply", alert: true };
}
export function eligibleLeaders(level: GroupLevel, members: { person_key: string }[], children: { leader_person_key: string | null }[]) {
  return level === "household" ? members.map(m => m.person_key) : [...new Set(children.flatMap(g => g.leader_person_key ? [g.leader_person_key] : []))];
}