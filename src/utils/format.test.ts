import { afterEach, describe, expect, it, vi } from 'vitest';
import { isOverdue } from './format';

afterEach(() => {
    vi.unstubAllEnvs();
});

describe('isOverdue', () => {
    it('turns overdue at midnight in Cairo, not at midnight UTC', () => {
        vi.stubEnv('TZ', 'Africa/Cairo');
        const beforeMidnight = new Date('2026-12-29T23:59:00+02:00');
        const afterMidnight = new Date('2026-12-30T00:30:00+02:00');

        expect(isOverdue('2026-12-29', 'todo', beforeMidnight)).toBe(false);
        expect(isOverdue('2026-12-29', 'todo', afterMidnight)).toBe(true);
    });

    it('is never overdue when the task is done or has no due date', () => {
        const today = new Date('2026-12-30T12:00:00Z');

        expect(isOverdue('2026-12-01', 'done', today)).toBe(false);
        expect(isOverdue(null, 'todo', today)).toBe(false);
    });
});
