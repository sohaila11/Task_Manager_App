import { useEffect } from "react";
import { CreateProjectData } from "../api/api";
import { FieldErrors } from "../types/api";
import CreateProjectForm from "./CreateProjectForm";

interface Props {
    onClose: () => void;
    onCreate: (data: CreateProjectData) => Promise<boolean>;
    submitting: boolean;
    serverError: string | null;
    serverFieldErrors: FieldErrors | null;
    onChange?: () => void;
}
const NewProjectModal = ({onClose, ...formProps}: Props) =>{
    useEffect(()=> {
        const onKeyDown = (e: KeyboardEvent)=> {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', onKeyDown);
        return ()=> document.removeEventListener('keydown', onKeyDown); 
    }, [onClose]);

    return (
        <div className="modal-backdrop" onMouseDown= {(e) => {
            if (e.target === e.currentTarget) onClose();
        }}>
            <div className="modal" role="dialog">
                <button type="button" className="modal-close" onClick={onClose}>
                    x
                </button>
                <CreateProjectForm {...formProps} />
            </div>
        </div>
    );
};
export default NewProjectModal;