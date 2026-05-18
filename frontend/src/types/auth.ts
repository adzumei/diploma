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

export interface RegisterResponse {
    message: string;
    email: string;
}

export interface VerifyEmailRequest {
    email: string;
    code: string;
}

export interface ResendVerificationCodeRequest {
    email: string;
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
    email: string;
}

export interface VerifyResetCodeRequest {
    email: string;
    code: string;
}

export interface VerifyResetCodeResponse {
    message: string;
    email: string;
}

export interface ResetPasswordRequest {
    email: string;
    code: string;
    newPassword: string;
}