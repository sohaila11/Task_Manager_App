import { toFormErrors } from '../api/failure';
import { useAddTaskMutation, useEditTaskMutation } from '../api/tasksApi';
import { CreateTaskData, Task } from '../types/api';
import Modal from './Modal';
import TaskForm from './TaskForm';

interface Props {
    projectId: string;
    task: Task | null;
    assignees: string[];
    onClose: () => void;
}

/** The task window. It creates when `task` is null and edits otherwise. */
const TaskEditor = ({ projectId, task, assignees, onClose }: Props) => {
    const [addTask, adding] = useAddTaskMutation();
    const [editTask, editing] = useEditTaskMutation();
    const { isLoading, error, reset } = task ? editing : adding;

    const handleClose = () => {
        if (!isLoading) onClose();
    };

    const handleSubmit = async (data: CreateTaskData) => {
        const result = task
            ? await editTask({ task, data })
            : await addTask({ projectId, data });
        if (!result.error) onClose();
    };

    return (
        <Modal title={task ? 'Edit Task' : 'New Task'} onClose={handleClose}>
            <TaskForm
                task={task}
                assignees={assignees}
                submitting={isLoading}
                {...toFormErrors(error)}
                onSubmit={handleSubmit}
                onCancel={handleClose}
                onChange={reset}
            />
        </Modal>
    );
};

export default TaskEditor;