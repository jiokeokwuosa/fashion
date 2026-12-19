import type { SuggestionLook } from "./schema";

export function visibleLooks(
  looks: SuggestionLook[],
  fabricsToAvoid: string[],
) {
  const avoided = new Set(fabricsToAvoid.map((fabric) => fabric.toLowerCase()));
  return looks.filter((look) => {
    const fabrics = [
      ...look.pieces.map((piece) => piece.fabric),
      look.thirdPiece?.fabric ?? null,
    ];
    return fabrics.every(
      (fabric) => !fabric || !avoided.has(fabric.toLowerCase()),
    );
  });
}
