import { useAppDispatch, useAppSelector } from "../store/hooks";
import { useMemo, useState, useCallback } from "react";
import { clearDeleteError, clearSaveError, loadProjects, removeProject, editProject } from "../store/projectsSlice";
import { computeStats } from "../utils/projectStats";
import { Project, CreateProjectData } from "../types/api";
import StateRow from "../components/StateRow";
import ProjectCard from "../components/ProjectCard";
import ProjectForm from "../components/ProjectForm";
import Modal from "../components/Modal";

const DashboardPage = () =>{
   const [editing, setEditing] = useState<Project | null>(null);
   const dispatch = useAppDispatch();
   const { items, status, error, deleteError, saving, saveError, saveFieldErrors} = useAppSelector(state => state.projects);

   const stats = useMemo(()=> computeStats(items), [items]);

    const openEdit = (project: Project) => {
      dispatch(clearSaveError());
      setEditing(project);
   };

   const closeEdit = useCallback(() => {
      if (!saving) setEditing(null);
   }, [saving]);

   const handleEdit = async (data: CreateProjectData) => {
   if (!editing) return;
   const result = await dispatch(editProject({ id: editing.id, data }));
      if (editProject.fulfilled.match(result)) setEditing(null);
   };

   const handleDelete = (project: Project)=>{
      if(!window.confirm(`Delete "${project.name}" and all its tasks?`)) return;
      dispatch(removeProject(project));
   }

   if (status === 'idle' || status === 'loading'){
      return (
         <div className="state-box" role="status">
            <span className="spinner"/>
            Loading projects...
         </div>
      );
   }

   if(status === 'failed'){
      return (
         <div className="state-box state-box-error" role="alert">
            <p>{error}</p>
            <button type="button" className="btn-primary" onClick={()=> dispatch(loadProjects())}>
               Try again
            </button>
         </div>
      );
   }
   

   return( 
      <>
      <StateRow stats={stats}/>
      {deleteError && (
         <div className="auth-alert" role="alert">
            {deleteError}{' '}
            <button type="button" className="btn-link-inline" onClick={()=> dispatch(clearDeleteError())}>
               Dismiss  
            </button>
         </div>
      )}
      <h2 className="section-label">
         Projects
      </h2>
      {items.length === 0 ? (
         <div className="state-box">
            <p>No projects yet. Click &quot;+ New Project&quot; to create your first one.</p>
         </div>
      ) : (
        <ul className="project-grid">
           {items.map((project)=>(
            <ProjectCard key={project.id} project={project} onEdit={openEdit} onDelete={handleDelete}/>
           ))}
        </ul> 
      )}

      {editing && (
         <Modal title="Edit project" onClose={closeEdit}>
            <ProjectForm
               project={editing}
               submitting={saving}
               serverError={saveError}
               serverFieldErrors={saveFieldErrors}
               onSubmit={handleEdit}
               onChange={() => dispatch(clearSaveError())}
            />
         </Modal>
      )}

      </>
   );
}

export default DashboardPage;