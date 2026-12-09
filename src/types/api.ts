import type{ Project } from "../api/api";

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