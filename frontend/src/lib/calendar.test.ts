import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays, collectEvents, endTime, monthGrid, shiftMonth } from "./calendar.ts";
import type { BoardTask, Sprint } from "../types/board";
import type { Meeting } from "../types/calendar";

test("addDays and shiftMonth cross month and year boundaries", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  assert.equal(shiftMonth("2026-12", 1), "2027-01");
  assert.equal(shiftMonth("2026-01", -1), "2025-12");
});

test("monthGrid is six Monday-first weeks covering the month", () => {
  const grid = monthGrid("2026-12");
  assert.equal(grid.length, 42);
  assert.equal(grid[0], "2026-11-30");
  assert.ok(grid.includes("2026-12-31"));
});

test("endTime adds the duration and caps at 23:59", () => {
  assert.equal(endTime("09:30", 45), "10:15");
  assert.equal(endTime("23:00", 120), "23:59");
});

test("collectEvents groups by day and orders meetings before due dates", () => {
  const meetings = [{ id: "m1", title: "Standup", date: "2026-12-30", startTime: "09:00" }] as unknown as Meeting[];
  const tasks = [{ id: "t1", title: "Ship", dueDate: "2026-12-30" }, { id: "t2", title: "No date" }] as unknown as BoardTask[];
  const sprints = [{ id: "s1", name: "Sprint 1", startDate: "2026-12-30", endDate: "2027-01-10" }] as unknown as Sprint[];
  const byDay = collectEvents(meetings, tasks, sprints);
  assert.deepEqual(byDay.get("2026-12-30")?.map((e) => e.kind), ["meeting", "due", "sprint-start"]);
  assert.equal(byDay.get("2027-01-10")?.[0].label, "Sprint 1 ends");
  assert.equal(byDay.size, 2);
});
