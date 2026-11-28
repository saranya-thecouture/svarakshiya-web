import { describe, expect, it } from "vitest";
import { COURSES } from "@/data/courses";
import { DEFAULT_FILTERS, filterCourses } from "@/lib/course-filters";

const ids = (f: Partial<typeof DEFAULT_FILTERS>) =>
  filterCourses(COURSES, { ...DEFAULT_FILTERS, ...f }).map((c) => c.id);

describe("course filters", () => {
  it("All shows all 7 courses", () => {
    expect(ids({})).toHaveLength(7);
  });
  it("In Progress shows only the two demo courses in progress", () => {
    expect(ids({ status: "in-progress" })).toEqual(["princess-katori", "measurement-lab"]);
  });
  it("Expired shows nothing", () => {
    expect(ids({ status: "expired" })).toEqual([]);
  });
  it("Locked / Upgrade shows the two Boutique Pro courses", () => {
    expect(ids({ status: "locked" })).toEqual(["boutique-pricing", "neckline-collar"]);
  });
  it("filters by program", () => {
    expect(ids({ programs: ["Live Masterclasses (Zoom)"] })).toEqual(["kurti-masterclass"]);
  });
  it("filters by duration", () => {
    expect(ids({ durations: ["1 - 3 hours (Live Masterclass)"] })).toEqual([
      "kurti-masterclass",
      "sleeve-armhole",
    ]);
  });
  it("searches titles case-insensitively and finds nothing for unknown terms", () => {
    expect(ids({ query: "katori" })).toEqual(["princess-katori"]);
    expect(ids({ query: "zzzz" })).toEqual([]);
  });
});
