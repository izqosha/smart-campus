import { describe, it, expect } from 'vitest';
import { evaluateDetailed, type Booking } from './booking';
import { NOW, DEFAULT_BOOKINGS } from './fixtures';

// Practice #13, Issue #1 and Issue #2: duration feedback and regression tests.
const fresh = (): Booking[] => [...DEFAULT_BOOKINGS];

describe('Issue #2: duration boundaries (AC2, AC6)', () => {
  it('D01 0 minutes is rejected as an invalid range, not as too long', () => {
    const r = evaluateDetailed(720, 720, NOW, false, fresh());
    expect(r.kind).toBe('unavailable');
    expect(r.reasonCode).toBe('INVALID_RANGE');
  });

  it('D02 exactly 120 minutes is available', () => {
    const r = evaluateDetailed(720, 840, NOW, false, fresh());
    expect(r.kind).toBe('available');
    expect(r.reasonCode).toBe('AVAILABLE');
  });

  it('D03 121 minutes is rejected with TOO_LONG', () => {
    const r = evaluateDetailed(720, 841, NOW, false, fresh());
    expect(r.kind).toBe('unavailable');
    expect(r.reasonCode).toBe('TOO_LONG');
  });

  it('D04 121-minute message states the length, the limit and the latest valid end time', () => {
    const r = evaluateDetailed(720, 841, NOW, false, fresh());
    expect(r.kind === 'unavailable' && r.reason).toBe(
      'This slot is 121 minutes long, but the maximum is 120 minutes. Choose an end time no later than 14:00.'
    );
  });

  it('D05 suggested end time follows the start time (11:30 -> 13:30)', () => {
    const r = evaluateDetailed(690, 811, NOW, false, fresh());
    expect(r.kind === 'unavailable' && r.reason).toContain('no later than 13:30');
  });
});

describe('Issue #2: other rules are unchanged (AC3, AC4, AC5)', () => {
  it('D06 overlap is still rejected', () => {
    expect(evaluateDetailed(630, 690, NOW, false, fresh()).reasonCode).toBe('OVERLAP');
  });

  it('D07 blocked room is still rejected, even for 121 minutes', () => {
    expect(evaluateDetailed(720, 841, NOW, true, fresh()).reasonCode).toBe('BLOCKED');
  });

  it('D08 adjacent intervals (09:30-10:00 and 11:00-12:00) are still available', () => {
    expect(evaluateDetailed(570, 600, NOW, false, fresh()).kind).toBe('available');
    expect(evaluateDetailed(660, 720, NOW, false, fresh()).kind).toBe('available');
  });

  it('D09 existing bookings are unchanged after 0, 120 and 121-minute checks', () => {
    const list = fresh();
    const before = JSON.stringify(list);
    const fixtureBefore = JSON.stringify(DEFAULT_BOOKINGS);
    evaluateDetailed(720, 720, NOW, false, list);
    evaluateDetailed(720, 840, NOW, false, list);
    evaluateDetailed(720, 841, NOW, false, list);
    expect(JSON.stringify(list)).toBe(before);
    expect(JSON.stringify(DEFAULT_BOOKINGS)).toBe(fixtureBefore);
  });
});
