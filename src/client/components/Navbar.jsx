import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Navbar = ({ onOpenAuth }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <div className="container nav-container">
        <Link to="/" className="logo">
          <div className="logo-icon">H</div>
          <span>HandyLink</span>
        </Link>

        <ul className="nav-links">
          <li><a href="#services" className="nav-link">Services</a></li>
          <li><a href="#how-it-works" className="nav-link">How it works</a></li>
          <li><a href="#safety" className="nav-link">Safety & Trust</a></li>
          <li><a href="#faqs" className="nav-link">FAQs</a></li>
          <li><Link to="/artisans" className="nav-link">Find Artisans</Link></li>
        </ul>

        <div className="nav-actions">
          {user ? (
            <>
              <button 
                onClick={() => navigate('/dashboard')} 
                className="btn btn-secondary btn-sm"
              >
                Dashboard ({user.full_name})
              </button>
              <button 
                onClick={logout} 
                className="btn btn-sm"
                style={{ color: '#ef4444' }}
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => onOpenAuth('login')} 
                className="nav-link"
                style={{ fontWeight: 600, border: 'none', background: 'none' }}
              >
                Sign in
              </button>
              <button 
                onClick={() => onOpenAuth('register')} 
                className="btn btn-primary btn-sm"
              >
                Get Started
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
