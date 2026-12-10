import { describe, expect, it } from "vitest";
import { capacityState, childLevel, eligibleLeaders } from "./groups";

describe("Life Group rules", () => {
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