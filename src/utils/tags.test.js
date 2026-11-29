import { describe, it, expect } from "vitest";
import { parseTags, getAllTags, MAX_TAGS } from "./tags.js";

describe("parseTags", () => {
  it("splits on commas and trims spaces", () => {
    expect(parseTags(" Goa Trip ,Work")).toEqual(["Goa Trip", "Work"]);
  });

  it("drops empty tags and duplicates (any case)", () => {
    expect(parseTags("Work, , work, WORK")).toEqual(["Work"]);
  });

  it("returns an empty list for empty text", () => {
    expect(parseTags("")).toEqual([]);
  });

  it("keeps at most 5 tags of 20 characters", () => {
    const tags = parseTags("a,b,c,d,e,f,g");
    expect(tags).toHaveLength(MAX_TAGS);
    expect(parseTags("x".repeat(50))[0]).toHaveLength(20);
  });
});

describe("getAllTags", () => {
  it("lists every tag once, A–Z, and ignores items without tags", () => {
    const list = [{ tags: ["Work", "Goa Trip"] }, { tags: ["Work"] }, {}];
    expect(getAllTags(list)).toEqual(["Goa Trip", "Work"]);
  });
});
