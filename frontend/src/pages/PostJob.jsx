import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobsAPI, skillsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiX } from 'react-icons/fi';
import './PostJob.css';

const PostJob = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [allSkills, setAllSkills] = useState([]);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        location: '',
        jobType: 'FULL_TIME',
        salaryMin: '',
        salaryMax: '',
        deadline: '',
        skillIds: [],
    });

    useEffect(() => {
        fetchSkills();
    }, []);

    const fetchSkills = async () => {
        try {
            const response = await skillsAPI.getAll();
            setAllSkills(response.data);
        } catch (error) {
            console.error('Error fetching skills:', error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleAddSkill = (skillId) => {
        if (!formData.skillIds.includes(skillId)) {
            setFormData({ ...formData, skillIds: [...formData.skillIds, skillId] });
        }
    };

    const handleRemoveSkill = (skillId) => {
        setFormData({
            ...formData,
            skillIds: formData.skillIds.filter(id => id !== skillId)
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data = {
                ...formData,
                salaryMin: formData.salaryMin ? parseFloat(formData.salaryMin) : null,
                salaryMax: formData.salaryMax ? parseFloat(formData.salaryMax) : null,
            };
            await jobsAPI.create(data);
            toast.success('Job posted successfully!');
            navigate('/manage-jobs');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to post job');
        } finally {
            setLoading(false);
        }
    };

    const selectedSkills = allSkills.filter(s => formData.skillIds.includes(s.id));
    const availableSkills = allSkills.filter(s => !formData.skillIds.includes(s.id));

    return (
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">Post a New Job</h1>
                    <p className="page-subtitle">Create a job listing to find the best candidates</p>
                </div>

                <div className="post-job-card card">
                    <form onSubmit={handleSubmit} className="card-body">
                        <div className="form-group">
                            <label className="form-label">Job Title *</label>
                            <input
                                type="text"
                                name="title"
                                className="form-input"
                                placeholder="e.g. Senior Software Engineer"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Location</label>
                                <input
                                    type="text"
                                    name="location"
                                    className="form-input"
                                    placeholder="e.g. New York, NY or Remote"
                                    value={formData.location}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Job Type</label>
                                <select
                                    name="jobType"
                                    className="form-input form-select"
                                    value={formData.jobType}
                                    onChange={handleChange}
                                >
                                    <option value="FULL_TIME">Full Time</option>
                                    <option value="PART_TIME">Part Time</option>
                                    <option value="CONTRACT">Contract</option>
                                    <option value="REMOTE">Remote</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Salary Min ($)</label>
                                <input
                                    type="number"
                                    name="salaryMin"
                                    className="form-input"
                                    placeholder="e.g. 80000"
                                    value={formData.salaryMin}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Salary Max ($)</label>
                                <input
                                    type="number"
                                    name="salaryMax"
                                    className="form-input"
                                    placeholder="e.g. 120000"
                                    value={formData.salaryMax}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Application Deadline</label>
                                <input
                                    type="date"
                                    name="deadline"
                                    className="form-input"
                                    value={formData.deadline}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Job Description</label>
                            <textarea
                                name="description"
                                className="form-input form-textarea"
                                placeholder="Describe the role, responsibilities, and requirements..."
                                value={formData.description}
                                onChange={handleChange}
                                rows={6}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Required Skills</label>
                            <div className="selected-skills">
                                {selectedSkills.map(skill => (
                                    <span key={skill.id} className="skill-tag">
                                        {skill.name}
                                        <button type="button" onClick={() => handleRemoveSkill(skill.id)}>
                                            <FiX />
                                        </button>
                                    </span>
                                ))}
                            </div>
                            <div className="skills-dropdown">
                                {availableSkills.slice(0, 20).map(skill => (
                                    <button
                                        key={skill.id}
                                        type="button"
                                        className="skill-option-btn"
                                        onClick={() => handleAddSkill(skill.id)}
                                    >
                                        <FiPlus /> {skill.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? 'Posting...' : 'Post Job'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PostJob;
