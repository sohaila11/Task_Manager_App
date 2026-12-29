import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import { useRegisterMutation } from '../api/authApi';
import { toFormErrors } from '../api/failure';
import { useAppSelector } from '../store/hooks';
import { RegisterErrors, validateRegister } from '../utils/validation';
import { Link, Navigate } from 'react-router-dom';

const RegisterPage = () => {
    const user = useAppSelector((state) => state.auth.user);
    const [register, { isLoading, error, reset }] = useRegisterMutation();
    const { serverError, serverFieldErrors } = toFormErrors(error);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });

    const [validationErrors, setValidationErrors] = useState({});

    const errors: RegisterErrors = { ...validationErrors, ...serverFieldErrors };

    if (user) return <Navigate to="/dashboard" replace />;

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setValidationErrors((prev) => ({ ...prev, [name]: undefined }));
        reset();
    };

    const handleSubmit = (e: SubmitEvent) => {
        e.preventDefault();
        const validation = validateRegister(formData);
        setValidationErrors(validation);
        if (Object.keys(validation).length > 0) return;

        register({
            name: formData.name.trim(),
            email: formData.email.trim(),
            password: formData.password,
        });
    };

    return (
        <main className="auth-page">
            <form className="auth-card" onSubmit={handleSubmit} noValidate>
                <h1 className="auth-title">Sign up</h1>
                <p className="auth-subtitle">Create your account to get started with Task Flow </p>
                {serverError && (
                    <div className="auth-alert" role="alert">
                        {serverError}
                    </div>
                )}
                <div className="form-group">
                    <label htmlFor="name">Full Name:</label>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                    />
                    {errors.name && <div className="field-error">{errors.name}</div>}
                </div>
                <div className="form-group">
                    <label htmlFor="email">Email:</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                    />
                </div>
                {errors.email && <div className="field-error">{errors.email}</div>}
                <div className="form-group">
                    <label htmlFor="password">Password:</label>
                    <input
                        type="password"
                        id="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                    />
                </div>
                {errors.password && <div className="field-error">{errors.password}</div>}
                <div className="form-group">
                    <label htmlFor="confirmPassword">Confirm Password:</label>
                    <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                    />
                </div>
                {errors.confirmPassword && (
                    <div className="field-error">{errors.confirmPassword}</div>
                )}
                <button className="btn-primary" type="submit" disabled={isLoading}>
                    {isLoading ? 'Signing up...' : 'Sign up'}
                </button>
                <p className="auth-footer">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </form>
        </main>
    );
};

export default RegisterPage;
