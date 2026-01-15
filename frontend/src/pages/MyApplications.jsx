import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applicationsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FiBriefcase, FiMapPin, FiClock, FiTrash2 } from 'react-icons/fi';
import './MyApplications.css';

const MyApplications = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchApplications();
    }, []);

    const fetchApplications = async () => {
        try {
            const response = await applicationsAPI.getMyApplications({ page: 0, size: 50 });
            setApplications(response.data.content || []);
        } catch (error) {
            toast.error('Failed to load applications');
        } finally {
            setLoading(false);
        }
    };

    const handleWithdraw = async (id) => {
        if (!window.confirm('Are you sure you want to withdraw this application?')) return;

        try {
            await applicationsAPI.withdraw(id);
            setApplications(applications.filter(app => app.id !== id));
            toast.success('Application withdrawn');
        } catch (error) {
            toast.error('Failed to withdraw application');
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            PENDING: 'badge-warning',
            REVIEWED: 'badge-primary',
            ACCEPTED: 'badge-success',
            REJECTED: 'badge-error',
        };
        return badges[status] || 'badge-gray';
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
            </div>
        );
    }

    return (
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">My Applications</h1>
                    <p className="page-subtitle">Track the status of your job applications</p>
                </div>

                {applications.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">
                            <FiBriefcase />
                        </div>
                        <h3 className="empty-state-title">No applications yet</h3>
                        <p className="empty-state-text">Start applying to jobs to see them here</p>
                        <Link to="/jobs" className="btn btn-primary">Browse Jobs</Link>
                    </div>
                ) : (
                    <div className="applications-list">
                        {applications.map(app => (
                            <div key={app.id} className="application-card card">
                                <div className="card-body">
                                    <div className="app-header">
                                        <div className="app-job-info">
                                            <h3>{app.job?.title}</h3>
                                            <p>{app.job?.company}</p>
                                        </div>
                                        <span className={`badge ${getStatusBadge(app.status)}`}>
                                            {app.status}
                                        </span>
                                    </div>

                                    <div className="app-details">
                                        <span><FiMapPin /> {app.job?.location || 'Remote'}</span>
                                        <span><FiClock /> Applied {new Date(app.appliedAt).toLocaleDateString()}</span>
                                    </div>

                                    <div className="app-actions">
                                        <Link to={`/jobs/${app.job?.id}`} className="btn btn-secondary btn-sm">
                                            View Job
                                        </Link>
                                        {app.status === 'PENDING' && (
                                            <button
                                                className="btn btn-danger btn-sm"
                                                onClick={() => handleWithdraw(app.id)}
                                            >
                                                <FiTrash2 /> Withdraw
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyApplications;
