import { beforeAll, afterAll, describe, expect, it } from "vitest";

// Run only with isolated test-account credentials. The test never touches pre-existing rows.
const url = process.env.GROUP_TEST_URL;
const key = process.env.GROUP_TEST_KEY;
const admin = process.env.GROUP_ADMIN_TOKEN;
const member = process.env.GROUP_MEMBER_TOKEN;
const enabled = url && key && admin && member;
const suite = enabled ? describe : describe.skip;

suite("Group database safeguards", () => {
  const groups: string[] = [];
  const affinity: string[] = [];
  const people: string[] = [];
  let household = "";
  let secondHousehold = "";
  let otherCampus = "";
  let community = "";
  let memberKey = "";
  let otherKey = "";
  async function call(path: string, method = "GET", body?: unknown, token = admin) {
    return fetch(`${url}/rest/v1/${path}`, { method, headers: { apikey: key ?? "", Authorization: `Bearer ${token}`, "Content-Type": "application/json", Prefer: "return=representation" }, ...(body ? { body: JSON.stringify(body) } : {}) });
  }
  async function create(path: string, body: unknown) {
    const response = await call(path, "POST", body);
    expect(response.ok).toBe(true);
    const rows = await response.json() as { id: string }[];
    return rows[0].id;
  }
  beforeAll(async () => {
    const response = await call("rpc/current_group_person_key", "POST", {}, member);
    memberKey = await response.json() as string;
    const campus = await create("life_groups", { name: "QA campus", level: "campus" }); groups.push(campus);
    const hub = await create("life_groups", { name: "QA hub", level: "hub", parent_id: campus }); groups.push(hub);
    const network = await create("life_groups", { name: "QA network", level: "network", parent_id: hub }); groups.push(network);
    community = await create("life_groups", { name: "QA community", level: "community", parent_id: network }); groups.push(community);
    household = await create("life_groups", { name: "QA household", level: "household", parent_id: community }); groups.push(household);
    secondHousehold = await create("life_groups", { name: "QA second household", level: "household", parent_id: community }); groups.push(secondHousehold);
    otherCampus = await create("life_groups", { name: "QA unrelated campus", level: "campus" }); groups.push(otherCampus);
    expect((await call("life_group_members", "POST", { household_id: household, person_key: memberKey })).ok).toBe(true);
    expect((await call(`life_groups?id=eq.${household}`, "PATCH", { leader_person_key: memberKey })).ok).toBe(true);
    for (let i = 0; i < 5; i++) { const id = await create("attendees", { first_name: "QA Group", last_name: `Member ${i}`, is_member: true }); people.push(id); if (i === 0) otherKey = `a:${id}`; expect((await call("life_group_members", "POST", { household_id: household, person_key: `a:${id}` })).ok).toBe(true); }
    for (let i = 0; i < 2; i++) affinity.push(await create("affinity_groups", { name: `QA affinity ${i}`, category: "QA" }));
  });
  afterAll(async () => {
    for (const id of affinity) { await call(`affinity_group_members?group_id=eq.${id}`, "DELETE"); await call(`affinity_groups?id=eq.${id}`, "DELETE"); }
    if (household) await call(`life_groups?id=eq.${household}`, "PATCH", { leader_person_key: null });
    for (const id of groups.slice().reverse()) { await call(`life_group_members?household_id=eq.${id}`, "DELETE"); await call(`life_groups?id=eq.${id}`, "DELETE"); }
    for (const id of people) await call(`attendees?id=eq.${id}`, "DELETE");
  });
  it("allows six household members without a hard cap", async () => {
    const response = await call(`life_group_members?household_id=eq.${household}`);
    expect((await response.json() as unknown[]).length).toBe(6);
  });
  it("enforces one household per person", async () => {
    const response = await call("life_group_members", "POST", { household_id: secondHousehold, person_key: memberKey });
    expect(response.ok).toBe(false);
    expect((await response.json()).code).toBe("23505");
  });
  it("requires household leader membership", async () => {
    expect((await call(`life_groups?id=eq.${secondHousehold}`, "PATCH", { leader_person_key: otherKey })).ok).toBe(false);
  });
  it("requires higher leaders to lead a direct child group", async () => {
    expect((await call(`life_groups?id=eq.${community}`, "PATCH", { leader_person_key: otherKey })).ok).toBe(false);
  });
  it("derives upper-level membership from lower-level leaders and hides assigned people", async () => {
    const leaders = await call("rpc/group_member_names", "POST", { _group_id: community });
    expect(leaders.ok).toBe(true);
    const leaderRows = await leaders.json() as { person_key: string }[];
    expect(leaderRows.map(p => p.person_key)).toContain(memberKey);
    expect(leaderRows.map(p => p.person_key)).not.toContain(otherKey);
    const choices = await call("rpc/group_directory_search", "POST", { _group_id: secondHousehold, _search: "QA Group", _unassigned: true });
    expect(choices.ok).toBe(true);
    expect((await choices.json() as { person_key: string }[]).map(p => p.person_key)).not.toContain(otherKey);
  });
  it("assigns multiple unassigned people together", async () => {
    const first = await create("attendees", { first_name: "QA Multi", last_name: "One", is_member: true }); people.push(first);
    const second = await create("attendees", { first_name: "QA Multi", last_name: "Two", is_member: true }); people.push(second);
    const response = await call("life_group_members", "POST", [{ household_id: secondHousehold, person_key: `a:${first}` }, { household_id: secondHousehold, person_key: `a:${second}` }]);
    expect(response.ok).toBe(true);
    const saved = await call(`life_group_members?household_id=eq.${secondHousehold}&person_key=in.(a:${first},a:${second})`);
    expect((await saved.json() as unknown[]).length).toBe(2);
    const choices = await call("rpc/group_directory_search", "POST", { _group_id: household, _search: "QA Multi", _unassigned: true });
    expect(await choices.json()).toEqual([]);
  });
  it("allows a household directly under a campus", async () => {
    const id = await create("life_groups", { name: "QA direct household", level: "household", parent_id: otherCampus }); groups.push(id);
    const response = await call(`life_groups?id=eq.${id}`);
    expect((await response.json())[0].parent_id).toBe(otherCampus);
  });
  it("creates each level without requiring a parent", async () => {
    for (const level of ["household", "community", "network", "hub"]) {
      const id = await create("life_groups", { name: `QA standalone ${level}`, level }); groups.push(id);
      expect((await (await call(`life_groups?id=eq.${id}`)).json())[0].parent_id).toBeNull();
    }
  });
  it("moves groups later and preserves children when their parent is deleted", async () => {
    const parent = await create("life_groups", { name: "QA removable community", level: "community" }); groups.push(parent);
    const id = await create("life_groups", { name: "QA preserved household", level: "household" }); groups.push(id);
    expect((await call(`life_groups?id=eq.${id}`, "PATCH", { parent_id: parent })).ok).toBe(true);
    expect((await call(`life_groups?id=eq.${parent}`, "DELETE")).ok).toBe(true);
    expect((await (await call(`life_groups?id=eq.${id}`)).json())[0].parent_id).toBeNull();
  });
  it("deleting a household preserves contacts and returns members to the unassigned queue", async () => {
    const id = await create("life_groups", { name: "QA disposable household", level: "household" }); groups.push(id);
    const person = await create("attendees", { first_name: "QA preserved", last_name: "Contact", is_member: true }); people.push(person);
    expect((await call("life_group_members", "POST", { household_id: id, person_key: `a:${person}` })).ok).toBe(true);
    expect((await call(`life_groups?id=eq.${id}`, "PATCH", { leader_person_key: `a:${person}` })).ok).toBe(true);
    expect((await call(`life_groups?id=eq.${id}`, "DELETE")).ok).toBe(true);
    expect(await (await call(`life_group_members?person_key=eq.a:${person}`)).json()).toEqual([]);
    expect((await (await call(`attendees?id=eq.${person}`)).json())[0].id).toBe(person);
  });
  it("allows correcting an empty group level but not converting an occupied household", async () => {
    const id = await create("life_groups", { name: "QA corrected group", level: "hub" }); groups.push(id);
    expect((await call(`life_groups?id=eq.${id}`, "PATCH", { level: "household" })).ok).toBe(true);
    expect((await (await call(`life_groups?id=eq.${id}`)).json())[0].level).toBe("household");
    expect((await call(`life_groups?id=eq.${household}`, "PATCH", { level: "community" })).ok).toBe(false);
  });
  it("rejects a lower-level parent", async () => {
    expect((await call(`life_groups?id=eq.${otherCampus}`, "PATCH", { parent_id: household })).ok).toBe(false);
  });
  it("prevents a household leader moving into an unrelated campus", async () => {
    expect((await call(`life_groups?id=eq.${household}`, "PATCH", { parent_id: otherCampus }, member)).ok).toBe(false);
  });
  it("household leaders cannot see an unrelated campus", async () => {
    const response = await call(`life_groups?id=eq.${otherCampus}`, "GET", undefined, member);
    expect(await response.json()).toEqual([]);
  });
  it("household leaders can edit only their own branch", async () => {
    const own = await call(`life_groups?id=eq.${household}`, "PATCH", { name: "QA edited household" }, member);
    expect((await own.json() as unknown[]).length).toBe(1);
    const other = await call(`life_groups?id=eq.${secondHousehold}`, "PATCH", { name: "Unauthorized" }, member);
    expect(await other.json()).toEqual([]);
  });
  it("leaders cannot appoint their own replacement without parent authority", async () => {
    expect((await call(`life_groups?id=eq.${household}`, "PATCH", { leader_person_key: otherKey }, member)).ok).toBe(false);
  });
  it("does not expose directory names to ordinary members without management access", async () => {
    expect((await call("rpc/group_directory_search", "POST", { _group_id: secondHousehold }, member)).ok).toBe(false);
  });
  it("ordinary members retain household visibility but cannot edit group details", async () => {
    expect((await call(`life_groups?id=eq.${household}`, "PATCH", { leader_person_key: null })).ok).toBe(true);
    const own = await call(`life_groups?id=eq.${household}`, "GET", undefined, member);
    expect((await own.json() as unknown[]).length).toBe(1);
    const update = await call(`life_groups?id=eq.${household}`, "PATCH", { name: "Unauthorized member edit" }, member);
    expect(await update.json()).toEqual([]);
  });
  it("allows optional membership in multiple affinity groups", async () => {
    for (const id of affinity) expect((await call("affinity_group_members", "POST", { group_id: id, person_key: memberKey }, member)).ok).toBe(true);
    const response = await call(`affinity_group_members?person_key=eq.${memberKey}`, "GET", undefined, member);
    expect((await response.json() as unknown[]).length).toBe(2);
  });
  it("prevents joining an affinity group as another person", async () => {
    expect((await call("affinity_group_members", "POST", { group_id: affinity[0], person_key: otherKey }, member)).ok).toBe(false);
  });
});