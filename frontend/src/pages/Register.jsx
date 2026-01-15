import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiBriefcase, FiPhone } from 'react-icons/fi';
import './Auth.css';

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'JOB_SEEKER',
        phone: '',
        company: '',
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (formData.password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        setLoading(true);

        try {
            const { confirmPassword, ...data } = formData;
            await register(data);
            toast.success('Account created successfully!');
            navigate('/dashboard');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-card auth-card-wide animate-slide-up">
                    <div className="auth-header">
                        <div className="auth-logo">
                            <FiBriefcase />
                        </div>
                        <h1>Create Account</h1>
                        <p>Join JobPortal today</p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Full Name</label>
                                <div className="input-icon">
                                    <FiUser />
                                    <input
                                        type="text"
                                        name="name"
                                        className="form-input"
                                        placeholder="Your full name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Email</label>
                                <div className="input-icon">
                                    <FiMail />
                                    <input
                                        type="email"
                                        name="email"
                                        className="form-input"
                                        placeholder="your@email.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Password</label>
                                <div className="input-icon">
                                    <FiLock />
                                    <input
                                        type="password"
                                        name="password"
                                        className="form-input"
                                        placeholder="Min. 6 characters"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Confirm Password</label>
                                <div className="input-icon">
                                    <FiLock />
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        className="form-input"
                                        placeholder="Confirm password"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">I am a</label>
                                <select
                                    name="role"
                                    className="form-input form-select"
                                    value={formData.role}
                                    onChange={handleChange}
                                >
                                    <option value="JOB_SEEKER">Job Seeker</option>
                                    <option value="EMPLOYER">Employer</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Phone (Optional)</label>
                                <div className="input-icon">
                                    <FiPhone />
                                    <input
                                        type="tel"
                                        name="phone"
                                        className="form-input"
                                        placeholder="Your phone number"
                                        value={formData.phone}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                        </div>

                        {formData.role === 'EMPLOYER' && (
                            <div className="form-group">
                                <label className="form-label">Company Name</label>
                                <div className="input-icon">
                                    <FiBriefcase />
                                    <input
                                        type="text"
                                        name="company"
                                        className="form-input"
                                        placeholder="Your company name"
                                        value={formData.company}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                        )}

                        <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
                            {loading ? 'Creating Account...' : 'Create Account'}
                        </button>
                    </form>

                    <p className="auth-footer">
                        Already have an account? <Link to="/login">Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
