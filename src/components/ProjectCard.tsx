import { getProgress, getProjectColor } from "../utils/projectStats";
import type { Project } from '../types/api';
import { Link } from "react-router-dom";

interface Props {
    project: Project;
    onEdit: (project: Project) => void;
    onDelete: (project: Project) => void;
}

const ProjectCard = ({ project, onEdit, onDelete }: Props) => {
    const progress = getProgress(project);
    const taskLabel = project.task_count === 1 ? '1 task' : `${project.task_count} tasks`;

    return (
        <li className={`project-card tone-${getProjectColor(project.id)}`}>
            <Link to={`/projects/${project.id}`} className="project-card-link">
                <div className="project-card-top">
                    <span className="badge">
                        {project.name.charAt(0).toUpperCase()}
                    </span>
                </div>

                <div className="project-card-body">
                    <h2 className="project-card-title">{project.name}</h2>
                    <p className="project-card-desc">{project.description || 'No description'}</p>

                    <div
                        className="progress"
                        role="progressbar"
                    >
                        <div className="progress-fill" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="project-card-foot">
                        {progress}% completed . {taskLabel}
                    </span>
                </div>
            </Link>
            <button
                type="button"
                className="project-card-edit"
                onClick={() => onEdit(project)}
            >
                ✎
            </button>
            <button type="button" className="project-card-delete" onClick={() => onDelete(project)}> x </button>
        </li>
    );
};

export default ProjectCard;