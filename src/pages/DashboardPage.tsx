import { useMemo, useState } from 'react';
import { useDeleteProjectMutation, useGetProjectsQuery } from '../api/projectsApi';
import { computeStats } from '../utils/projectStats';
import { Project } from '../types/api';
import StatsRow from '../components/StatsRow';
import ProjectCard from '../components/ProjectCard';
import ProjectEditor from '../components/ProjectEditor';

const DashboardPage = () => {
    const { data: projects, error, isFetching, refetch } = useGetProjectsQuery();
    const [deleteProject] = useDeleteProjectMutation();
    const [editing, setEditing] = useState<Project | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    const stats = useMemo(() => computeStats(projects ?? []), [projects]);

    const handleDelete = async (project: Project) => {
        if (!window.confirm(`Delete "${project.name}" and all its tasks?`)) return;
        setDeleteError(null);
        const { error } = await deleteProject(project);
        if (error) setDeleteError(error.message ?? null);
    };

    if (!projects && error && !isFetching) {
        return (
            <div className="state-box state-box-error" role="alert">
                <p>{error.message}</p>
                <button type="button" className="btn-primary" onClick={refetch}>
                    Try again
                </button>
            </div>
        );
    }

    if (!projects) {
        return (
            <div className="state-box" role="status">
                <span className="spinner" />
                Loading projects...
            </div>
        );
    }

    return (
        <>
            <StatsRow stats={stats} />
            {deleteError && (
                <div className="auth-alert" role="alert">
                    {deleteError}{' '}
                    <button
                        type="button"
                        className="btn-link-inline"
                        onClick={() => setDeleteError(null)}
                    >
                        Dismiss
                    </button>
                </div>
            )}
            <h2 className="section-label">Projects</h2>
            {projects.length === 0 ? (
                <div className="state-box">
                    <p>
                        No projects yet. Click &quot;+ New Project&quot; to create your first one.
                    </p>
                </div>
            ) : (
                <ul className="project-grid">
                    {projects.map((project) => (
                        <ProjectCard
                            key={project.id}
                            project={project}
                            onEdit={setEditing}
                            onDelete={handleDelete}
                        />
                    ))}
                </ul>
            )}

            {editing && <ProjectEditor project={editing} onClose={() => setEditing(null)} />}
        </>
    );
};

export default DashboardPage;
