import type { CreateTaskData, LoginData, RegisterData } from "../types/api";

export type LoginErrors = Partial<Record<keyof LoginData, string>>;
export type RegisterErrors = Partial<Record<keyof RegisterData, string>>;
export type EmailErrors = { email?: string };
export type NewPasswordForm = Pick<RegisterData, 'password' | 'confirmPassword'>;
export type NewPasswordErrors = Partial<Record<keyof NewPasswordForm, string>>;
export type ProjectErrors = {name?: string};
export type TaskErrors = Partial<Record<keyof CreateTaskData, string>>;

export const MAX_TASK_TITLE=100;
export const MAX_PROJECT_NAME= 60;

const EmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateEmail = ({email}: {email: string}): EmailErrors => {
  if (!email) return { email: "Email is required" };
  if (!EmailRegex.test(email)) return { email: "Invalid email address" };
  return {};
};

export const validateNewPassword = ({password, confirmPassword}: NewPasswordForm): NewPasswordErrors => {
  const errors: NewPasswordErrors = {};

  if (!password) {
    errors.password = "Password is required";
  } else if (password.length < 6) {
    errors.password = "Password must be at least 6 characters";
  }

  if (!confirmPassword) {
    errors.confirmPassword = "Please confirm your password";
  } else if (password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match";
  }

  return errors;
};

export const validateLogin = ({email, password}: LoginData): LoginErrors => {
  const errors: LoginErrors = validateEmail({ email });

  if (!password) {
    errors.password = "Password is required";
  } else if (password.length < 6) {
    errors.password = "Password must be at least 6 characters";
  }

  return errors;
};

export const validateRegister = ({name, email, password, confirmPassword}: RegisterData): RegisterErrors => {
  const errors: RegisterErrors = {
    ...validateEmail({ email }),
    ...validateNewPassword({ password, confirmPassword }),
  };

  if (!name.trim()) {
    errors.name = "Name is required";
  }

  return errors;
};

export const validateProject=({name}: {name: string}): ProjectErrors =>{
  const errors: ProjectErrors ={};
  const trimmed = name.trim();

  if(!trimmed){
    errors.name = "Project name is required";
  }else if (trimmed.length > MAX_PROJECT_NAME){
    errors.name = `Project name must be at most ${MAX_PROJECT_NAME} characters`;
  }
  return errors;
}

export const validateTask = ({ title, due_date}: {title: string; due_date: string}): TaskErrors =>{
  const errors: TaskErrors = {};
  const trimmed =title.trim();

  if(!trimmed){
    errors.title = "Title is required";
  }else if (trimmed.length > MAX_TASK_TITLE){
    errors.title= ` Title must be at most ${MAX_TASK_TITLE} characters`;
  }

  if(due_date && !/^\d{4}-\d{2}-\d{2}$/.test(due_date)){
    errors.due_date = "Enter a valid date";
  }
  return errors;
};