export interface KeyPosition {
  row: number;
  col: number;
}

const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm,.'];
const stagger = [0, 0.5, 1];

/** Grid position of the key that types `ch`, or null when no key applies. Case-insensitive. */
export function keyPosition(ch: string): KeyPosition | null {
  if (ch === ' ') return { row: 3, col: 4.5 };
  const c = ch.toLowerCase();
  for (let row = 0; row < rows.length; row++) {
    const i = rows[row].indexOf(c);
    if (i >= 0) return { row, col: i + stagger[row] };
  }
  return null;
}
