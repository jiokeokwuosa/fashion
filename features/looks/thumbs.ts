import type { SuggestionLook } from "./schema";

export function attachLookThumbnails(
  looks: SuggestionLook[],
  items: { id: string; thumbnailUrl: string | null }[],
): SuggestionLook[] {
  const thumbs = new Map(items.map((item) => [item.id, item.thumbnailUrl]));
  return looks.map((look) => ({
    ...look,
    pieces: look.pieces.map((piece) => ({
      ...piece,
      thumbnailUrl: thumbs.get(piece.itemId) ?? piece.thumbnailUrl ?? null,
    })),
    thirdPiece: look.thirdPiece
      ? {
          ...look.thirdPiece,
          thumbnailUrl: look.thirdPiece.itemId
            ? (thumbs.get(look.thirdPiece.itemId) ??
              look.thirdPiece.thumbnailUrl ??
              null)
            : null,
        }
      : null,
  }));
}
