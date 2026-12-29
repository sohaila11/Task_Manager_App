import { describe, expect, it } from 'vitest';
import { getProgress } from './projectStats';

describe('getProgress', () => {
    it('returns the percentage of done tasks', () => {
        expect(getProgress({ task_count: 5, done_count: 2 })).toBe(40);
    });

    it('returns 0 when the project has no tasks', () => {
        expect(getProgress({ task_count: 0, done_count: 0 })).toBe(0);
    });
});
