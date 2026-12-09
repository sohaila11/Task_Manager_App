import { ChangeEvent, FormEvent, useState } from "react";
import { ProjectErrors, validateProject } from "../utils/validation";
import { CreateProjectData } from "../types/api";
import { FieldErrors } from "../types/api";

 interface Props {
        onCreate:(data: CreateProjectData)=> Promise <boolean>;
        submitting: boolean;
        serverError: string| null;
        serverFieldErrors: FieldErrors | null;
        onChange?: ()=> void;
    }

const CreateProjectForm =({onCreate, submitting, serverError, serverFieldErrors, onChange}: Props)=>{
    const [form, setForm] = useState({name: '', description:''});
    const [validationErrors, setValidationErrors] = useState<ProjectErrors>({});

   const nameError= validationErrors.name?? serverFieldErrors?.name;

   const handleChange = (e: ChangeEvent<HTMLInputElement>)=>{
    const { name, value} = e.target;
    setForm(prev => ({...prev, [name]: value}));
    setValidationErrors({});
    onChange?.();
   };

   const handleSubmit = async (e: FormEvent) =>{
     e.preventDefault();

     const errors = validateProject(form);
     setValidationErrors(errors);
     if (Object.keys(errors).length > 0) return;
     const created = await onCreate({
        name: form.name.trim(),
        description: form.description.trim(),
     });
     if(created) setForm({name:'', description:''});
   };

     return(
        <form className ="create-project" onSubmit={handleSubmit} noValidate>
         <h2 className="section-title">New project</h2>

         {serverError && (
            <div className="auth-alert">
            {serverError}
            </div>
         )}

         <div className="create-project-fields">
            <div className="form-group">
               <label htmlFor="project-name">Name</label>
               <input
                  id="project-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
               />
               {nameError && <span className="field-error">{nameError}</span>}
            </div>
            <div className="form-group">
               <label htmlFor="project-description">Description</label>
               <input
                  id="project-description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  />
            </div>
            <button className="btn-primary" type="submit" disabled={submitting}>
               {submitting ? "Creating..." : "Create Project"}
            </button>
         </div>
        </form>
   )
}

export default CreateProjectForm;