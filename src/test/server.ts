import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { handlers } from '../mocks/handlers';

export const API = 'http://localhost:4000';

export const server = setupServer(...handlers);

export const failWith = (
    method: 'get' | 'post' | 'patch' | 'delete',
    path: string,
    status: number,
) =>
    server.use(
        http[method](`${API}${path}`, () =>
            HttpResponse.json({ error: 'Server error' }, { status }),
        ),
    );
