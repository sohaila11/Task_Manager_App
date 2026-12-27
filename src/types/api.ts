export interface User {
  id: string;
  name: string;
  email: string;
}

export interface LoginData{
  email:string,
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirmPassword?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  owner_id: string;
  created_at: string;
  task_count:number;
  done_count: number;
}

export interface CreateProjectData {
  name: string;
  description?: string;
}

export interface UpdateProjectData {
  name?: string;
  description?: string;
}

export type FieldErrors = Record<string, string>;

export class ApiError extends Error {
  status: number;
  fields?: FieldErrors;

  constructor(message: string, status: number, fields?: FieldErrors) {
    super(message);
    this.status = status;
    this.fields = fields;
    this.name = 'ApiError';
  }
}

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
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

export interface ProjectDetails extends Project {
  tasks: Task[]
}

export interface CreateTaskData{
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee_id?: string | null;
  assignee_name?: string | null;
  due_date?: string | null;
}

export type UpdateTaskData = Partial<CreateTaskData>;

export interface TaskFilterParams{
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee?: string;
  search?: string;
}

export interface ResetPasswordData {
  token: string;
  password: string;
}