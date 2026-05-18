import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from '../components/layout/Layout/Layout';
import LoginPage from '../pages/LoginPage/LoginPage';
import RegisterPage from '../pages/RegisterPage/RegisterPage';
import ForgotPasswordPage from '../pages/ForgotPasswordPage/ForgotPasswordPage';
import ResetPasswordPage from '../pages/ResetPasswordPage/ResetPasswordPage';
import HomePage from '../pages/HomePage/HomePage';
import AnalysisPage from '../pages/AnalysisPage/AnalysisPage';
import HistoryPage from '../pages/HistoryPage/HistoryPage';
import ReportPage from '../pages/ReportPage/ReportPage';
import NotFoundPage from '../pages/NotFoundPage/NotFoundPage';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import { useAuth } from '../context/AuthContext';
import VerifyEmailPage from '../pages/VerifyEmailPage/VerifyEmailPage';
import VerifyResetCodePage from '../pages/VerifyResetCodePage/VerifyResetCodePage';
import PasswordResetSuccessPage from '../pages/PasswordResetSuccessPage/PasswordResetSuccessPage';

const AppRouter = () => {
    const { isAuthenticated } = useAuth();

    return (
        <Routes>
            <Route
                path="/login"
                element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
            />

            <Route
                path="/register"
                element={isAuthenticated ? <Navigate to="/" replace /> : <RegisterPage />}
            />

            <Route
                path="/forgot-password"
                element={isAuthenticated ? <Navigate to="/" replace /> : <ForgotPasswordPage />}
            />

            <Route
                path="/reset-password"
                element={isAuthenticated ? <Navigate to="/" replace /> : <ResetPasswordPage />}
            />

            <Route
                path="/"
                element={
                    <ProtectedRoute>
                        <Layout>
                            <HomePage />
                        </Layout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/analysis"
                element={
                    <ProtectedRoute>
                        <Layout>
                            <AnalysisPage />
                        </Layout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/analysis/:id"
                element={
                    <ProtectedRoute>
                        <Layout>
                            <AnalysisPage />
                        </Layout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/history"
                element={
                    <ProtectedRoute>
                        <Layout>
                            <HistoryPage />
                        </Layout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/report/:id"
                element={
                    <ProtectedRoute>
                        <Layout>
                            <ReportPage />
                        </Layout>
                    </ProtectedRoute>
                }
            />
            <Route
                path="/verify-email"
                element={isAuthenticated ? <Navigate to="/" replace /> : <VerifyEmailPage />}
            />
            <Route
                path="/verify-reset-code"
                element={
                    isAuthenticated
                        ? <Navigate to="/" replace />
                        : <VerifyResetCodePage />
                }
            />
            <Route
                path="/password-reset-success"
                element={
                    isAuthenticated
                        ? <Navigate to="/" replace />
                        : <PasswordResetSuccessPage />
                }
            />

            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFoundPage />} />

        </Routes>
    );
};

export default AppRouter;