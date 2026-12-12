import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { getCompletedExperienceYears } from './experienceYears';

const atUtc = (
  year: number,
  monthIndex: number,
  day: number,
  hours = 0,
  minutes = 0,
  seconds = 0,
) => new Date(Date.UTC(year, monthIndex, day, hours, minutes, seconds));

describe('completed experience years', () => {
  test('31 August 2026 returns 6', () => {
    assert.equal(getCompletedExperienceYears(atUtc(2026, 7, 31)), 6);
    // 23:00 UTC is already 1 September in UTC+2, so a local clock would return 7.
    assert.equal(getCompletedExperienceYears(atUtc(2026, 7, 31, 23, 0, 0)), 6);
  });

  test('1 September 2026 returns 7', () => {
    assert.equal(getCompletedExperienceYears(atUtc(2026, 8, 1)), 7);
  });

  test('9 December 2026 returns 7', () => {
    assert.equal(getCompletedExperienceYears(atUtc(2026, 11, 9)), 7);
  });

  test('dates before the career start clamp at 0', () => {
    assert.equal(getCompletedExperienceYears(atUtc(2019, 7, 31, 23, 59, 59)), 0);
    assert.equal(getCompletedExperienceYears(atUtc(2010, 0, 1)), 0);
  });
});
