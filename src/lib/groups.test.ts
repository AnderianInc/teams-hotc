import { describe, expect, it } from "vitest";
import { capacityState, childLevel, eligibleLeaders, householdSetupLevel, groupSetupLevel, setupParents } from "./groups";

describe("Life Group rules", () => {
  it("creates a missing hub before the requested network", () => {
    expect(groupSetupLevel("network", ["campus"])).toBe("hub");
    expect(groupSetupLevel("network", ["campus", "hub"])).toBe("network");
  });
  it("creates hub and network before the requested community", () => {
    expect(groupSetupLevel("community", ["campus"])).toBe("hub");
    expect(groupSetupLevel("community", ["campus", "hub"])).toBe("network");
    expect(groupSetupLevel("community", ["campus", "hub", "network"])).toBe("community");
  });
  it("never reuses missing parents from an unrelated campus or sibling hub", () => {
    const campus = { id: "campus", parent_id: null, level: "campus" };
    const hub = { id: "hub", parent_id: "campus", level: "hub" };
    const sibling = { id: "sibling", parent_id: "campus", level: "hub" };
    const network = { id: "network", parent_id: "sibling", level: "network" };
    const otherCampus = { id: "other", parent_id: null, level: "campus" };
    const otherHub = { id: "other-hub", parent_id: "other", level: "hub" };
    const parents = [campus, hub, sibling, network, otherCampus, otherHub];
    expect(setupParents(parents, campus).map(g => g.id)).toEqual(["campus", "hub", "sibling", "network"]);
    expect(setupParents(parents, hub).map(g => g.id)).toEqual(["campus", "hub"]);
    expect(groupSetupLevel("community", setupParents(parents, hub).map(g => g.level))).toBe("network");
    expect(groupSetupLevel("network", setupParents(parents, otherCampus).filter(g => g.id !== "other-hub").map(g => g.level))).toBe("hub");
  });
  it("starts household setup at the first missing level without skipping parents", () => {
    expect(householdSetupLevel([])).toBe("campus");
    expect(householdSetupLevel(["campus"])).toBe("hub");
    expect(householdSetupLevel(["campus", "hub"])).toBe("network");
    expect(householdSetupLevel(["campus", "hub", "network"])).toBe("community");
    expect(householdSetupLevel(["campus", "hub", "network", "community"])).toBe("household");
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