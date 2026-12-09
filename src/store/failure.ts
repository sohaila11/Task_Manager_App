import { ApiError, FieldErrors } from "../types/api";

export interface Failure {
    status: number| null;
    message: string;
    fields?: FieldErrors;
}

export const toFailure = (err: unknown): Failure => {
    if(err instanceof ApiError){
        return { status: err.status, message: err.message, fields: err.fields};
    }
    return { status: null, message: err instanceof Error ? err.message : 'Something went wrong' };
};