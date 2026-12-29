import { expect, it } from 'vitest';
import { task } from '../test/data';
import { EMPTY_FILTERS, filterTasks, UNASSIGNED } from './taskFilters';

const saraTask = task;
const freeTask = { ...task, id: 't2', priority: 'low' as const, assignee_name: null };
const tasks = [saraTask, freeTask];

it('returns all tasks when there are no filters', () => {
    expect(filterTasks(tasks, EMPTY_FILTERS)).toEqual(tasks);
});

it('filters by priority', () => {
    expect(filterTasks(tasks, { ...EMPTY_FILTERS, priority: 'low' })).toEqual([freeTask]);
});

it('filters by assignee', () => {
    expect(filterTasks(tasks, { ...EMPTY_FILTERS, assignee: 'Sara' })).toEqual([saraTask]);
    expect(filterTasks(tasks, { ...EMPTY_FILTERS, assignee: UNASSIGNED })).toEqual([freeTask]);
});

it('shows only tasks that match all the filters', () => {
    expect(filterTasks(tasks, { ...EMPTY_FILTERS, priority: 'low', assignee: 'Sara' })).toEqual([]);
});
