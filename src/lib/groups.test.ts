import { describe, expect, it } from "vitest";
import { capacityState, childLevel, eligibleLeaders, associationParents, formationPrompts, groupLevels, structuralChildren, nextLifeGroupName } from "./groups";

describe("Life Group rules", () => {
  it("suggests the next number from the newest group at the selected level", () => {
    const groups = [
      { name: "BETHEL - CONCORD A0001", level: "household", created_at: "2026-12-11T06:00:00Z" },
      { name: "BETHEL - CONCORD A0003", level: "household", created_at: "2026-12-11T06:29:24Z" },
      { name: "BETHEL - CONCORD A0002", level: "household", created_at: "2026-12-11T06:28:49Z" },
      { name: "Koinonia", level: "campus", created_at: "2026-12-11T06:30:00Z" },
    ];
    expect(nextLifeGroupName(groups, "household")).toBe("BETHEL - CONCORD A0004");
  });
  it("preserves numeric width and starts an empty level at 001", () => {
    expect(nextLifeGroupName([{ name: "Household (009)", level: "household", created_at: "2026-01-01" }], "household")).toBe("Household (010)");
    expect(nextLifeGroupName([], "community")).toBe("Community 001");
  });
  it("uses an editable level-based fallback when the latest name has no sequence", () => {
    expect(nextLifeGroupName([{ name: "Koinonia", level: "campus", created_at: "2026-01-01" }], "campus")).toBe("Campus 002");
  });
  it("allows each level to exist without any parent", () => {
    for (const level of groupLevels) expect(associationParents([], level)).toEqual([]);
  });
  it("allows a household directly under a campus and excludes lower or equal levels", () => {
    const groups = groupLevels.map(level => ({ id: level, level, parent_id: null }));
    expect(associationParents(groups, "household").map(g => g.level)).toEqual(["campus", "hub", "network", "community"]);
    expect(associationParents(groups, "network").map(g => g.level)).toEqual(["campus", "hub"]);
  });
  it("prompts for a community when five standalone households are ready", () => {
    const households = Array.from({ length: 5 }, (_, i) => ({ id: String(i), level: "household", parent_id: null }));
    expect(formationPrompts(households)).toEqual([{ level: "community", parentId: null, children: households }]);
    expect(formationPrompts(households.slice(0, 4))).toEqual([]);
  });
  it("does not mix associations or repeat prompts for already formed groups", () => {
    const households = Array.from({ length: 5 }, (_, i) => ({ id: String(i), level: "household", parent_id: "community" }));
    expect(formationPrompts([...households, { id: "community", level: "community", parent_id: null }])).toEqual([]);
    expect(formationPrompts(households.map((g, i) => ({ ...g, parent_id: i < 3 ? "campus-a" : "campus-b" })))).toEqual([]);
  });
  it("prompts at five communities, networks and hubs", () => {
    for (const [level, next] of [["community", "network"], ["network", "hub"], ["hub", "campus"]]) {
      expect(formationPrompts(Array.from({ length: 5 }, (_, i) => ({ id: String(i), level, parent_id: null })))[0]?.level).toBe(next);
    }
  });
  it("follows campus, hub, network, community, household levels", () => {
    expect([childLevel("campus"), childLevel("hub"), childLevel("network"), childLevel("community"), childLevel("household")]).toEqual(["hub", "network", "community", "household", undefined]);
  });
  it("counts only hubs toward campus capacity when a household is linked directly", () => {
    const campus = { id: "campus", level: "campus", parent_id: null };
    const household = { id: "household", level: "household", parent_id: "campus" };
    expect(structuralChildren([campus, household], campus)).toEqual([]);
    const hub = { id: "hub", level: "hub", parent_id: "campus" };
    expect(structuralChildren([campus, household, hub], campus)).toEqual([hub]);
  });
  it("counts only the immediate structural level at every upper tier", () => {
    const groups = [
      { id: "hub", level: "hub", parent_id: null },
      { id: "network", level: "network", parent_id: "hub" },
      { id: "community", level: "community", parent_id: "network" },
      { id: "household", level: "household", parent_id: "community" },
      { id: "direct-household", level: "household", parent_id: "hub" },
    ];
    expect(structuralChildren(groups, groups[0]).map(g => g.id)).toEqual(["network"]);
    expect(structuralChildren(groups, groups[1]).map(g => g.id)).toEqual(["community"]);
    expect(structuralChildren(groups, groups[2]).map(g => g.id)).toEqual(["household"]);
  });
  it("targets five members including the household leader", () => {
    expect(capacityState(5).status).toBe("target");
    expect(capacityState(5).alert).toBe(false);
  });
  it("allows six members but alerts for multiplication", () => {
    expect(capacityState(6).alert).toBe(true);
    expect(capacityState(4).alert).toBe(false);
  });
  it("household leaders come from that household", () => {
    expect(eligibleLeaders("household", [{ person_key: "member-1" }], [{ leader_person_key: "other-leader" }])).toEqual(["member-1"]);
  });
  it("higher leaders come only from leaders immediately below", () => {
    expect(eligibleLeaders("network", [{ person_key: "ordinary-member" }], [{ leader_person_key: "community-leader" }, { leader_person_key: null }])).toEqual(["community-leader"]);
  });
});