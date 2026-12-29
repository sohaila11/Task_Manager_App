import { http, HttpResponse } from 'msw';
import {
    validateDueDate,
    validateEmail,
    validateName,
    validatePassword,
    validateProject,
    validateTitle,
} from '../utils/validation';

const BASE_URL = 'http://localhost:4000';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface User {
    id: string;
    name: string;
    email: string;
    password: string;
    reset_token?: string;
    reset_expires?: number;
}

interface PublicUser {
    id: string;
    name: string;
    email: string;
}

interface Project {
    id: string;
    name: string;
    description: string;
    owner_id: string;
    created_at: string;
}

type TaskStatus = 'todo' | 'in_progress' | 'done';

type TaskPriority = 'low' | 'medium' | 'high';

interface TaskRecord {
    id: string;
    project_id: string;
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    assignee_id: string | null;
    assignee_name: string | null;
    due_date: string | null;
    created_at: string;
    updated_at: string;
}

interface Database {
    users: User[];
    projects: Project[];
    tasks: TaskRecord[];
}

interface RegisterRequest {
    name?: string;
    email?: string;
    password?: string;
}

interface LoginRequest {
    email?: string;
    password?: string;
}

interface CreateProjectRequest {
    name?: string;
    description?: string;
}

interface UpdateProjectRequest {
    name?: string;
    description?: string;
}

interface CreateTaskRequest {
    title?: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    assignee_id?: string | null;
    assignee_name?: string | null;
    due_date?: string | null;
}

type UpdateTaskRequest = Partial<
    Pick<
        TaskRecord,
        | 'title'
        | 'description'
        | 'status'
        | 'priority'
        | 'assignee_id'
        | 'assignee_name'
        | 'due_date'
    >
>;

type ValidationFields = Record<string, string>;

interface ForgotPasswordRequest {
    email?: string;
}

