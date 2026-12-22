import type { OcrObservation } from "../../modules/receipt-ocr";

/** Boxes within this distance (normalized) of the left or right side count as touching it. */
const SIDE_MARGIN = 0.01;

/**
 * True when text with digits touches the left or right side of the image. Printed slips keep a
 * margin, so this means the scanner crop (or the photo) cut the slip: right-aligned amounts and
 * times may have lost digits ("121.570" read as "121.57").
 */
export function digitsAtSideEdge(obs: OcrObservation[]): boolean {
  return obs.some(
    (o) => /\d/.test(o.text) && (o.box.x <= SIDE_MARGIN || o.box.x + o.box.w >= 1 - SIDE_MARGIN),
  );
}
