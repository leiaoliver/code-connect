/**
 * Turns typed text into a `to_tsquery()` expression where every word must
 * appear, and the start of it is enough: "node.js ace" -> "node:* & js:* & ace:*".
 * Keeps only letters and digits, so no operator reaches PostgreSQL.
 */
export function toPrefixQuery(text: string): string {
  const words = text.normalize('NFC').match(/[\p{L}\p{N}]+/gu) ?? [];
  return words.map((word) => `${word}:*`).join(' & ');
}
