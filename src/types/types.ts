
export enum UnitMode {
    ADD = 'add',
    EDIT = 'edit',
}

export interface User {
    id: number;
    email: string;
    name: string;
    hasCabinets: boolean;
    workspaceIds: number[];
}

export interface LoginResponse {
    data: {
        access_token: string;
        user: User;
    };
    message: string;
}

export interface ResponseMessage {
    success: boolean;
    message: string;
}