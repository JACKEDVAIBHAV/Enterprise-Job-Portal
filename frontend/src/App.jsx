import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Jobs from './pages/Jobs';
import JobDetails from './pages/JobDetails';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import MyApplications from './pages/MyApplications';
import PostJob from './pages/PostJob';
import ManageJobs from './pages/ManageJobs';
import Recommendations from './pages/Recommendations';

// Protected Route Component
const ProtectedRoute = ({ children, roles }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (roles && !roles.includes(user.role)) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
};

function AppRoutes() {
    const { user } = useAuth();

    return (
        <>
            <Navbar />
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
                <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
                <Route path="/jobs" element={<Jobs />} />
                <Route path="/jobs/:id" element={<JobDetails />} />

                {/* Protected Routes */}
                <Route path="/dashboard" element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                } />
                <Route path="/profile" element={
                    <ProtectedRoute>
                        <Profile />
                    </ProtectedRoute>
                } />

                {/* Job Seeker Routes */}
                <Route path="/my-applications" element={
                    <ProtectedRoute roles={['JOB_SEEKER']}>
                        <MyApplications />
                    </ProtectedRoute>
                } />
                <Route path="/recommendations" element={
                    <ProtectedRoute roles={['JOB_SEEKER']}>
                        <Recommendations />
                    </ProtectedRoute>
                } />

                {/* Employer Routes */}
                <Route path="/post-job" element={
                    <ProtectedRoute roles={['EMPLOYER', 'ADMIN']}>
                        <PostJob />
                    </ProtectedRoute>
                } />
                <Route path="/manage-jobs" element={
                    <ProtectedRoute roles={['EMPLOYER', 'ADMIN']}>
                        <ManageJobs />
                    </ProtectedRoute>
                } />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    );
}

function App() {
    return (
        <Router>
            <AuthProvider>
                <AppRoutes />
                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 4000,
                        style: {
                            background: '#1f2937',
                            color: '#fff',
                            borderRadius: '0.75rem',
                        },
                    }}
                />
            </AuthProvider>
        </Router>
    );
}

export default App;
