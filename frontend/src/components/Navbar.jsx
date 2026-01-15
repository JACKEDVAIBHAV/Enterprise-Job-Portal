import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiBriefcase, FiMenu, FiX, FiUser, FiLogOut, FiHome, FiSearch, FiPlusCircle, FiList, FiStar } from 'react-icons/fi';
import './Navbar.css';

const Navbar = () => {
    const { user, logout, isEmployer, isJobSeeker } = useAuth();
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
        setDropdownOpen(false);
    };

    return (
        <nav className="navbar">
            <div className="container navbar-container">
                <Link to="/" className="navbar-brand">
                    <FiBriefcase className="brand-icon" />
                    <span>JobPortal</span>
                </Link>

                <div className={`navbar-menu ${mobileMenuOpen ? 'active' : ''}`}>
                    <Link to="/jobs" className="nav-link">
                        <FiSearch /> Find Jobs
                    </Link>

                    {user ? (
                        <>
                            <Link to="/dashboard" className="nav-link">
                                <FiHome /> Dashboard
                            </Link>

                            {isJobSeeker && (
                                <>
                                    <Link to="/my-applications" className="nav-link">
                                        <FiList /> My Applications
                                    </Link>
                                    <Link to="/recommendations" className="nav-link">
                                        <FiStar /> Recommendations
                                    </Link>
                                </>
                            )}

                            {isEmployer && (
                                <>
                                    <Link to="/post-job" className="nav-link">
                                        <FiPlusCircle /> Post Job
                                    </Link>
                                    <Link to="/manage-jobs" className="nav-link">
                                        <FiList /> Manage Jobs
                                    </Link>
                                </>
                            )}
                        </>
                    ) : null}
                </div>

                <div className="navbar-actions">
                    {user ? (
                        <div className="user-dropdown">
                            <button
                                className="user-dropdown-trigger"
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                            >
                                <div className="user-avatar">
                                    {user.name?.charAt(0).toUpperCase()}
                                </div>
                                <span className="user-name">{user.name}</span>
                            </button>

                            {dropdownOpen && (
                                <div className="dropdown-menu">
                                    <div className="dropdown-header">
                                        <p className="dropdown-name">{user.name}</p>
                                        <p className="dropdown-role">{user.role?.replace('_', ' ')}</p>
                                    </div>
                                    <div className="dropdown-divider"></div>
                                    <Link to="/profile" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                                        <FiUser /> Profile
                                    </Link>
                                    <button className="dropdown-item" onClick={handleLogout}>
                                        <FiLogOut /> Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="auth-buttons">
                            <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
                            <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
                        </div>
                    )}

                    <button
                        className="mobile-menu-btn"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? <FiX /> : <FiMenu />}
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
