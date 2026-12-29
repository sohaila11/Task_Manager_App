import { ChangeEvent, FormEvent, useState } from 'react';
import { CreateTaskData, FieldErrors, Task, TaskStatus, TaskPriority } from '../types/api';
import { TaskErrors, validateTask } from '../utils/validation';
import { PRIORITY_ICONS, PRIORITY_OPTIONS, STATUS_OPTIONS } from '../utils/taskOptions';

interface Props {
    task: Task | null;
    assignees: string[];
    submitting: boolean;
    serverError: string | null;
    serverFieldErrors: FieldErrors | null;
    onSubmit: (data: CreateTaskData) => void;
    onCancel: () => void;
    onChange?: () => void;
}

interface FormValues {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    due_date: string;
    assignee_name: string;
}

const toFormValues = (task: Task | null): FormValues => ({
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? 'todo',
    priority: task?.priority ?? 'medium',
    due_date: task?.due_date ?? '',
    assignee_name: task?.assignee_name ?? '',
});

const TaskForm = ({
    task,
    assignees,
    submitting,
    serverError,
    serverFieldErrors,
    onSubmit,
    onCancel,
    onChange,
}: Props) => {
    const [form, setForm] = useState<FormValues>(() => toFormValues(task));
    const [errors, setErrors] = useState<TaskErrors>({});

    const errorFor = (name: keyof FormValues) => errors[name] ?? serverFieldErrors?.[name];
    const titleError = errorFor('title');
    const dueError = errorFor('due_date');

    const handleChange = (
        e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
    ) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        setErrors({});
        onChange?.();
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const found = validateTask(form);
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        onSubmit({
            title: form.title.trim(),
            description: form.description.trim(),
            status: form.status,
            priority: form.priority,
            due_date: form.due_date || null,
            assignee_name: form.assignee_name.trim() || null,
        });
    };

    return (
        <form className="task-form" onSubmit={handleSubmit} noValidate>
            {serverError && (
                <div className="auth-alert" role="alert">
                    {serverError}
                </div>
            )}

            <div className="form-group">
                <label htmlFor="task-title">Title *</label>
                <input
                    id="task-title"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    autoFocus
                />
                {titleError && <span className="field-error">{titleError}</span>}
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label htmlFor="task-status">Status</label>
                    <select
                        id="task-status"
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                    >
                        {STATUS_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                                {o.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="form-group">
                    <label htmlFor="task-priority">Priority</label>
                    <select
                        id="task-priority"
                        name="priority"
                        value={form.priority}
                        onChange={handleChange}
                    >
                        {PRIORITY_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                                {PRIORITY_ICONS[o.value]} {o.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label htmlFor="task-due">Due date</label>
                    <input
                        id="task-due"
                        name="due_date"
                        type="date"
                        value={form.due_date}
                        onChange={handleChange}
                    />
                    {dueError && <span className="field-error">{dueError}</span>}
                </div>
                <div className="form-group">
                    <label htmlFor="task-assignee">Assignee</label>
                    <input
                        id="task-assignee"
                        name="assignee_name"
                        value={form.assignee_name}
                        onChange={handleChange}
                        placeholder="Unassigned"
                        list="task-assignee-options"
                        autoComplete="off"
                    />
                    <datalist id="task-assignee-options">
                        {assignees.map((name) => (
                            <option key={name} value={name} />
                        ))}
                    </datalist>
                </div>
            </div>

            <div className="form-group">
                <label htmlFor="task-description">Description / note</label>
                <textarea
                    id="task-description"
                    name="description"
                    rows={3}
                    value={form.description}
                    onChange={handleChange}
                />
            </div>

            <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={onCancel}>
                    Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                    {submitting ? 'Saving...' : task ? 'Save Changes' : 'Create Task'}
                </button>
            </div>
        </form>
    );
};

export default TaskForm;
