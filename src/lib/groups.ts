import { z } from "zod";

export const groupLevels = ["campus", "hub", "network", "community", "household"] as const;
export type GroupLevel = typeof groupLevels[number];
export const groupNameSchema = z.string().trim().min(1, "Enter a name").max(120);
export const affinityCategorySchema = z.string().trim().min(1, "Enter a category").max(80);
export function childLevel(level: GroupLevel): GroupLevel | undefined {
  return groupLevels[groupLevels.indexOf(level) + 1];
}
type AssociationGroup = { id: string; parent_id: string | null; level: string };
export function associationParents<T extends AssociationGroup>(groups: T[], level: GroupLevel, id?: string): T[] {
  return groups.filter(g => g.id !== id && groupLevels.indexOf(g.level as GroupLevel) < groupLevels.indexOf(level));
}
export function structuralChildren<T extends AssociationGroup>(groups: T[], group: T): T[] {
  const expectedLevel = childLevel(group.level as GroupLevel);
  return groups.filter(candidate => candidate.parent_id === group.id && candidate.level === expectedLevel);
}
export function formationPrompts<T extends AssociationGroup>(groups: T[]) {
  const batches = new Map<string, { level: GroupLevel; parentId: string | null; children: T[] }>();
  for (const group of groups) {
    const index = groupLevels.indexOf(group.level as GroupLevel);
    if (index <= 0) continue;
    const level = groupLevels[index - 1];
    const parent = groups.find(g => g.id === group.parent_id);
    if (parent?.level === level) continue;
    const key = `${level}:${group.parent_id ?? "standalone"}`;
    const batch = batches.get(key) ?? { level, parentId: group.parent_id, children: [] };
    batch.children.push(group); batches.set(key, batch);
  }
  return [...batches.values()].filter(batch => batch.children.length >= 5);
}
type SequenceGroup = { name: string; level: string; created_at?: string | null };
export function nextLifeGroupName<T extends SequenceGroup>(groups: T[], level: GroupLevel): string {
  const sameLevel = groups.filter(group => group.level === level);
  const latest = sameLevel.reduce<T | undefined>((newest, group) => !newest || (group.created_at ?? "") >= (newest.created_at ?? "") ? group : newest, undefined);
  const fallback = `${level[0].toUpperCase()}${level.slice(1)} ${String(sameLevel.length + 1).padStart(3, "0")}`;
  if (!latest) return fallback;
  const sequence = latest.name.match(/^(.*\D)?(\d+)(\D*)$/);
  if (!sequence) return fallback;
  const [, prefix = "", digits, suffix] = sequence;
  const next = String(BigInt(digits) + 1n).padStart(digits.length, "0");
  return `${prefix}${next}${suffix}`;
}
export function capacityState(count: number) {
  if (count < 5) return { label: `${count}/5 · Growing`, status: "growing", alert: false };
  if (count === 5) return { label: "5/5 · Target reached", status: "target", alert: false };
  return { label: `${count}/5 · Multiplication needed`, status: "multiply", alert: true };
}
export function eligibleLeaders(level: GroupLevel, members: { person_key: string }[], children: { leader_person_key: string | null }[]) {
  return level === "household" ? members.map(m => m.person_key) : [...new Set(children.flatMap(g => g.leader_person_key ? [g.leader_person_key] : []))];
}