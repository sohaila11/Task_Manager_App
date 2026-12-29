import { DragEvent, useState } from 'react';
import { Task, TaskStatus } from '../types/api';
import { formatShortDate, isOverdue } from '../utils/format';
import { priorityLabel, STATUS_OPTIONS } from '../utils/taskOptions';

export interface TaskCardHandlers {
    onEdit: (task: Task) => void;
    onDelete: (task: Task) => void;
    onStatusChange: (task: Task, status: TaskStatus) => void;
}

interface Props extends TaskCardHandlers {
    task: Task;
}

const TaskCard = ({ task, onEdit, onDelete, onStatusChange }: Props) => {
    const [dragging, setDragging] = useState(false);

    const done = task.status === 'done';
    const overdue = isOverdue(task.due_date, task.status);
    const priority = priorityLabel(task.priority);

    const handleDragStart = (e: DragEvent<HTMLLIElement>) => {
        e.dataTransfer.setData('text/plain', task.id);
        e.dataTransfer.effectAllowed = 'move';
        setDragging(true);
    };

    const classes = ['task-card', done && 'is-done', dragging && 'is-dragging']
        .filter(Boolean)
        .join(' ');

    return (
        <li
            className={classes}
            draggable
            onDragStart={handleDragStart}
            onDragEnd={() => setDragging(false)}
        >
            <div className="task-card-top">
                <span
                    className={`priority-dot priority-${task.priority}`}
                    role="img"
                    title={`${priority} priority`}
                />
                <div className="task-actions">
                    <button
                        type="button"
                        className="task-action"
                        title="Edit"
                        onClick={() => onEdit(task)}
                    >
                        ✎
                    </button>
                    <button
                        type="button"
                        className="task-action task-action-danger"
                        title="Delete"
                        onClick={() => onDelete(task)}
                    >
                        ×
                    </button>
                </div>
            </div>

            <h3 className="task-title">{task.title}</h3>

            {task.description && (
                <p className="task-desc">
                    <span>📝</span>
                    {task.description}
                </p>
            )}

            {(task.assignee_name || task.due_date) && (
                <div className="task-chips">
                    {task.assignee_name && (
                        <span className="task-chip chip-assignee" title="Assignee">
                            <span>👤</span>
                            {task.assignee_name}
                        </span>
                    )}
                    {task.due_date && (
                        <span
                            className={`task-chip chip-due${overdue ? ' is-overdue' : ''}`}
                            title={overdue ? 'Overdue' : 'Due date'}
                        >
                            <span>📅</span>
                            {overdue && <span className="sr-only">Overdue, due </span>}
                            {formatShortDate(task.due_date)}
                        </span>
                    )}
                </div>
            )}

            <div className="task-card-foot">
                <select
                    className={`status-select status-${task.status}`}
                    value={task.status}
                    onChange={(e) => onStatusChange(task, e.target.value as TaskStatus)}
                >
                    {STATUS_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                            {o.label}
                        </option>
                    ))}
                </select>
            </div>
        </li>
    );
};

export default TaskCard;
