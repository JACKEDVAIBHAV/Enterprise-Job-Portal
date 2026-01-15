import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { jobsAPI } from '../services/api';
import { FiMapPin, FiBriefcase, FiClock, FiDollarSign, FiSearch } from 'react-icons/fi';
import './Jobs.css';

const Jobs = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    useEffect(() => {
        fetchJobs();
    }, [page, searchParams]);

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const query = searchParams.get('q');
            let response;

            if (query) {
                response = await jobsAPI.search(query, { page, size: 10 });
            } else {
                response = await jobsAPI.getAll({ page, size: 10 });
            }

            setJobs(response.data.content || []);
            setTotalPages(response.data.totalPages || 0);
        } catch (error) {
            console.error('Error fetching jobs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            setSearchParams({ q: searchQuery });
        } else {
            setSearchParams({});
        }
        setPage(0);
    };

    const formatSalary = (min, max) => {
        if (!min && !max) return 'Not specified';
        const format = (num) => `$${(num / 1000).toFixed(0)}K`;
        if (min && max) return `${format(min)} - ${format(max)}`;
        if (min) return `From ${format(min)}`;
        return `Up to ${format(max)}`;
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        return date.toLocaleDateString();
    };

    return (
        <div className="page">
            <div className="container">
                <div className="jobs-header">
                    <div className="page-header">
                        <h1 className="page-title">Find Your Next Opportunity</h1>
                        <p className="page-subtitle">
                            Browse {jobs.length > 0 ? 'our latest' : ''} job openings
                        </p>
                    </div>

                    <form onSubmit={handleSearch} className="search-form">
                        <div className="search-input-wrapper">
                            <FiSearch className="search-icon" />
                            <input
                                type="text"
                                className="search-input"
                                placeholder="Search jobs by title, skills, or company..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <button type="submit" className="btn btn-primary">Search</button>
                    </form>
                </div>

                {loading ? (
                    <div className="loading-container">
                        <div className="loading-spinner"></div>
                    </div>
                ) : jobs.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">
                            <FiBriefcase />
                        </div>
                        <h3 className="empty-state-title">No jobs found</h3>
                        <p className="empty-state-text">
                            Try adjusting your search or check back later for new openings
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="jobs-grid">
                            {jobs.map((job) => (
                                <Link to={`/jobs/${job.id}`} key={job.id} className="job-card card">
                                    <div className="card-body">
                                        <div className="job-card-header">
                                            <div className="company-logo">
                                                {job.employer?.company?.charAt(0) || 'J'}
                                            </div>
                                            <div className="job-meta">
                                                <h3 className="job-title">{job.title}</h3>
                                                <p className="company-name">{job.employer?.company || job.employer?.name}</p>
                                            </div>
                                        </div>

                                        <div className="job-details">
                                            <span className="job-detail">
                                                <FiMapPin /> {job.location || 'Remote'}
                                            </span>
                                            <span className="job-detail">
                                                <FiBriefcase /> {job.jobType?.replace('_', ' ')}
                                            </span>
                                            <span className="job-detail">
                                                <FiDollarSign /> {formatSalary(job.salaryMin, job.salaryMax)}
                                            </span>
                                        </div>

                                        {job.requiredSkills?.length > 0 && (
                                            <div className="job-skills">
                                                {job.requiredSkills.slice(0, 4).map((skill) => (
                                                    <span key={skill.id} className="badge badge-primary">
                                                        {skill.name}
                                                    </span>
                                                ))}
                                                {job.requiredSkills.length > 4 && (
                                                    <span className="badge badge-gray">
                                                        +{job.requiredSkills.length - 4}
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        <div className="job-footer">
                                            <span className="job-date">
                                                <FiClock /> {formatDate(job.postedAt)}
                                            </span>
                                            <span className="view-job">View Details →</span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        {totalPages > 1 && (
                            <div className="pagination">
                                <button
                                    className="btn btn-secondary btn-sm"
                                    onClick={() => setPage(page - 1)}
                                    disabled={page === 0}
                                >
                                    Previous
                                </button>
                                <span className="pagination-info">
                                    Page {page + 1} of {totalPages}
                                </span>
                                <button
                                    className="btn btn-secondary btn-sm"
                                    onClick={() => setPage(page + 1)}
                                    disabled={page >= totalPages - 1}
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default Jobs;
