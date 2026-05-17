export interface User {
    id: string;
    fullName: string;
    email: string;
    role: string;
}

export interface AuthResponse {
    access_token: string;
    refresh_token: string;
    token_type: string;
    user: User;
}

export interface RefreshResponse {
    access_token: string;
    token_type: string;
}

export interface RegisterRequest {
    fullName: string;
    email: string;
    password: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface ForgotPasswordRequest {
    email: string;
}

export interface ForgotPasswordResponse {
    message: string;
    resetToken: string;
}

export interface ResetPasswordRequest {
    token: string;
    newPassword: string;
}