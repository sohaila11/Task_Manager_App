import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../api/api';
import { toFailure } from '../store/failure';
import { validateNewPassword, type NewPasswordErrors } from '../utils/validation';

const ResetPasswordPage = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token') ?? '';
    const [formData, setFormData] = useState({ password: '', confirmPassword: '' });
    const [errors, setErrors] = useState<NewPasswordErrors>({});
    const [formError, setFormError] = useState('');
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setErrors(prev => ({ ...prev, [name]: undefined }));
        setFormError('');
    };

    const handleSubmit = async (e: SubmitEvent) => {
        e.preventDefault();
        const validation = validateNewPassword(formData);
        setErrors(validation);
        if (Object.keys(validation).length > 0) return;

        setLoading(true);
        try {
            await resetPassword({ token, password: formData.password });
            setDone(true);
        } catch (err) {
            setFormError(toFailure(err).message);
        }
        setLoading(false);
    };

    if (done) {
        return (
            <main className="auth-page">
                <div className="auth-card">
                    <h1 className="auth-title">Password changed</h1>
                    <p className="auth-success" role="status">You can now sign in with your new password.</p>
                    <p className="auth-footer"><Link to="/login">Go to sign in</Link></p>
                </div>
            </main>
        );
    }

    return (
        <main className="auth-page">
            <form className="auth-card" onSubmit={handleSubmit} noValidate>
                <h1 className="auth-title">Reset password</h1>
                <p className="auth-subtitle">Choose a new password</p>
                {formError && <div className="auth-alert" role="alert">{formError}</div>}
                <div className="form-group">
                    <label htmlFor="password">New password:</label>
                    <input type="password" id="password" name="password" value={formData.password} onChange={handleChange} />
                    {errors.password && <span className="field-error">{errors.password}</span>}
                </div>
                <div className="form-group">
                    <label htmlFor="confirmPassword">Confirm password:</label>
                    <input type="password" id="confirmPassword" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} />
                    {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
                </div>
                <button className="btn-primary" type="submit" disabled={loading}>
                    {loading ? 'Saving...' : 'Save new password'}
                </button>
                <p className="auth-footer"><Link to="/forgot-password">Ask for a new link</Link></p>
            </form>
        </main>
    );
};

export default ResetPasswordPage;