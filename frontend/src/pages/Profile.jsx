import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersAPI, skillsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiPhone, FiBriefcase, FiEdit2, FiPlus, FiX } from 'react-icons/fi';
import './Profile.css';

const Profile = () => {
    const { user, updateUser } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [profile, setProfile] = useState(null);
    const [editing, setEditing] = useState(false);
    const [allSkills, setAllSkills] = useState([]);
    const [showSkillModal, setShowSkillModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        bio: '',
        company: '',
    });

    useEffect(() => {
        fetchProfile();
        fetchSkills();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await usersAPI.getProfile();
            setProfile(response.data);
            setFormData({
                name: response.data.name || '',
                phone: response.data.phone || '',
                bio: response.data.bio || '',
                company: response.data.company || '',
            });
        } catch (error) {
            toast.error('Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    const fetchSkills = async () => {
        try {
            const response = await skillsAPI.getAll();
            setAllSkills(response.data);
        } catch (error) {
            console.error('Error fetching skills:', error);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const response = await usersAPI.updateProfile(formData);
            setProfile(response.data);
            updateUser({ ...user, name: formData.name });
            setEditing(false);
            toast.success('Profile updated successfully');
        } catch (error) {
            toast.error('Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const handleAddSkill = async (skillId) => {
        try {
            const response = await usersAPI.addSkills([skillId]);
            setProfile(response.data);
            toast.success('Skill added');
            setShowSkillModal(false);
        } catch (error) {
            toast.error('Failed to add skill');
        }
    };

    const handleRemoveSkill = async (skillId) => {
        try {
            const response = await usersAPI.removeSkill(skillId);
            setProfile(response.data);
            toast.success('Skill removed');
        } catch (error) {
            toast.error('Failed to remove skill');
        }
    };

    const availableSkills = allSkills.filter(
        skill => !profile?.skills?.some(s => s.id === skill.id)
    );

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
                    <h1 className="page-title">My Profile</h1>
                    <p className="page-subtitle">Manage your account details and skills</p>
                </div>

                <div className="profile-layout">
                    <div className="profile-main">
                        <div className="card">
                            <div className="card-body">
                                <div className="profile-header">
                                    <div className="profile-avatar">
                                        {profile?.name?.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="profile-info">
                                        <h2>{profile?.name}</h2>
                                        <p>{profile?.role?.replace('_', ' ')}</p>
                                    </div>
                                    {!editing && (
                                        <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
                                            <FiEdit2 /> Edit
                                        </button>
                                    )}
                                </div>

                                {editing ? (
                                    <div className="profile-form">
                                        <div className="form-group">
                                            <label className="form-label">Name</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                value={formData.name}
                                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Phone</label>
                                            <input
                                                type="tel"
                                                className="form-input"
                                                value={formData.phone}
                                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                            />
                                        </div>
                                        {user?.role === 'EMPLOYER' && (
                                            <div className="form-group">
                                                <label className="form-label">Company</label>
                                                <input
                                                    type="text"
                                                    className="form-input"
                                                    value={formData.company}
                                                    onChange={e => setFormData({ ...formData, company: e.target.value })}
                                                />
                                            </div>
                                        )}
                                        <div className="form-group">
                                            <label className="form-label">Bio</label>
                                            <textarea
                                                className="form-input form-textarea"
                                                value={formData.bio}
                                                onChange={e => setFormData({ ...formData, bio: e.target.value })}
                                                rows={4}
                                            />
                                        </div>
                                        <div className="form-actions">
                                            <button className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
                                            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                                                {saving ? 'Saving...' : 'Save Changes'}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="profile-details">
                                        <div className="detail-item">
                                            <FiMail /> {profile?.email}
                                        </div>
                                        {profile?.phone && (
                                            <div className="detail-item">
                                                <FiPhone /> {profile.phone}
                                            </div>
                                        )}
                                        {profile?.company && (
                                            <div className="detail-item">
                                                <FiBriefcase /> {profile.company}
                                            </div>
                                        )}
                                        {profile?.bio && (
                                            <p className="bio-text">{profile.bio}</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {user?.role === 'JOB_SEEKER' && (
                        <div className="profile-sidebar">
                            <div className="card">
                                <div className="card-body">
                                    <div className="skills-header">
                                        <h3>My Skills</h3>
                                        <button className="btn btn-primary btn-sm" onClick={() => setShowSkillModal(true)}>
                                            <FiPlus /> Add
                                        </button>
                                    </div>
                                    <div className="skills-list">
                                        {profile?.skills?.length > 0 ? (
                                            profile.skills.map(skill => (
                                                <span key={skill.id} className="skill-tag">
                                                    {skill.name}
                                                    <button onClick={() => handleRemoveSkill(skill.id)}>
                                                        <FiX />
                                                    </button>
                                                </span>
                                            ))
                                        ) : (
                                            <p className="no-skills">No skills added yet</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {showSkillModal && (
                <div className="modal-overlay" onClick={() => setShowSkillModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <h2>Add Skills</h2>
                        <div className="skills-modal-list">
                            {availableSkills.length > 0 ? (
                                availableSkills.map(skill => (
                                    <button
                                        key={skill.id}
                                        className="skill-option"
                                        onClick={() => handleAddSkill(skill.id)}
                                    >
                                        {skill.name}
                                        {skill.category && <span className="skill-category">{skill.category}</span>}
                                    </button>
                                ))
                            ) : (
                                <p className="no-skills">No more skills available</p>
                            )}
                        </div>
                        <button className="btn btn-secondary w-full" onClick={() => setShowSkillModal(false)}>
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;
