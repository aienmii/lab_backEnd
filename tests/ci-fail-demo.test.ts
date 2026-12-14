import { expect, it } from "vitest";

it("deliberately fails to prove that CI blocks the release", () => {
    expect(1 + 1).toBe(3);
});