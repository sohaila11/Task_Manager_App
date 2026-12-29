import { ChangeEvent, SubmitEvent, useState } from 'react';
import { ProjectErrors, validateProject } from '../utils/validation';
import { CreateProjectData, FieldErrors, Project } from '../types/api';

interface Props {
    project: Project | null;
    submitting: boolean;
    serverError: string | null;
    serverFieldErrors: FieldErrors | null;
    onSubmit: (data: CreateProjectData) => void;
    onChange: () => void;
}

const ProjectForm = ({
    project,
    submitting,
    serverError,
    serverFieldErrors,
    onSubmit,
    onChange,
}: Props) => {
    const [form, setForm] = useState({
        name: project?.name ?? '',
        description: project?.description ?? '',
    });
    const [validationErrors, setValidationErrors] = useState<ProjectErrors>({});

    const nameError = validationErrors.name ?? serverFieldErrors?.name;

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        setValidationErrors({});
        onChange();
    };

    const handleSubmit = (e: SubmitEvent) => {
        e.preventDefault();
        const errors = validateProject(form);
        setValidationErrors(errors);
        if (Object.keys(errors).length > 0) return;

        onSubmit({
            name: form.name.trim(),
            description: form.description.trim(),
        });
    };

    return (
        <form className="create-project" onSubmit={handleSubmit} noValidate>
            {serverError && (
                <div className="auth-alert" role="alert">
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
                        autoFocus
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
                    {submitting ? 'Saving...' : project ? 'Save Changes' : 'Create Project'}
                </button>
            </div>
        </form>
    );
};

export default ProjectForm;
