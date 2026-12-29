import { useState } from 'react';
import { applyTheme, getTheme, saveTheme } from '../utils/theme';

const ThemeToggle = () => {
    const [theme, setTheme] = useState(getTheme);
    const next = theme === 'dark' ? 'light' : 'dark';

    const handleClick = () => {
        applyTheme(next);
        saveTheme(next);
        setTheme(next);
    };

    return (
        <button type="button" className="sidebar-link" onClick={handleClick}>
            {next === 'dark' ? '🌙 Dark mode' : '☀️ Light mode'}
        </button>
    );
};

export default ThemeToggle;
