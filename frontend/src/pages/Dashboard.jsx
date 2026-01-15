import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiBriefcase, FiFileText, FiStar, FiPlusCircle, FiList, FiUser } from 'react-icons/fi';
import './Dashboard.css';

const Dashboard = () => {
    const { user, isJobSeeker, isEmployer } = useAuth();

    return (
        <div className="page">
            <div className="container">
                <div className="dashboard-header">
                    <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0]}!</h1>
                    <p className="page-subtitle">
                        {isJobSeeker
                            ? 'Find your next opportunity and track your applications'
                            : 'Manage your job postings and find the best candidates'
                        }
                    </p>
                </div>

                <div className="dashboard-grid">
                    {isJobSeeker && (
                        <>
                            <Link to="/jobs" className="dashboard-card">
                                <div className="dashboard-card-icon blue">
                                    <FiBriefcase />
                                </div>
                                <div className="dashboard-card-content">
                                    <h3>Browse Jobs</h3>
                                    <p>Explore job openings matching your skills</p>
                                </div>
                            </Link>

                            <Link to="/my-applications" className="dashboard-card">
                                <div className="dashboard-card-icon green">
                                    <FiFileText />
                                </div>
                                <div className="dashboard-card-content">
                                    <h3>My Applications</h3>
                                    <p>Track status of your job applications</p>
                                </div>
                            </Link>

                            <Link to="/recommendations" className="dashboard-card">
                                <div className="dashboard-card-icon purple">
                                    <FiStar />
                                </div>
                                <div className="dashboard-card-content">
                                    <h3>Recommendations</h3>
                                    <p>Jobs matched to your skills</p>
                                </div>
                            </Link>

                            <Link to="/profile" className="dashboard-card">
                                <div className="dashboard-card-icon orange">
                                    <FiUser />
                                </div>
                                <div className="dashboard-card-content">
                                    <h3>My Profile</h3>
                                    <p>Update your profile and skills</p>
                                </div>
                            </Link>
                        </>
                    )}

                    {isEmployer && (
                        <>
                            <Link to="/post-job" className="dashboard-card">
                                <div className="dashboard-card-icon blue">
                                    <FiPlusCircle />
                                </div>
                                <div className="dashboard-card-content">
                                    <h3>Post a Job</h3>
                                    <p>Create a new job listing</p>
                                </div>
                            </Link>

                            <Link to="/manage-jobs" className="dashboard-card">
                                <div className="dashboard-card-icon green">
                                    <FiList />
                                </div>
                                <div className="dashboard-card-content">
                                    <h3>Manage Jobs</h3>
                                    <p>View and manage your job postings</p>
                                </div>
                            </Link>

                            <Link to="/jobs" className="dashboard-card">
                                <div className="dashboard-card-icon purple">
                                    <FiBriefcase />
                                </div>
                                <div className="dashboard-card-content">
                                    <h3>Browse All Jobs</h3>
                                    <p>See all jobs on the platform</p>
                                </div>
                            </Link>

                            <Link to="/profile" className="dashboard-card">
                                <div className="dashboard-card-icon orange">
                                    <FiUser />
                                </div>
                                <div className="dashboard-card-content">
                                    <h3>Company Profile</h3>
                                    <p>Update your company information</p>
                                </div>
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