interface ResetPasswordRequest {
    token?: string;
    password?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// In-memory Database
// ─────────────────────────────────────────────────────────────────────────────
//
// This data is provided to simulate a backend database.
// Students should NOT modify the initial data unless necessary for testing.

const seedDb: Database = {
    users: [
        {
            id: 'seed-001',
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123',
        },
    ],

    projects: [
        {
            id: 'proj-001',
            name: 'TaskFlow App',
            description: 'Main product dashboard and task system',
            owner_id: 'seed-001',
            created_at: '2026-04-01T10:00:00Z',
        },
        {
            id: 'proj-002',
            name: 'Marketing Site',
            description: 'Landing page redesign and SEO updates',
            owner_id: 'seed-001',
            created_at: '2026-04-02T10:00:00Z',
        },
    ],

    tasks: [
        {
            id: 'task-001',
            project_id: 'proj-001',
            title: 'Set up project structure',
            description: 'Follow Vite + React template',
            status: 'done',
            priority: 'high',
            assignee_id: 'seed-001',
            assignee_name: 'Test User',
            due_date: '2026-04-10',
            created_at: '2026-04-01T10:00:00Z',
            updated_at: '2026-04-10T10:00:00Z',
        },
        {
            id: 'task-002',
            project_id: 'proj-001',
            title: 'Design auth pages',
            description: 'Use AuthPage.css for styling',
            status: 'done',
            priority: 'high',
            assignee_id: 'seed-001',
            assignee_name: 'Test User',
            due_date: '2026-04-11',
            created_at: '2026-04-01T11:00:00Z',
            updated_at: '2026-04-11T10:00:00Z',
        },
        {
            id: 'task-003',
            project_id: 'proj-001',
            title: 'Build dashboard UI',
            description: 'Cards with color tops and progress bars',
            status: 'in_progress',
            priority: 'medium',
            assignee_id: 'seed-001',
            assignee_name: 'Test User',
            due_date: '2026-04-14',
            created_at: '2026-04-02T10:00:00Z',
            updated_at: '2026-04-02T10:00:00Z',
        },
        {
            id: 'task-004',
            project_id: 'proj-001',
            title: 'Connect mock API',
            description: 'Wire up MSW handlers',
            status: 'in_progress',
            priority: 'low',
            assignee_id: null,
            assignee_name: null,
            due_date: '2026-04-15',
            created_at: '2026-04-02T11:00:00Z',
            updated_at: '2026-04-02T11:00:00Z',
        },
        {
            id: 'task-005',
            project_id: 'proj-001',
            title: 'Write unit tests',
            description: '',
            status: 'todo',
            priority: 'low',
            assignee_id: null,
            assignee_name: null,
            due_date: '2026-04-20',
            created_at: '2026-04-03T10:00:00Z',
            updated_at: '2026-04-03T10:00:00Z',
        },
        {
            id: 'task-006',
            project_id: 'proj-002',
            title: 'Redesign landing page',
            description: 'New hero section',
            status: 'in_progress',
            priority: 'high',
            assignee_id: 'seed-001',
            assignee_name: 'Test User',
            due_date: '2026-04-18',
            created_at: '2026-04-02T10:00:00Z',
            updated_at: '2026-04-02T10:00:00Z',
        },
    ],
};

// ─────────────────────────────────────────────────────────────────────────────
// Persistence: keep the "database" in localStorage so accounts, projects and
// tasks survive page refreshes, like a real backend would.
// ─────────────────────────────────────────────────────────────────────────────

const DB_KEY = 'tf_db_v1';

const loadDb = (): Database => {
    try {
        const saved = localStorage.getItem(DB_KEY);
        if (saved) return JSON.parse(saved) as Database;
    } catch {
        /* unreadable data: start from the seed */
    }
    return structuredClone(seedDb);
};

const Db: Database = loadDb();

const saveDb = (): void => {
    try {
        localStorage.setItem(DB_KEY, JSON.stringify(Db));
    } catch {
        /* storage is full: keep the data in memory */
    }
};

export const resetDb = (): void => {
    const fresh = structuredClone(seedDb);
    Db.users = fresh.users;
    Db.projects = fresh.projects;
    Db.tasks = fresh.tasks;
    saveDb();
};

// ─────────────────────────────────────────────────────────────────────────────
// Utilities
// ─────────────────────────────────────────────────────────────────────────────

const createId = (): string => {
    // TODO:
    // Generate and return a unique string ID.
    //
    // Hint:
    // You can use Date.now() + a random value.

    return `id-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
};

const getCurrentDate = (): string => {
    // TODO:
    // Return the current date/time in ISO format.

    return new Date().toISOString();
};

const makeToken = (userId: string): string =>
    btoa(JSON.stringify({ userId, exp: Date.now() + 24 * 60 * 60 * 1000 }));
// TODO:
// Create a mock authentication token.
//
// Token payload must contain:
// - userId
// - expiration time
//
// Token should expire after 24 hours.
//
// Hint:
// Use JSON.stringify() and btoa().

const RESET_LINK_LIFETIME = 15 * 60 * 1000;

/** Saves a reset token on the user and "emails" the link by printing it in the console. */
const sendResetLink = (user: User): void => {
    user.reset_token = crypto.randomUUID();
    user.reset_expires = Date.now() + RESET_LINK_LIFETIME;
    saveDb();
    console.info(
        `Reset link for ${user.email}: ${location.origin}/reset-password?token=${user.reset_token}`,
    );
};

const getPublicUser = (user: User): PublicUser => ({
    // TODO:
    // Convert User into PublicUser.
    //
    // IMPORTANT:
    // Never expose the user's password.

    id: user.id,
    name: user.name,
    email: user.email,
});

const getUser = (request: Request): User | null => {
    // TODO:
    // Extract the currently authenticated user.
    //
    // Steps:
    // 1. Read the Authorization header.
    // 2. Extract the Bearer token.
    // 3. Decode the token.
    // 4. Validate that userId exists.
    // 5. Check token expiration.
    // 6. Find the user in db.users.
    // 7. Return null for invalid authentication.
    //
    // IMPORTANT:
    // Invalid tokens must not crash the application.

    const authHeader = request.headers.get('Authorization') ?? '';
    if (!authHeader.startsWith('Bearer ')) return null;
    const token = authHeader.slice('Bearer '.length);
    try {
        const payload = JSON.parse(atob(token));
        if (!payload.userId || !payload.exp || payload.exp < Date.now()) return null;
        const user = Db.users.find((u) => u.id === payload.userId);
        return user || null;
    } catch {
        return null;
    }
};

const unauthorized = () => {
    // TODO:
    // Return JSON:
    //
    // { error: 'unauthorized' }
    //
    // HTTP status: 401

    return HttpResponse.json({ error: 'unauthorized' }, { status: 401 });
};

const notFound = () => {
    // TODO:
    // Return JSON:
    //
    // { error: 'not found' }
    //
    // HTTP status: 404

    return HttpResponse.json({ error: 'not found' }, { status: 404 });
};

const forbidden = () => {
    // TODO:
    // Return JSON:
    //
    // { error: 'forbidden' }
    //
    // HTTP status: 403

    return HttpResponse.json({ error: 'forbidden' }, { status: 403 });
};

const hasErrors = (fields: ValidationFields): boolean => Object.keys(fields).length > 0;

const validationError = (fields: ValidationFields) => {
    // TODO:
    // Return a validation error containing:
    //
    // {
    //   error: 'validation failed',
    //   fields
    // }
    //
    // HTTP status: 400

    return HttpResponse.json({ error: 'validation failed', fields }, { status: 400 });
};

const getParam = (param: string | readonly string[] | undefined): string => {
    // TODO:
    // MSW route params may contain different value types.
    //
    // Convert the given route parameter into a string.
    //
    // Return an empty string when no valid value exists.

    if (typeof param === 'string') return param;
    if (Array.isArray(param) && param.length > 0) return param[0];
    return '';
};
// ─────────────────────────────────────────────────────────────────────────────
// Project / task helpers
// ─────────────────────────────────────────────────────────────────────────────
const TASK_STATUSES: TaskStatus[] = ['todo', 'in_progress', 'done'];
const TASK_PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];

const withCounts = (project: Project) => {
    const tasks = Db.tasks.filter((t) => t.project_id === project.id);
    return {
        ...project,
        task_count: tasks.length,
        done_count: tasks.filter((t) => t.status === 'done').length,
    };
};

const cleanName = (value: string | null | undefined): string | null => {
    const trimmed = (value ?? '').trim();
    return trimmed || null;
};

const validateTaskBody = (body: UpdateTaskRequest, isCreate: boolean): ValidationFields => {
    const checkTitle = isCreate || body.title !== undefined;
    const fields: ValidationFields = {
        ...(checkTitle && validateTitle({ title: body.title ?? '' })),
        ...validateDueDate({ due_date: body.due_date ?? '' }),
    };

    if (body.status !== undefined && !TASK_STATUSES.includes(body.status)) {
        fields.status = 'Status must be todo in_progress or done';
    }
    if (body.priority !== undefined && !TASK_PRIORITIES.includes(body.priority)) {
        fields.priority = 'Priority must be low, medium or high';
    }
    return fields;
};

// ─────────────────────────────────────────────────────────────────────────────
// API Handlers
// ─────────────────────────────────────────────────────────────────────────────

export const handlers = [
    // ───────────────────────────────────────────────────────────────────────────
    // AUTHENTICATION
    // ───────────────────────────────────────────────────────────────────────────

    // POST /auth/register
    http.post(`${BASE_URL}/auth/register`, async ({ request }) => {
        // TODO:
        //
        // 1. Read RegisterRequest from request body.
        // 2. Trim name and email.
        // 3. Validate name, email and password.
        // 4. Return validation errors for missing fields.
        // 5. Check whether email is already registered.
        // 6. Email comparison should be case-insensitive.
        // 7. Create a new User.
        // 8. Add the user to db.users.
        // 9. Generate authentication token.
        // 10. Return token + PublicUser.
        //
        // Success HTTP status: 201.
        const body = (await request.json().catch(() => ({}))) as RegisterRequest;
        const name = (body.name ?? '').trim();
        const email = (body.email ?? '').trim().toLowerCase();
        const password = body.password ?? '';

        const fields: ValidationFields = {
            ...validateName({ name }),
            ...validateEmail({ email }),
            ...validatePassword({ password }),
        };
        if (hasErrors(fields)) return validationError(fields);

        const existingUser = Db.users.find((u) => u.email.toLowerCase() === email);
        if (existingUser) {
            return validationError({ email: 'Email is already registered' });
        }

        const Id = createId();
        const newUser: User = {
            id: Id,
            name,
            email,
            password,
        };
        Db.users.push(newUser);
        saveDb();

        return HttpResponse.json(
            { token: makeToken(newUser.id), user: getPublicUser(newUser) },
            { status: 201 },
        );
    }),

    // POST /auth/login
    http.post(`${BASE_URL}/auth/login`, async ({ request }) => {
        // TODO:
        //
        // 1. Read LoginRequest from body.
        // 2. Find user by email and password.
        // 3. Email comparison should be case-insensitive.
        // 4. Return 401 for invalid credentials.
        // 5. Generate authentication token.
        // 6. Return token + PublicUser.

        const body = (await request.json().catch(() => ({}))) as LoginRequest;
        const email = (body.email ?? '').trim().toLowerCase();
        const password = body.password ?? '';

        const fields: ValidationFields = {};
        if (!email) fields.email = 'Email is required';
        if (!password) fields.password = 'Password is required';
        if (Object.keys(fields).length > 0) return validationError(fields);

        const user = Db.users.find(
            (u) => u.email.toLowerCase() === email && u.password === password,
        );

        if (!user) return unauthorized();

        return HttpResponse.json({
            token: makeToken(user.id),
            user: getPublicUser(user),
        });
    }),

    // POST /auth/forgot-password
    http.post(`${BASE_URL}/auth/forgot-password`, async ({ request }) => {
        const body = (await request.json()) as ForgotPasswordRequest;
        const email = (body.email ?? '').trim().toLowerCase();
        const fields: ValidationFields = { ...validateEmail({ email }) };
        if (hasErrors(fields)) return validationError(fields);

        const user = Db.users.find((u) => u.email.toLowerCase() === email);
        if (user) sendResetLink(user);

        return new HttpResponse(null, { status: 204 });
    }),

    // POST /auth/reset-password
    http.post(`${BASE_URL}/auth/reset-password`, async ({ request }) => {
        const body = (await request.json()) as ResetPasswordRequest;
        const token = body.token ?? '';
        const password = body.password ?? '';
        const fields: ValidationFields = { ...validatePassword({ password }) };
        if (hasErrors(fields)) return validationError(fields);

        const user = Db.users.find((u) => u.reset_token === token);
        if (!user || (user.reset_expires ?? 0) < Date.now()) {
            return HttpResponse.json(
                { error: 'This reset link is invalid or has expired' },
                { status: 400 },
            );
        }

        user.password = password;
        delete user.reset_token;
        delete user.reset_expires;
        saveDb();

        return new HttpResponse(null, { status: 204 });
    }),

    // GET /auth/me
    http.get(`${BASE_URL}/auth/me`, ({ request }) => {
        // TODO:
        //
        // 1. Get authenticated user from request.
        // 2. Return 401 when authentication is invalid.
        // 3. Return PublicUser.
        //
        // IMPORTANT:
        // Password must not be returned.

        const user = getUser(request);
        if (!user) return unauthorized();

        return HttpResponse.json(getPublicUser(user));
    }),

    // ───────────────────────────────────────────────────────────────────────────
    // PROJECTS
    // ───────────────────────────────────────────────────────────────────────────

    // GET /projects
    http.get(`${BASE_URL}/projects`, ({ request }) => {
        // TODO:
        //
        // 1. Authenticate the request.
        // 2. Return 401 if necessary.
        // 3. Get projects belonging to the current user.
        // 4. Calculate task_count for each project.
        // 5. Calculate done_count for each project.
        // 6. Return:
        //
        // {
        //   projects: [...]
        // }

        const user = getUser(request);
        if (!user) return unauthorized();

        const projects = Db.projects.filter((p) => p.owner_id === user.id).map(withCounts);

        return HttpResponse.json({ projects });
    }),

    // POST /projects
    http.post(`${BASE_URL}/projects`, async ({ request }) => {
        // TODO:
        //
        // 1. Authenticate user.
        // 2. Read CreateProjectRequest.
        // 3. Validate project name.
        // 4. Trim name and description.
        // 5. Create Project.
        // 6. Set owner_id to current user's ID.
        // 7. Set created_at.
        // 8. Add project to db.projects.
        // 9. Return created project.
        //
        // Success HTTP status: 201.

        const user = getUser(request);
        if (!user) return unauthorized();

        const body = (await request.json().catch(() => ({}))) as CreateProjectRequest;
        const name = (body.name ?? '').trim();
        const description = (body.description ?? '').trim();

        const fields: ValidationFields = { ...validateProject({ name }) };
        if (hasErrors(fields)) return validationError(fields);

        const project: Project = {
            id: createId(),
            name,
            description,
            owner_id: user.id,
            created_at: getCurrentDate(),
        };
        Db.projects.push(project);
        saveDb();

        return HttpResponse.json({ ...project, task_count: 0, done_count: 0 }, { status: 201 });
    }),

    // GET /projects/:id
    http.get(`${BASE_URL}/projects/:id`, ({ request, params }) => {
        // TODO:
        //
        // 1. Authenticate user.
        // 2. Extract project ID from params.
        // 3. Find project.
        // 4. Return 404 when project doesn't exist.
        // 5. Verify current user owns the project.
        // 6. Return 403 when access isn't allowed.
        // 7. Get tasks belonging to this project.
        // 8. Return project including tasks.

        const user = getUser(request);
        if (!user) return unauthorized();

        const project = Db.projects.find((p) => p.id === getParam(params.id));
        if (!project) return notFound();
        if (project.owner_id !== user.id) return forbidden();

        const tasks = Db.tasks.filter((t) => t.project_id === project.id);

        return HttpResponse.json({ ...withCounts(project), tasks });
    }),

    // PATCH /projects/:id
    http.patch(`${BASE_URL}/projects/:id`, async ({ request, params }) => {
        // TODO:
        //
        // 1. Authenticate user.
        // 2. Find project by ID.
        // 3. Handle 404.
        // 4. Check ownership.
        // 5. Handle 403.
        // 6. Read UpdateProjectRequest.
        // 7. Update only provided fields.
        // 8. Validate project name when supplied.
        // 9. Return updated project.

        const user = getUser(request);
        if (!user) return unauthorized();

        const project = Db.projects.find((p) => p.id === getParam(params.id));
        if (!project) return notFound();
        if (project.owner_id !== user.id) return forbidden();

        const body = (await request.json().catch(() => ({}))) as UpdateProjectRequest;
        const updated: Project = { ...project };

        if (body.name !== undefined) {
            const name = (body.name ?? '').trim();
            const fields: ValidationFields = { ...validateProject({ name }) };
            if (hasErrors(fields)) return validationError(fields);
            updated.name = name;
        }

        if (body.description !== undefined) {
            updated.description = (body.description ?? '').trim();
        }

        Db.projects = Db.projects.map((p) => (p.id === updated.id ? updated : p));
        saveDb();
        return HttpResponse.json(withCounts(updated));
    }),

    // DELETE /projects/:id
    http.delete(`${BASE_URL}/projects/:id`, ({ request, params }) => {
        // TODO:
        //
        // 1. Authenticate user.
        // 2. Find project.
        // 3. Handle 404.
        // 4. Check ownership.
        // 5. Handle 403.
        // 6. Delete project.
        // 7. Delete all tasks belonging to that project.
        // 8. Return HTTP 204 No Content.

        const user = getUser(request);
        if (!user) return unauthorized();
        const id = getParam(params.id);
        const project = Db.projects.find((p) => p.id === id);
        if (!project) return notFound();
        if (project.owner_id !== user.id) return forbidden();
        Db.projects = Db.projects.filter((p) => p.id !== id);
        Db.tasks = Db.tasks.filter((t) => t.project_id !== id);
        saveDb();

        return new HttpResponse(null, { status: 204 });
    }),

    // ───────────────────────────────────────────────────────────────────────────
    // TASKS
    // ───────────────────────────────────────────────────────────────────────────

    // GET /projects/:id/tasks
    http.get(`${BASE_URL}/projects/:id/tasks`, ({ request, params }) => {
        // TODO:
        //
        // 1. Authenticate user.
        // 2. Find project.
        // 3. Handle 404.
        // 4. Check project ownership.
        // 5. Handle 403.
        // 6. Read query parameters.
        //
        // Supported filters:
        // - status
        // - priority
        // - assignee
        // - search
        //
        // 7. Get tasks belonging to the project.
        // 8. Apply provided filters.
        // 9. Search should check title and description.
        // 10. Search should be case-insensitive.
        // 11. Return:
        //
        // {
        //   tasks: [...]
        // }

        const user = getUser(request);
        if (!user) return unauthorized();

        const project = Db.projects.find((p) => p.id === getParam(params.id));
        if (!project) return notFound();
        if (project.owner_id !== user.id) return forbidden();

        const query = new URL(request.url).searchParams;
        const status = query.get('status');
        const priority = query.get('priority');
        const assignee = query.get('assignee')?.trim().toLowerCase();
        const search = query.get('search')?.trim().toLowerCase();

        let tasks = Db.tasks.filter((t) => t.project_id === project.id);

        if (status) tasks = tasks.filter((t) => t.status === status);
        if (priority) tasks = tasks.filter((t) => t.priority === priority);
        if (assignee) {
            tasks = tasks.filter(
                (t) =>
                    t.assignee_id?.toLowerCase() === assignee ||
                    t.assignee_name?.toLowerCase() === assignee,
            );
        }
        if (search) {
            tasks = tasks.filter(
                (t) =>
                    t.title.toLowerCase().includes(search) ||
                    t.description.toLowerCase().includes(search),
            );
        }

        return HttpResponse.json({ tasks });
    }),

    // POST /projects/:id/tasks
    http.post(`${BASE_URL}/projects/:id/tasks`, async ({ request, params }) => {
        // TODO:
        //
        // 1. Authenticate user.
        // 2. Find project.
        // 3. Handle 404.
        // 4. Check project ownership.
        // 5. Handle 403.
        // 6. Read CreateTaskRequest.
        // 7. Validate title.
        // 8. Create task.
        //
        // Defaults:
        // status   -> todo
        // priority -> medium
        //
        // 9. Generate created_at.
        // 10. Generate updated_at.
        // 11. Add task to db.tasks.
        // 12. Return created task.
        //
        // Success HTTP status: 201.

        const user = getUser(request);
        if (!user) return unauthorized();

        const project = Db.projects.find((p) => p.id === getParam(params.id));
        if (!project) return notFound();
        if (project.owner_id !== user.id) return forbidden();

        const body = (await request.json().catch(() => ({}))) as CreateTaskRequest;

        const fields = validateTaskBody(body, true);

        if (hasErrors(fields)) return validationError(fields);

        const now = getCurrentDate();
        const task: TaskRecord = {
            id: createId(),
            project_id: project.id,
            title: (body.title ?? '').trim(),
            description: (body.description ?? '').trim(),
            status: body.status ?? 'todo',
            priority: body.priority ?? 'medium',
            assignee_id: body.assignee_id ?? null,
            assignee_name: cleanName(body.assignee_name),
            due_date: body.due_date || null,
            created_at: now,
            updated_at: now,
        };
        Db.tasks.push(task);
        saveDb();

        return HttpResponse.json(task, { status: 201 });
    }),

    // PATCH /tasks/:id
    http.patch(`${BASE_URL}/tasks/:id`, async ({ request, params }) => {
        // TODO:
        //
        // 1. Authenticate user.
        // 2. Find task.
        // 3. Handle 404.
        // 4. Find parent project.
        // 5. Verify project ownership.
        // 6. Handle 403.
        // 7. Read UpdateTaskRequest.
        // 8. Update only provided properties.
        //
        // Supported fields:
        // - title
        // - description
        // - status
        // - priority
        // - assignee_id
        // - due_date
        //
        // 9. Do not allow an empty title.
        // 10. Update updated_at.
        // 11. Return updated task.

        const user = getUser(request);
        if (!user) return unauthorized();

        const task = Db.tasks.find((t) => t.id === getParam(params.id));
        if (!task) return notFound();

        const project = Db.projects.find((p) => p.id === task.project_id);
        if (!project || project.owner_id !== user.id) return forbidden();

        const body = (await request.json().catch(() => ({}))) as UpdateTaskRequest;

        const fields = validateTaskBody(body, false);
        if (hasErrors(fields)) return validationError(fields);

        const updated: TaskRecord = { ...task, updated_at: getCurrentDate() };
        if (body.title !== undefined) updated.title = body.title.trim();
        if (body.description !== undefined) updated.description = (body.description ?? '').trim();
        if (body.status !== undefined) updated.status = body.status;
        if (body.priority !== undefined) updated.priority = body.priority;
        if (body.assignee_name !== undefined) updated.assignee_name = cleanName(body.assignee_name);
        if (updated.assignee_name !== task.assignee_name) updated.assignee_id = null;
        if (body.assignee_id !== undefined) updated.assignee_id = body.assignee_id;
        if (body.due_date !== undefined) updated.due_date = body.due_date || null;

        Db.tasks = Db.tasks.map((t) => (t.id === updated.id ? updated : t));
        saveDb();
        return HttpResponse.json(updated);
    }),

    // DELETE /tasks/:id
    http.delete(`${BASE_URL}/tasks/:id`, ({ request, params }) => {
        // TODO:
        //
        // 1. Authenticate user.
        // 2. Find task.
        // 3. Handle 404.
        // 4. Find parent project.
        // 5. Check project ownership.
        // 6. Handle 403.
        // 7. Delete task from db.tasks.
        // 8. Return HTTP 204 No Content.

        const user = getUser(request);
        if (!user) return unauthorized();

        const task = Db.tasks.find((t) => t.id === getParam(params.id));
        if (!task) return notFound();

        const project = Db.projects.find((p) => p.id === task.project_id);
        if (!project || project.owner_id !== user.id) return forbidden();

        Db.tasks = Db.tasks.filter((t) => t.id !== task.id);
        saveDb();
        return new HttpResponse(null, { status: 204 });
    }),
];
