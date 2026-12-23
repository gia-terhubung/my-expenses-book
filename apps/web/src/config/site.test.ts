import { describe, expect, it } from "vitest";
import { playLink } from "./site";

describe("playLink", () => {
  it("adds the campaign as an encoded referrer", () => {
    expect(playLink("https://play.google.com/store/apps/details?id=x", "id-claim")).toBe(
      "https://play.google.com/store/apps/details?id=x&referrer=utm_source%3Dwebsite%26utm_campaign%3Did-claim",
    );
  });
  it("stays null while the store has no listing", () => expect(playLink(null, "id-claim")).toBeNull());
});
