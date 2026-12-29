import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { getTheme } from '../utils/theme';
import ThemeToggle from './ThemeToggle';

it('switches to dark, saves it, and switches back to light', async () => {
    render(<ThemeToggle />);

    await userEvent.click(screen.getByRole('button', { name: /dark mode/i }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(getTheme()).toBe('dark');

    await userEvent.click(screen.getByRole('button', { name: /light mode/i }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(getTheme()).toBe('light');
});

it('starts from the saved theme', () => {
    localStorage.setItem('tf_theme', 'dark');
    render(<ThemeToggle />);

    expect(screen.getByRole('button', { name: /light mode/i })).toBeInTheDocument();
});
