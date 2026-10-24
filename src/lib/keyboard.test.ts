import { describe, expect, it } from 'vitest';
import { keyPosition } from './keyboard';

describe('keyPosition', () => {
  it('places letters on a staggered qwerty grid', () => {
    expect(keyPosition('q')).toEqual({ row: 0, col: 0 });
    expect(keyPosition('a')).toEqual({ row: 1, col: 0.5 });
    expect(keyPosition('z')).toEqual({ row: 2, col: 1 });
    expect(keyPosition('p')).toEqual({ row: 0, col: 9 });
  });

  it('ignores case', () => {
    expect(keyPosition('A')).toEqual(keyPosition('a'));
  });

  it('puts space on the bottom row centre', () => {
    expect(keyPosition(' ')).toEqual({ row: 3, col: 4.5 });
  });

  it('maps . and , to the bottom letter row', () => {
    expect(keyPosition(',')).toEqual({ row: 2, col: 8 });
    expect(keyPosition('.')).toEqual({ row: 2, col: 9 });
  });

  it('returns null for characters with no key', () => {
    expect(keyPosition('€')).toBeNull();
  });
});
