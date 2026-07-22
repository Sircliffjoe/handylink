import React from 'react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-logo">HandyLink</div>
            <p style={{ maxWidth: '300px', fontSize: '0.9rem', color: '#94a3b8' }}>
              Connecting trusted hands to every home. Quality handymen and artisan services on demand.
            </p>
          </div>

          <div className="footer-col">
            <h5>Product</h5>
            <ul>
              <li><a href="#services">Services</a></li>
              <li><Link to="/artisans">Find Artisans</Link></li>
              <li><a href="#safety">Safety & Trust</a></li>
              <li><a href="#faqs">FAQs</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h5>Company</h5>
            <ul>
              <li><a href="#how-it-works">About Us</a></li>
              <li><a href="#how-it-works">Careers</a></li>
              <li><a href="#faqs">Press</a></li>
              <li><a href="#faqs">Contact</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h5>Legal</h5>
            <ul>
              <li><a href="#">Terms</a></li>
              <li><a href="#">Privacy</a></li>
              <li><a href="#">Security</a></li>
            </ul>
          </div>
        </div>

        <div style={{ borderTop: '1px solid #1e293b', paddingTop: '2rem', textAlign: 'center', fontSize: '0.85rem', color: '#64748b' }}>
          © {new Date().getFullYear()} HandyLink Inc. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
