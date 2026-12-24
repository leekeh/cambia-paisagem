const BUMPS = 12;

/** Height of the arch at x. Both are fractions of the frame. */
const arch = (x: number) => 0.06 + 0.16 * (2 * x - 1) ** 2;

/** Outline of the stitched frame, in a box of 1 by 1. */
export const scallopPath = [
  `M0 1V${arch(0)}`,
  ...Array.from({ length: BUMPS }, (_, i) => {
    const middle = (i + 0.5) / BUMPS;
    const end = (i + 1) / BUMPS;
    return `Q${middle.toFixed(4)} ${(arch(middle) - 0.09).toFixed(4)} ${end.toFixed(4)} ${arch(end).toFixed(4)}`;
  }),
  "V1Z",
].join("");
