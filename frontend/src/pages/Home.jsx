import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiSearch, FiBriefcase, FiTrendingUp, FiShield, FiArrowRight, FiStar, FiUsers, FiCheckCircle } from 'react-icons/fi';
import './Home.css';

const Home = () => {
    const { user } = useAuth();

    return (
        <div className="home">
            {/* Hero Section */}
            <section className="hero">
                <div className="hero-bg"></div>
                <div className="container hero-content">
                    <div className="hero-text animate-slide-up">
                        <h1 className="hero-title">
                            Find Your <span className="gradient-text">Dream Job</span> with
                            Smart Recommendations
                        </h1>
                        <p className="hero-subtitle">
                            Connect with top employers and discover opportunities that match
                            your skills. Our AI-powered system finds the perfect job for you.
                        </p>
                        <div className="hero-actions">
                            <Link to="/jobs" className="btn btn-primary btn-lg">
                                <FiSearch /> Browse Jobs
                            </Link>
                            {!user && (
                                <Link to="/register" className="btn btn-secondary btn-lg">
                                    Get Started <FiArrowRight />
                                </Link>
                            )}
                        </div>
                        <div className="hero-stats">
                            <div className="stat">
                                <span className="stat-value">10K+</span>
                                <span className="stat-label">Active Jobs</span>
                            </div>
                            <div className="stat">
                                <span className="stat-value">5K+</span>
                                <span className="stat-label">Companies</span>
                            </div>
                            <div className="stat">
                                <span className="stat-value">50K+</span>
                                <span className="stat-label">Job Seekers</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="features">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">Why Choose JobPortal?</h2>
                        <p className="section-subtitle">
                            Powerful features to accelerate your career journey
                        </p>
                    </div>
                    <div className="features-grid">
                        <div className="feature-card">
                            <div className="feature-icon">
                                <FiTrendingUp />
                            </div>
                            <h3>Smart Recommendations</h3>
                            <p>Our AI analyzes your skills to match you with the perfect opportunities</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">
                                <FiBriefcase />
                            </div>
                            <h3>Top Companies</h3>
                            <p>Access job listings from leading companies across all industries</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">
                                <FiShield />
                            </div>
                            <h3>Secure Platform</h3>
                            <p>Your data is protected with enterprise-grade security</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">
                                <FiStar />
                            </div>
                            <h3>Skill Matching</h3>
                            <p>See how well your skills match each job's requirements</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">
                                <FiUsers />
                            </div>
                            <h3>Easy Applications</h3>
                            <p>Apply to multiple jobs with just a few clicks</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">
                                <FiCheckCircle />
                            </div>
                            <h3>Track Progress</h3>
                            <p>Monitor your application status in real-time</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta">
                <div className="container">
                    <div className="cta-content">
                        <h2>Ready to Start Your Journey?</h2>
                        <p>Join thousands of professionals who found their dream job through JobPortal</p>
                        <div className="cta-actions">
                            {user ? (
                                <Link to="/jobs" className="btn btn-primary btn-lg">
                                    Explore Jobs
                                </Link>
                            ) : (
                                <>
                                    <Link to="/register" className="btn btn-primary btn-lg">
                                        Create Account
                                    </Link>
                                    <Link to="/login" className="btn btn-outline btn-lg">
                                        Sign In
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="footer">
                <div className="container">
                    <p>&copy; 2026 JobPortal. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};

export default Home;
