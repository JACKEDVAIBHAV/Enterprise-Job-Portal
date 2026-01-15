import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { recommendationsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FiStar, FiMapPin, FiBriefcase, FiDollarSign, FiPercent } from 'react-icons/fi';
import './Recommendations.css';

const Recommendations = () => {
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRecommendations();
    }, []);

    const fetchRecommendations = async () => {
        try {
            const response = await recommendationsAPI.getJobs(20);
            setRecommendations(response.data);
        } catch (error) {
            toast.error('Failed to load recommendations');
        } finally {
            setLoading(false);
        }
    };

    const formatSalary = (min, max) => {
        if (!min && !max) return 'Not specified';
        const format = (num) => `$${(num / 1000).toFixed(0)}K`;
        if (min && max) return `${format(min)} - ${format(max)}`;
        return min ? `From ${format(min)}` : `Up to ${format(max)}`;
    };

    if (loading) {
        return <div className="loading-container"><div className="loading-spinner"></div></div>;
    }

    return (
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">
                        <FiStar className="title-icon" /> Job Recommendations
                    </h1>
                    <p className="page-subtitle">
                        Jobs matched to your skills, sorted by match percentage
                    </p>
                </div>

                {recommendations.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon"><FiStar /></div>
                        <h3 className="empty-state-title">No recommendations yet</h3>
                        <p className="empty-state-text">Add skills to your profile to get personalized job recommendations</p>
                        <Link to="/profile" className="btn btn-primary">Add Skills</Link>
                    </div>
                ) : (
                    <div className="recommendations-grid">
                        {recommendations.map((rec, index) => (
                            <Link to={`/jobs/${rec.job?.id}`} key={rec.job?.id} className="rec-card card">
                                <div className="card-body">
                                    <div className="match-badge" style={{
                                        background: rec.matchPercentage >= 75 ? 'var(--success-500)' :
                                            rec.matchPercentage >= 50 ? 'var(--warning-500)' : 'var(--gray-400)'
                                    }}>
                                        <FiPercent /> {rec.matchPercentage}% Match
                                    </div>

                                    <div className="rec-header">
                                        <div className="rec-rank">#{index + 1}</div>
                                        <div>
                                            <h3 className="rec-title">{rec.job?.title}</h3>
                                            <p className="rec-company">{rec.job?.employer?.company || rec.job?.employer?.name}</p>
                                        </div>
                                    </div>

                                    <div className="rec-details">
                                        <span><FiMapPin /> {rec.job?.location || 'Remote'}</span>
                                        <span><FiBriefcase /> {rec.job?.jobType?.replace('_', ' ')}</span>
                                        <span><FiDollarSign /> {formatSalary(rec.job?.salaryMin, rec.job?.salaryMax)}</span>
                                    </div>

                                    <div className="rec-skills-info">
                                        <span className="skills-matched">
                                            {rec.matchedSkillsCount} of {rec.totalRequiredSkills} skills matched
                                        </span>
                                    </div>

                                    {rec.job?.requiredSkills?.length > 0 && (
                                        <div className="rec-skills">
                                            {rec.job.requiredSkills.slice(0, 5).map(skill => (
                                                <span key={skill.id} className="badge badge-primary">{skill.name}</span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Recommendations;
