import { EMPTY_FILTERS, hasActiveFilters, TaskFilterState, UNASSIGNED } from '../utils/taskFilters';
import { PRIORITY_ICONS, PRIORITY_OPTIONS } from '../utils/taskOptions';

interface Props {
    filters: TaskFilterState;
    assignees: string[];
    onChange: (filters: TaskFilterState) => void;
}

const TaskFilters = ({ filters, assignees, onChange }: Props) => {
    const update = (patch: Partial<TaskFilterState>) => onChange({ ...filters, ...patch });

    const names =
        filters.assignee && filters.assignee !== UNASSIGNED && !assignees.includes(filters.assignee)
            ? [...assignees, filters.assignee]
            : assignees;

    return (
        <div className="task-filters" role="search">
            <label className="search-box">
                <span className="search-icon">🔍</span>
                <span className="sr-only">Search tasks</span>
                <input
                    type="search"
                    placeholder="Search tasks..."
                    value={filters.search}
                    onChange={(e) => update({ search: e.target.value })}
                />
            </label>

            <select
                className="filter-select"
                value={filters.priority}
                onChange={(e) =>
                    update({ priority: e.target.value as TaskFilterState['priority'] })
                }
            >
                <option value="">All Priorities</option>
                {PRIORITY_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                        {PRIORITY_ICONS[o.value]} {o.label}
                    </option>
                ))}
            </select>

            <select
                className="filter-select"
                value={filters.assignee}
                onChange={(e) => update({ assignee: e.target.value })}
            >
                <option value="">All Members</option>
                {names.map((name) => (
                    <option key={name} value={name}>
                        {name}
                    </option>
                ))}
                <option value={UNASSIGNED}>Unassigned</option>
            </select>

            {hasActiveFilters(filters) && (
                <button type="button" className="btn-clear" onClick={() => onChange(EMPTY_FILTERS)}>
                    Clear
                </button>
            )}
        </div>
    );
};

export default TaskFilters;
