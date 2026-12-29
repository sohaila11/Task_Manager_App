import { Navigate, Link } from 'react-router-dom';
import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import { validateLogin, type LoginErrors } from '../utils/validation';
import { useLoginMutation } from '../api/authApi';
import { toFormErrors } from '../api/failure';
import { useAppSelector } from '../store/hooks';

const LoginPage = () => {
    const user = useAppSelector((state) => state.auth.user);
    const [login, { isLoading, error, reset }] = useLoginMutation();
    const { serverError, serverFieldErrors } = toFormErrors(error);
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [validationErrors, setValidationErrors] = useState<LoginErrors>({});

    if (user) return <Navigate to="/dashboard" replace />;

    const errors: LoginErrors = { ...validationErrors, ...serverFieldErrors };

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setValidationErrors((prev) => ({ ...prev, [name]: undefined }));
        reset();
    };

    const handleSubmit = (e: SubmitEvent) => {
        e.preventDefault();

        const validation = validateLogin(formData);
        setValidationErrors(validation);
        if (Object.keys(validation).length > 0) return;

        login(formData);
    };

    return (
        <main className="auth-page">
            <form className="auth-card" onSubmit={handleSubmit} noValidate>
                <h1 className="auth-title">Sign in</h1>
                <p className="auth-subtitle"> Task Flow</p>
                <p>Continue to your work space</p>
                {serverError && (
                    <div className="auth-alert" role="alert">
                        {serverError}
                    </div>
                )}
                <div className="form-group">
                    <label htmlFor="email">email:</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                    />
                    {errors.email && <span className="field-error">{errors.email}</span>}
                </div>
                <div className="form-group">
                    <label htmlFor="password">Password:</label>
                    <input
                        type="password"
                        id="password"
                        name="password"
                        onChange={handleChange}
                        value={formData.password}
                    />
                    {errors.password && <span className="field-error">{errors.password}</span>}
                </div>
                <Link className="auth-link" to="/forgot-password">
                    Forgot password?
                </Link>
                <button className="btn-primary" type="submit" disabled={isLoading}>
                    {isLoading ? 'Logging in...' : 'Login'}
                </button>
                <p className="auth-footer">
                    Don't have an account? <Link to="/register">Sign up</Link>
                </p>
            </form>
        </main>
    );
};
export default LoginPage;
