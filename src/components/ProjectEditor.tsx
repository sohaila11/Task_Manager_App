import { toFormErrors } from '../api/failure';
import { useAddProjectMutation, useEditProjectMutation } from '../api/projectsApi';
import { CreateProjectData, Project } from '../types/api';
import Modal from './Modal';
import ProjectForm from './ProjectForm';

interface Props {
    project: Project | null;
    onClose: () => void;
}

/** The project window. It creates when `project` is null and edits otherwise. */
const ProjectEditor = ({ project, onClose }: Props) => {
    const [addProject, adding] = useAddProjectMutation();
    const [editProject, editing] = useEditProjectMutation();
    const { isLoading, error, reset } = project ? editing : adding;

    const handleClose = () => {
        if (!isLoading) onClose();
    };

    const handleSubmit = async (data: CreateProjectData) => {
        const result = project
            ? await editProject({ id: project.id, data })
            : await addProject(data);
        if (!result.error) onClose();
    };

    return (
        <Modal title={project ? 'Edit project' : 'New project'} onClose={handleClose}>
            <ProjectForm
                project={project}
                submitting={isLoading}
                {...toFormErrors(error)}
                onSubmit={handleSubmit}
                onChange={reset}
            />
        </Modal>
    );
};

export default ProjectEditor;