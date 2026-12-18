import { describe, expect, it } from 'vitest';
import { BADGES, levelDari, xpUntukLevel } from './game';

describe('game', () => {
  it('level konsisten dengan batas xp', () => {
    for (let l = 1; l <= 20; l++) {
      expect(levelDari(xpUntukLevel(l))).toBe(l);
      if (l > 1) expect(levelDari(xpUntukLevel(l) - 1)).toBe(l - 1);
    }
  });
  it('id lencana unik', () => {
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length);
  });
});
