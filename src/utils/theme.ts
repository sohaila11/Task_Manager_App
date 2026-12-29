export type Theme = 'light' | 'dark';

const THEME_KEY = 'tf_theme';

export const getTheme = (): Theme =>
    localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';

export const applyTheme = (theme: Theme): void => {
    document.documentElement.dataset.theme = theme;
};

export const saveTheme = (theme: Theme): void => {
    localStorage.setItem(THEME_KEY, theme);
};
