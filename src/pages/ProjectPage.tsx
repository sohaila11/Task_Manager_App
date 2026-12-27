import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
    addTask,
    changeTaskStatus,
    clearActionError,
    clearSaveError,
    editTask,
    loadBoard,
    removeTask,
} from "../store/tasksSlice";
import { syncProjectCounts } from "../store/projectsSlice";
import { CreateTaskData, Task, TaskStatus } from "../types/api";
import { getProgress, getProjectColor } from "../utils/projectStats";
import { EMPTY_FILTERS, filterTasks, getAssignees, hasActiveFilters, TaskFilterState } from "../utils/taskFilters";
import { STATUS_OPTIONS } from "../utils/taskOptions";
import TaskColumn from "../components/TaskColumn";
import TaskFilters from "../components/TaskFilters";
import TaskForm from "../components/TaskForm";
import Modal from "../components/Modal";

type Editor = { mode: 'create' } | { mode: 'edit'; task: Task } | null;

const ProjectBoard = ({ id }: { id: string }) => {
    const dispatch = useAppDispatch();
    const { project, items, status, error, saving, saveError, saveFieldErrors, actionError } =
        useAppSelector((state) => state.tasks);

    const [filters, setFilters] = useState<TaskFilterState>(EMPTY_FILTERS);
    const [editor, setEditor] = useState<Editor>(null);

    useEffect(() => {
        dispatch(loadBoard(id));
    }, [id, dispatch]);

    const doneCount = items.filter(t => t.status === 'done').length;

    useEffect(() => {
        if (status === 'succeeded' && project?.id === id) {
            dispatch(syncProjectCounts({ id, task_count: items.length, done_count: doneCount }));
        }
    }, [dispatch, id, status,project?.id, items.length, doneCount]);

    const visibleTasks = useMemo(() => filterTasks(items, filters), [items, filters]);
    const assignees = useMemo(() => getAssignees(items), [items]);
    const filtering = hasActiveFilters(filters);

    const openCreate = () => {
        dispatch(clearSaveError());
        setEditor({ mode: 'create' });
    };
    const openEdit = (task: Task) => {
        dispatch(clearSaveError());
        setEditor({ mode: 'edit', task });
    };
    const closeEditor = useCallback(() => {
    if (!saving) setEditor(null);
    }, [saving]);

    const handleSubmit = async (data: CreateTaskData) => {
        if (!editor) return;
        const result = editor.mode === 'create'
            ? await dispatch(addTask({ projectId: id, data }))
            : await dispatch(editTask({ id: editor.task.id, data }));
        if (addTask.fulfilled.match(result) || editTask.fulfilled.match(result)) setEditor(null);
    };

    const handleDelete = (task: Task) => {
        if (window.confirm(`Delete the task "${task.title}"? This cannot be undone.`)) {
            dispatch(removeTask(task));
        }
    };

    const handleStatusChange = (task: Task, next: TaskStatus) => {
        if (task.status !== next) dispatch(changeTaskStatus({ task, status: next }));
    };

    const handleDrop = (taskId: string, next: TaskStatus) => {
        const task = items.find(t => t.id === taskId);
        if (task) handleStatusChange(task, next);
    };

    if (status === 'failed') {
        return (
            <div className="state-box state-box-error" role="alert">
                <p>{error}</p>
                <button type="button" className="btn-primary" onClick={() => dispatch(loadBoard(id))}>
                    Try again
                </button>
            </div>
        );
    }

    if (status !== 'succeeded' || !project || project.id !== id) {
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
                    <div
                        className="progress"
                        role="progressbar"
                    >
                        <div className="progress-fill" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="project-hero-meta">
                        {progress}% complete — {doneCount}/{items.length} tasks done
                    </span>
                </div>
                <button type="button" className="btn-primary" onClick={openCreate}>
                    + Add Task
                </button>
            </section>

            <TaskFilters filters={filters} assignees={assignees} onChange={setFilters} />

            {actionError && (
                <div className="alert-banner" role="alert">
                    <span>{actionError}</span>
                    <button type="button" onClick={() => dispatch(clearActionError())}>
                        ×
                    </button>
                </div>
            )}

            {filtering && items.length > 0 && visibleTasks.length === 0 && (
                <p className="filter-empty" role="status">
                    No tasks match your filters.{' '}
                    <button type="button" className="btn-link-inline" onClick={() => setFilters(EMPTY_FILTERS)}>
                        Clear filters
                    </button>
                </p>
            )}

            <div className="board">
                {STATUS_OPTIONS.map(column => (
                    <TaskColumn
                        key={column.value}
                        status={column.value}
                        title={column.label}
                        tasks={visibleTasks.filter(t => t.status === column.value)}
                        emptyText={filtering ? 'No matching tasks' : 'Drop tasks here'}
                        onDropTask={handleDrop}
                        onEdit={openEdit}
                        onDelete={handleDelete}
                        onStatusChange={handleStatusChange}
                    />
                ))}
            </div>

            {editor && (
                <Modal title={editor.mode === 'edit' ? 'Edit Task' : 'New Task'} onClose={closeEditor}>
                    <TaskForm
                        task={editor.mode === 'edit' ? editor.task : null}
                        assignees={assignees}
                        submitting={saving}
                        serverError={saveError}
                        serverFieldErrors={saveFieldErrors}
                        onSubmit={handleSubmit}
                        onCancel={closeEditor}
                        onChange={() => dispatch(clearSaveError())}
                    />
                </Modal>
            )}
        </>
    );
};

const ProjectPage = () => {
    const { id = '' } = useParams();
    return <ProjectBoard key={id} id={id} />;
};

export default ProjectPage;