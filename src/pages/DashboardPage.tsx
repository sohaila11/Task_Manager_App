import { useAppDispatch, useAppSelector } from "../store/hooks";
import { useMemo } from "react";
import { clearDeleteError, loadProjects, removeProject } from "../store/projectsSlice";
import { computeStats } from "../utils/projectStats";
import { Project } from "../types/api";
import StatsRow from "../components/StateRow";
import ProjectCard from "../components/ProjectCard";

const dashboardPage = () =>{
   const dispatch = useAppDispatch();
   const { items, status, error, deleteError}=
   useAppSelector(state => state.projects);

   const stats = useMemo(()=> computeStats(items), [items]);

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
      <StatsRow stats={stats}/>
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
            <p>No projects yet. CLick &quot;+ New Project&quot; to create your first one.</p>
         </div>
      ) : (
        <ul className="project-grid">
           {items.map((project)=>(
            <ProjectCard key={project.id} project={project} onDelete={handleDelete}/>
           ))}
        </ul> 
      )}
      </>
   );
}

export default dashboardPage;