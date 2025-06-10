export interface User {
    id: number;
    email: string;
    name: string;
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