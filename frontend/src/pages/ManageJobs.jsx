import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { jobsAPI, applicationsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FiBriefcase, FiEdit, FiTrash2, FiUsers, FiEye } from 'react-icons/fi';
import './ManageJobs.css';

const ManageJobs = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedJob, setSelectedJob] = useState(null);
    const [applications, setApplications] = useState([]);
    const [loadingApps, setLoadingApps] = useState(false);

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const response = await jobsAPI.getMyJobs();
            setJobs(response.data);
        } catch (error) {
            toast.error('Failed to load jobs');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this job?')) return;

        try {
            await jobsAPI.delete(id);
            setJobs(jobs.filter(job => job.id !== id));
            toast.success('Job deleted');
        } catch (error) {
            toast.error('Failed to delete job');
        }
    };

    const handleViewApplications = async (job) => {
        setSelectedJob(job);
        setLoadingApps(true);
        try {
            const response = await applicationsAPI.getForJob(job.id, { page: 0, size: 50 });
            setApplications(response.data.content || []);
        } catch (error) {
            toast.error('Failed to load applications');
        } finally {
            setLoadingApps(false);
        }
    };

    const handleUpdateStatus = async (appId, status) => {
        try {
            await applicationsAPI.updateStatus(appId, status);
            setApplications(applications.map(app =>
                app.id === appId ? { ...app, status } : app
            ));
            toast.success(`Application ${status.toLowerCase()}`);
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            ACTIVE: 'badge-success',
            CLOSED: 'badge-error',
            DRAFT: 'badge-gray',
        };
        return badges[status] || 'badge-gray';
    };

    if (loading) {
        return <div className="loading-container"><div className="loading-spinner"></div></div>;
    }

    return (
        <div className="page">
            <div className="container">
                <div className="manage-header">
                    <div className="page-header">
                        <h1 className="page-title">Manage Jobs</h1>
                        <p className="page-subtitle">View and manage your job postings</p>
                    </div>
                    <Link to="/post-job" className="btn btn-primary">Post New Job</Link>
                </div>

                {jobs.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon"><FiBriefcase /></div>
                        <h3 className="empty-state-title">No jobs posted yet</h3>
                        <p className="empty-state-text">Create your first job listing</p>
                        <Link to="/post-job" className="btn btn-primary">Post a Job</Link>
                    </div>
                ) : (
                    <div className="manage-layout">
                        <div className="jobs-list">
                            {jobs.map(job => (
                                <div
                                    key={job.id}
                                    className={`job-item card ${selectedJob?.id === job.id ? 'active' : ''}`}
                                >
                                    <div className="card-body">
                                        <div className="job-item-header">
                                            <div>
                                                <h3>{job.title}</h3>
                                                <p>{job.location || 'Remote'} • {job.jobType?.replace('_', ' ')}</p>
                                            </div>
                                            <span className={`badge ${getStatusBadge(job.status)}`}>{job.status}</span>
                                        </div>
                                        <div className="job-item-actions">
                                            <button className="btn btn-secondary btn-sm" onClick={() => handleViewApplications(job)}>
                                                <FiUsers /> Applications ({job.applicationCount || 0})
                                            </button>
                                            <Link to={`/jobs/${job.id}`} className="btn btn-secondary btn-sm">
                                                <FiEye /> View
                                            </Link>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(job.id)}>
                                                <FiTrash2 />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {selectedJob && (
                            <div className="applications-panel">
                                <h3>Applications for {selectedJob.title}</h3>
                                {loadingApps ? (
                                    <div className="loading-spinner"></div>
                                ) : applications.length === 0 ? (
                                    <p className="no-apps">No applications yet</p>
                                ) : (
                                    <div className="apps-list">
                                        {applications.map(app => (
                                            <div key={app.id} className="app-item">
                                                <div className="app-info">
                                                    <strong>{app.applicant?.name}</strong>
                                                    <span>{app.applicant?.email}</span>
                                                </div>
                                                <div className="app-status">
                                                    <select
                                                        value={app.status}
                                                        onChange={(e) => handleUpdateStatus(app.id, e.target.value)}
                                                        className="form-input form-select"
                                                    >
                                                        <option value="PENDING">Pending</option>
                                                        <option value="REVIEWED">Reviewed</option>
                                                        <option value="ACCEPTED">Accepted</option>
                                                        <option value="REJECTED">Rejected</option>
                                                    </select>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManageJobs;
