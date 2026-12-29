# TaskFlow

A task management app. Users sign up, create projects, and manage the tasks of each project on a board.

## Tech stack

- React 19, TypeScript, Vite
- React Router
- Redux Toolkit and RTK Query (server data)
- SCSS (light and dark theme)
- MSW (mock API)
- Vitest and React Testing Library

## Run

Needs Node.js 22.12 or newer (22.x or 24.x).

```bash
npm install
npm run dev
```

Open http://localhost:5173

Test account: `test@example.com` / `password123`

## Scripts

- `npm run dev`: start the app with the mock API
- `npm test`: run the unit tests
- `npm run lint`: check the code
- `npm run build`: check the types, then make the production build
- `npm run format`: format all files with Prettier
- `npm run format:check`: check the format without changing files

## Features

- Sign up, sign in, forgot password, logout
- Create, edit and delete projects
- Create, edit and delete tasks, and move them by drag and drop
- Search tasks by name, filter by priority and assignee
- Progress cards based on completed tasks
- Dark and light theme

## Good to know

- There is no real backend. MSW answers the requests, and the data is saved in `localStorage`.
- The password reset link is printed in the browser console instead of being emailed.
- MSW runs only with `npm run dev`. The production build needs a real API at `http://localhost:4000`.
