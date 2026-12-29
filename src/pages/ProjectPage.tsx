import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useGetProjectQuery } from '../api/projectsApi';
import { useDeleteTaskMutation, useMoveTaskMutation } from '../api/tasksApi';
import { Task, TaskStatus } from '../types/api';
import { getProgress, getProjectColor } from '../utils/projectStats';
import {
    EMPTY_FILTERS,
    filterTasks,
    getAssignees,
    hasActiveFilters,
    TaskFilterState,
} from '../utils/taskFilters';
import { STATUS_OPTIONS } from '../utils/taskOptions';
import TaskColumn from '../components/TaskColumn';
import TaskFilters from '../components/TaskFilters';
import TaskEditor from '../components/TaskEditor';

const NO_TASKS: Task[] = [];

type Editor = { mode: 'create' } | { mode: 'edit'; task: Task } | null;

const ProjectBoard = ({ id }: { id: string }) => {
    const { data: project, error, isFetching, refetch } = useGetProjectQuery(id);
    const [moveTask] = useMoveTaskMutation();
    const [deleteTask] = useDeleteTaskMutation();

    const [filters, setFilters] = useState<TaskFilterState>(EMPTY_FILTERS);
    const [editor, setEditor] = useState<Editor>(null);
    const [actionError, setActionError] = useState<string | null>(null);

    const items = project?.tasks ?? NO_TASKS;
    const doneCount = items.filter((t) => t.status === 'done').length;

    const visibleTasks = useMemo(() => filterTasks(items, filters), [items, filters]);
    const assignees = useMemo(() => getAssignees(items), [items]);
    const filtering = hasActiveFilters(filters);

    const handleDelete = async (task: Task) => {
        if (!window.confirm(`Delete the task "${task.title}"? This cannot be undone.`)) return;
        setActionError(null);
        const { error } = await deleteTask(task);
        if (error) setActionError(error.message ?? null);
    };

    const handleStatusChange = async (task: Task, status: TaskStatus) => {
        if (task.status === status) return;
        setActionError(null);
        const { error } = await moveTask({ task, status });
        if (error) setActionError(error.message ?? null);
    };

    const handleDrop = (taskId: string, next: TaskStatus) => {
        const task = items.find((t) => t.id === taskId);
        if (task) handleStatusChange(task, next);
    };

    if (!project && error && !isFetching) {
        return (
            <div className="state-box state-box-error" role="alert">
                <p>{error.message}</p>
                <button type="button" className="btn-primary" onClick={refetch}>
                    Try again
                </button>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="state-box" role="status">
                <span className="spinner" />
                Loading project...
            </div>
        );
    }

    const progress = getProgress({ task_count: items.length, done_count: doneCount });

    return (
        <>
            <section className={`project-hero tone-${getProjectColor(project.id)}`}>
                <div className="project-hero-info">
                    <h2 className="project-hero-title">{project.name}</h2>
                    <p className="project-hero-desc">{project.description || 'No description'}</p>
                    <div className="progress" role="progressbar">
                        <div className="progress-fill" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="project-hero-meta">
                        {progress}% complete — {doneCount}/{items.length} tasks done
                    </span>
                </div>
                <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setEditor({ mode: 'create' })}
                >
                    + Add Task
                </button>
            </section>

            <TaskFilters filters={filters} assignees={assignees} onChange={setFilters} />

            {actionError && (
                <div className="alert-banner" role="alert">
                    <span>{actionError}</span>
                    <button type="button" onClick={() => setActionError(null)}>
                        ×
                    </button>
                </div>
            )}

            {filtering && items.length > 0 && visibleTasks.length === 0 && (
                <p className="filter-empty" role="status">
                    No tasks match your filters.{' '}
                    <button
                        type="button"
                        className="btn-link-inline"
                        onClick={() => setFilters(EMPTY_FILTERS)}
                    >
                        Clear filters
                    </button>
                </p>
            )}

            <div className="board">
                {STATUS_OPTIONS.map((column) => (
                    <TaskColumn
                        key={column.value}
                        status={column.value}
                        title={column.label}
                        tasks={visibleTasks.filter((t) => t.status === column.value)}
                        emptyText={filtering ? 'No matching tasks' : 'Drop tasks here'}
                        onDropTask={handleDrop}
                        onEdit={(task) => setEditor({ mode: 'edit', task })}
                        onDelete={handleDelete}
                        onStatusChange={handleStatusChange}
                    />
                ))}
            </div>

            {editor && (
                <TaskEditor
                    projectId={id}
                    task={editor.mode === 'edit' ? editor.task : null}
                    assignees={assignees}
                    onClose={() => setEditor(null)}
                />
            )}
        </>
    );
};

const ProjectPage = () => {
    const { id = '' } = useParams();
    return <ProjectBoard key={id} id={id} />;
};

export default ProjectPage;
