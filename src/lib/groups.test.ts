import { describe, expect, it } from "vitest";
import { capacityState, childLevel, eligibleLeaders, associationParents, formationPrompts, groupLevels } from "./groups";

describe("Life Group rules", () => {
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