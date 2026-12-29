const StartupError = () => (
    <main className="auth-page">
        <div className="state-box state-box-error" role="alert">
            <p>TaskFlow could not start, because the mock API is not running.</p>
            <button type="button" className="btn-primary" onClick={() => location.reload()}>
                Reload page
            </button>
        </div>
    </main>
);

export default StartupError;
