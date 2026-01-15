import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jobsAPI, applicationsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FiMapPin, FiBriefcase, FiDollarSign, FiClock, FiArrowLeft, FiSend, FiCheck } from 'react-icons/fi';
import './JobDetails.css';

const JobDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isJobSeeker } = useAuth();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const [hasApplied, setHasApplied] = useState(false);
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [coverLetter, setCoverLetter] = useState('');

    useEffect(() => {
        fetchJob();
    }, [id]);

    const fetchJob = async () => {
        try {
            const response = await jobsAPI.getById(id);
            setJob(response.data);

            // Check if user has already applied
            if (user && isJobSeeker) {
                try {
                    const appsResponse = await applicationsAPI.getMyApplications();
                    const applied = appsResponse.data.content?.some(app => app.job?.id === parseInt(id));
                    setHasApplied(applied);
                } catch (e) {
                    // Ignore - user may not have applications
                }
            }
        } catch (error) {
            toast.error('Job not found');
            navigate('/jobs');
        } finally {
            setLoading(false);
        }
    };

    const handleApply = async () => {
        if (!user) {
            navigate('/login');
            return;
        }

        setApplying(true);
        try {
            await applicationsAPI.apply({
                jobId: parseInt(id),
                coverLetter: coverLetter,
            });
            toast.success('Application submitted successfully!');
            setHasApplied(true);
            setShowApplyModal(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to apply');
        } finally {
            setApplying(false);
        }
    };

    const formatSalary = (min, max) => {
        if (!min && !max) return 'Not specified';
        const format = (num) => `$${num.toLocaleString()}`;
        if (min && max) return `${format(min)} - ${format(max)} / year`;
        if (min) return `From ${format(min)} / year`;
        return `Up to ${format(max)} / year`;
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
            </div>
        );
    }

    if (!job) return null;

    return (
        <div className="page job-details-page">
            <div className="container">
                <Link to="/jobs" className="back-link">
                    <FiArrowLeft /> Back to Jobs
                </Link>

                <div className="job-details-layout">
                    <div className="job-details-main">
                        <div className="job-details-card card">
                            <div className="card-body">
                                <div className="job-header">
                                    <div className="company-logo-lg">
                                        {job.employer?.company?.charAt(0) || 'J'}
                                    </div>
                                    <div>
                                        <h1 className="job-title-lg">{job.title}</h1>
                                        <p className="company-name-lg">{job.employer?.company || job.employer?.name}</p>
                                    </div>
                                </div>

                                <div className="job-info-grid">
                                    <div className="job-info-item">
                                        <FiMapPin />
                                        <span>{job.location || 'Remote'}</span>
                                    </div>
                                    <div className="job-info-item">
                                        <FiBriefcase />
                                        <span>{job.jobType?.replace('_', ' ')}</span>
                                    </div>
                                    <div className="job-info-item">
                                        <FiDollarSign />
                                        <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
                                    </div>
                                    <div className="job-info-item">
                                        <FiClock />
                                        <span>Posted {new Date(job.postedAt).toLocaleDateString()}</span>
                                    </div>
                                </div>

                                {job.requiredSkills?.length > 0 && (
                                    <div className="job-section">
                                        <h3>Required Skills</h3>
                                        <div className="skills-list">
                                            {job.requiredSkills.map((skill) => (
                                                <span key={skill.id} className="badge badge-primary">
                                                    {skill.name}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="job-section">
                                    <h3>Job Description</h3>
                                    <div className="job-description">
                                        {job.description || 'No description provided.'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="job-details-sidebar">
                        <div className="apply-card card">
                            <div className="card-body">
                                <h3>Apply for this job</h3>
                                {hasApplied ? (
                                    <div className="already-applied">
                                        <FiCheck />
                                        <span>You've already applied</span>
                                    </div>
                                ) : isJobSeeker ? (
                                    <button
                                        className="btn btn-primary btn-lg w-full"
                                        onClick={() => setShowApplyModal(true)}
                                    >
                                        <FiSend /> Apply Now
                                    </button>
                                ) : user ? (
                                    <p className="apply-note">Only job seekers can apply</p>
                                ) : (
                                    <Link to="/login" className="btn btn-primary btn-lg w-full">
                                        Login to Apply
                                    </Link>
                                )}

                                {job.applicationCount !== undefined && (
                                    <p className="applicants-count">
                                        {job.applicationCount} applicant{job.applicationCount !== 1 ? 's' : ''}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Apply Modal */}
            {showApplyModal && (
                <div className="modal-overlay" onClick={() => setShowApplyModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <h2>Apply for {job.title}</h2>
                        <p className="modal-subtitle">at {job.employer?.company || job.employer?.name}</p>

                        <div className="form-group">
                            <label className="form-label">Cover Letter (Optional)</label>
                            <textarea
                                className="form-input form-textarea"
                                placeholder="Tell the employer why you're a great fit..."
                                value={coverLetter}
                                onChange={(e) => setCoverLetter(e.target.value)}
                                rows={6}
                            />
                        </div>

                        <div className="modal-actions">
                            <button
                                className="btn btn-secondary"
                                onClick={() => setShowApplyModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={handleApply}
                                disabled={applying}
                            >
                                {applying ? 'Submitting...' : 'Submit Application'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default JobDetails;
