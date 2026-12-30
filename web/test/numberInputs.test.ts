import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Every box that takes a number opens a phone's number pad, not the full symbol keyboard (user
// 2026-12-29: "should be across the whole site"). type="number" alone does not do that on an iPhone.
// "decimal", never "numeric": the G2G rate and small unit prices need the separator key, which the
// iPhone's numeric pad leaves out.
const SRC = fileURLToPath(new URL("../src/", import.meta.url));

/** Each `<input ... />` tag in the app's components, with the file it is in. */
const inputs = readdirSync(SRC, { recursive: true, encoding: "utf-8" })
  .filter((f) => f.endsWith(".svelte"))
  .flatMap((file) => [...readFileSync(SRC + file, "utf-8").matchAll(/<input\b[\s\S]*?\/>/g)].map(([tag]) => ({ file, tag })));

describe("number inputs", () => {
  const numbers = inputs.filter(({ tag }) => tag.includes('type="number"'));

  it("finds the site's number boxes", () => {
    expect(numbers.length).toBeGreaterThanOrEqual(6); // four in the Your values bar, the price cell, the tap price
  });

  it("asks for the decimal number pad on every one", () => {
    expect(numbers.filter(({ tag }) => !tag.includes('inputmode="decimal"')).map(({ file, tag }) => `${file}: ${tag.slice(0, 60)}`)).toEqual([]);
  });

  it("has no text box standing in for a number box", () => {
    expect(inputs.filter(({ tag }) => !/type="(number|checkbox)"/.test(tag)).map(({ file }) => file)).toEqual([]);
  });
});
