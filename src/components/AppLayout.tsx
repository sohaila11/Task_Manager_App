import { Link, NavLink, Outlet, useMatch, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { useCallback, useEffect, useMemo, useState } from "react";
import { addProject, clearSaveError, loadProjects } from "../store/projectsSlice";
import { computeStats, getProjectColor } from "../utils/projectStats";
import { CreateProjectData } from "../types/api";
import { signOut } from "../store/authSlice";
import Modal from "./Modal";
import ProjectForm from "./ProjectForm";
import ThemeToggle from "./ThemeToggle";

const linkClass = ({isActive}: {isActive: boolean})=>
    `sidebar-link${isActive ? ' active' : ''}`;

const AppLayout = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const user = useAppSelector((state)=> state.auth.user);
    const { items, saving, saveError, saveFieldErrors } = useAppSelector( 
        (state) => state.projects,
    );
    const board = useAppSelector((state) => state.tasks);
    const [showCreate, setShowCreate] = useState(false);

    const projectMatch = useMatch('/projects/:id');
    const openProjectId = projectMatch?.params.id;
    const openProject = items.find((p) => p.id === openProjectId);
    const boardLoaded = board.status === 'succeeded' && board.project?.id === openProjectId;
    const projectName = boardLoaded ? board.project?.name : openProject?.name;
    const taskCount = boardLoaded ? board.items.length : openProject?.task_count;
    
    useEffect(()=>{
        dispatch(loadProjects())
    }, [dispatch]);

    const { progress } = useMemo(()=> computeStats(items), [items]);

    const openCreate= () => {
        dispatch(clearSaveError());
        setShowCreate(true);
    };
    const closeCreate = useCallback(()=> { 
        if (!saving) setShowCreate(false);
    }, [saving]);
    
    const handleCreate = async (data: CreateProjectData) => {
        const result = await dispatch(addProject(data));
        if (addProject.fulfilled.match(result)) setShowCreate(false);
    };

    const handleLogout = () => {
        signOut(dispatch);
        navigate('/login');
    };

    return (
        <div className="app-shell">
            <aside className="sidebar">
                <div className="sidebar-brand">
                    TaskFlow
                </div>

                <nav className="sidebar-section">
                    <h2 className="sidebar-heading">Main</h2>
                    <NavLink to="/dashboard" className={linkClass}>
                        Dashboard
                    </NavLink>
                </nav>

                <nav className="sidebar-section">
                    <h2 className="sidebar-heading">Projects</h2>
                    {items.map((project)=> (
                    <NavLink key={project.id} to={`/projects/${project.id}`} className={linkClass}>
                       <span className="dot"/>
                       {project.name}
                    </NavLink>
                    ))}
                    <button type="button" className="sidebar-link" onClick={openCreate}>
                        + New Project
                    </button>
                </nav>

                <div className="sidebar-spacer"/>
                <div className="sidebar-progress">
                    <strong>Overall progress</strong>
                    <span>Based on completed tasks</span>
                    <div className="progress">
                        <div className="progress-fill" style={{width:`${progress}%`}} />
                    </div>
                    <span>{progress}% completed</span>
                </div>
                <ThemeToggle />
                <button type ="button" className="sidebar-logout" onClick={handleLogout}>
                    Logout
                </button>
            </aside>
                <div className="app-main">
                    {openProjectId ? (
                        <header className="topbar topbar-board">
                            <Link to="/dashboard" className="btn-back">← Back</Link>
                            <h1 className="topbar-title topbar-project">
                                <span className={`topbar-dot tone-${getProjectColor(openProjectId)}`} />
                                {projectName ?? 'Project'}
                            </h1>
                            <div className="topbar-actions">
                                {taskCount !== undefined && (
                                    <span className="task-count-pill">
                                        {taskCount} {taskCount === 1 ? 'task' : 'tasks'}
                                    </span>
                                )}
                                <span className="avatar">
                                    {user?.name.charAt(0).toUpperCase()}
                                </span>
                            </div>
                        </header>
                    ) : (
                        <header className="topbar">
                            <h1 className = "topbar-title">Welcome back, {user?.name}</h1>
                            <div className="topbar-actions">
                                <button type="button" className="btn-primary btn-small" onClick={openCreate}>
                                    + New Project
                                </button>
                                <span className="avatar">
                                    {user?.name.charAt(0).toUpperCase()}
                                </span>
                            </div>
                        </header>
                    )}

                    <main className="page">
                        <Outlet />
                    </main>
                </div>    

                {showCreate && (
                    <Modal title="New project" onClose={closeCreate}>
                        <ProjectForm
                            project={null}
                            submitting={saving}
                            serverError={saveError}
                            serverFieldErrors={saveFieldErrors}
                            onSubmit={handleCreate}
                            onChange={() => dispatch(clearSaveError())}
                        />
                    </Modal>
                )}
        </div>
    );
};

export default AppLayout;