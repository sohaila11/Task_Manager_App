import { Link, NavLink, Outlet, useMatch, useNavigate } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { signOut } from '../api/api';
import { useGetProjectsQuery } from '../api/projectsApi';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { computeStats, getProjectColor } from '../utils/projectStats';
import ProjectEditor from './ProjectEditor';
import ThemeToggle from './ThemeToggle';

const linkClass = ({ isActive }: { isActive: boolean }) =>
    `sidebar-link${isActive ? ' active' : ''}`;

const AppLayout = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const user = useAppSelector((state) => state.auth.user);
    const { data: projects } = useGetProjectsQuery();
    const [showCreate, setShowCreate] = useState(false);

    const openProjectId = useMatch('/projects/:id')?.params.id;
    const openProject = projects?.find((p) => p.id === openProjectId);
    const taskCount = openProject?.task_count;

    const { progress } = useMemo(() => computeStats(projects ?? []), [projects]);

    const openCreate = () => setShowCreate(true);

    const handleLogout = () => {
        signOut(dispatch);
        navigate('/login');
    };

    return (
        <div className="app-shell">
            <aside className="sidebar">
                <div className="sidebar-brand">TaskFlow</div>

                <nav className="sidebar-section">
                    <h2 className="sidebar-heading">Main</h2>
                    <NavLink to="/dashboard" className={linkClass}>
                        Dashboard
                    </NavLink>
                </nav>

                <nav className="sidebar-section">
                    <h2 className="sidebar-heading">Projects</h2>
                    {projects?.map((project) => (
                        <NavLink
                            key={project.id}
                            to={`/projects/${project.id}`}
                            className={linkClass}
                        >
                            <span className="dot" />
                            {project.name}
                        </NavLink>
                    ))}
                    <button type="button" className="sidebar-link" onClick={openCreate}>
                        + New Project
                    </button>
                </nav>

                <div className="sidebar-spacer" />
                <div className="sidebar-progress">
                    <strong>Overall progress</strong>
                    <span>Based on completed tasks</span>
                    <div className="progress">
                        <div className="progress-fill" style={{ width: `${progress}%` }} />
                    </div>
                    <span>{progress}% completed</span>
                </div>
                <ThemeToggle />
                <button type="button" className="sidebar-logout" onClick={handleLogout}>
                    Logout
                </button>
            </aside>
            <div className="app-main">
                {openProjectId ? (
                    <header className="topbar topbar-board">
                        <Link to="/dashboard" className="btn-back">
                            ← Back
                        </Link>
                        <h1 className="topbar-title topbar-project">
                            <span className={`topbar-dot tone-${getProjectColor(openProjectId)}`} />
                            {openProject?.name ?? 'Project'}
                        </h1>
                        <div className="topbar-actions">
                            {taskCount !== undefined && (
                                <span className="task-count-pill">
                                    {taskCount} {taskCount === 1 ? 'task' : 'tasks'}
                                </span>
                            )}
                            <span className="avatar">{user?.name.charAt(0).toUpperCase()}</span>
                        </div>
                    </header>
                ) : (
                    <header className="topbar">
                        <h1 className="topbar-title">Welcome back, {user?.name}</h1>
                        <div className="topbar-actions">
                            <button
                                type="button"
                                className="btn-primary btn-small"
                                onClick={openCreate}
                            >
                                + New Project
                            </button>
                            <span className="avatar">{user?.name.charAt(0).toUpperCase()}</span>
                        </div>
                    </header>
                )}

                <main className="page">
                    <Outlet />
                </main>
            </div>

            {showCreate && <ProjectEditor project={null} onClose={() => setShowCreate(false)} />}
        </div>
    );
};

export default AppLayout;
