import { ReactNode, useEffect, useId } from 'react';

interface Props {
    title: string;
    onClose: () => void;
    children: ReactNode;
}

const Modal = ({ title, onClose, children }: Props) => {
    const titleId = useId();

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [onClose]);

    return (
        <div
            className="modal-backdrop"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="modal" role="dialog">
                <div className="modal-head">
                    <h2 id={titleId} className="modal-title">
                        {title}
                    </h2>
                    <button type="button" className="modal-close" onClick={onClose}>
                        x
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
};

export default Modal;
