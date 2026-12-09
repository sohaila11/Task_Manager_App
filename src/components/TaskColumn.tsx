import { DragEvent, useId, useState } from "react";
import { Task, TaskStatus } from "../types/api";
import TaskCard, { TaskCardHandlers } from "./TaskCard";

interface Props extends TaskCardHandlers {
    status: TaskStatus;
    title: string;
    tasks: Task[];
    emptyText: string;
    onDropTask: (taskId: string, status: TaskStatus) => void;
}

const TaskColumn = ({ status, title, tasks, emptyText, onDropTask, ...cardHandlers }: Props) => {
    const headingId = useId();
    const [isOver, setIsOver] = useState(false);

    const handleDragOver = (e: DragEvent<HTMLElement>) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (!isOver) setIsOver(true);
    };

    const handleDragLeave = (e: DragEvent<HTMLElement>) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsOver(false);
    };

    const handleDrop = (e: DragEvent<HTMLElement>) => {
        e.preventDefault();
        setIsOver(false);
        const taskId = e.dataTransfer.getData('text/plain');
        if (taskId) onDropTask(taskId, status);
    };

    return (
        <section
            className={`column${isOver ? ' is-over' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            <h2 className="column-title" id={headingId}>
                <span>{title}</span>
                <span className="column-count">
                    {tasks.length}
                </span>
            </h2>

            {tasks.length > 0 && (
                <ul className="task-list">
                    {tasks.map(task => (
                        <TaskCard key={task.id} task={task} {...cardHandlers} />
                    ))}
                </ul>
            )}

            {(tasks.length === 0 || isOver) && (
                <div className="column-drop">{tasks.length === 0 ? emptyText : 'Drop here'}</div>
            )}
        </section>
    );
};

export default TaskColumn;