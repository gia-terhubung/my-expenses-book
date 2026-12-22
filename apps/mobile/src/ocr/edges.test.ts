import type { OcrObservation } from "../../modules/receipt-ocr";
import { digitsAtSideEdge } from "./edges";

function obs(text: string, x: number, w: number): OcrObservation {
  return { text, box: { x, y: 0.5, w, h: 0.03 }, confidence: 1 };
}

describe("digitsAtSideEdge", () => {
  it("is true when an amount runs into the right edge (receipt cut by the scanner crop)", () => {
    expect(digitsAtSideEdge([obs("Total", 0.05, 0.2), obs("121.57", 0.8, 0.2)])).toBe(true);
  });

  it("is true when digits start at the left edge", () => {
    expect(digitsAtSideEdge([obs("0 Dec 2026", 0, 0.3)])).toBe(true);
  });

  it("is false when the text keeps a margin", () => {
    expect(digitsAtSideEdge([obs("Total", 0.05, 0.2), obs("121.570", 0.7, 0.25)])).toBe(false);
  });

  it("ignores words without digits at the edge", () => {
    expect(digitsAtSideEdge([obs("KURNIAWAN", 0.75, 0.25)])).toBe(false);
  });
});
