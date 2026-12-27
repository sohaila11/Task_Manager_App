import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../api/api';
import { toFailure } from '../store/failure';
import { validateEmail, type EmailErrors } from '../utils/validation';

const ForgotPasswordPage = () => {
    const [email, setEmail] = useState('');
    const [errors, setErrors] = useState<EmailErrors>({});
    const [formError, setFormError] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setEmail(e.target.value);
        setErrors({});
        setFormError('');
    };

    const handleSubmit = async (e: SubmitEvent) => {
        e.preventDefault();
        const validation = validateEmail({ email: email.trim() });
        setErrors(validation);
        if (Object.keys(validation).length > 0) return;

        setLoading(true);
        try {
            await forgotPassword(email.trim());
            setSent(true);
        } catch (err) {
            setFormError(toFailure(err).message);
        }
        setLoading(false);
    };

    return (
        <main className="auth-page">
            <form className="auth-card" onSubmit={handleSubmit} noValidate>
                <h1 className="auth-title">Forgot password</h1>
                {sent ? (
                    <p className="auth-success" role="status">
                        If an account exists for {email.trim()}, we sent a reset link. It works for 15 minutes.
                    </p>
                ) : (
                    <>
                        <p className="auth-subtitle">Enter your email and we will send you a reset link</p>
                        {formError && <div className="auth-alert" role="alert">{formError}</div>}
                        <div className="form-group">
                            <label htmlFor="email">Email:</label>
                            <input type="email" id="email" name="email" value={email} onChange={handleChange} />
                            {errors.email && <span className="field-error">{errors.email}</span>}
                        </div>
                        <button className="btn-primary" type="submit" disabled={loading}>
                            {loading ? 'Sending...' : 'Send reset link'}
                        </button>
                    </>
                )}
                <p className="auth-footer"><Link to="/login">Back to sign in</Link></p>
            </form>
        </main>
    );
};

export default ForgotPasswordPage;