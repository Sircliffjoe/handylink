import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { BookArtisanModal } from './components/BookArtisanModal';
import { HomePage } from './pages/HomePage';
import { ArtisansPage } from './pages/ArtisansPage';
import { ArtisanDetailPage } from './pages/ArtisanDetailPage';
import { DashboardPage } from './pages/DashboardPage';
import './styles/index.css';

export function App() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedArtisan, setSelectedArtisan] = useState(null);

  const handleOpenAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleOpenBooking = (artisan) => {
    setSelectedArtisan(artisan);
    setBookingModalOpen(true);
  };

  return (
    <AuthProvider>
      <Router>
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar onOpenAuth={handleOpenAuth} />

          <div style={{ flex: 1 }}>
            <Routes>
              <Route 
                path="/" 
                element={
                  <HomePage 
                    onOpenAuth={handleOpenAuth} 
                    onBookClick={handleOpenBooking} 
                  />
                } 
              />
              <Route 
                path="/artisans" 
                element={
                  <ArtisansPage 
                    onBookClick={handleOpenBooking} 
                  />
                } 
              />
              <Route 
                path="/artisans/:id" 
                element={
                  <ArtisanDetailPage 
                    onBookClick={handleOpenBooking} 
                  />
                } 
              />
              <Route 
                path="/dashboard" 
                element={<DashboardPage />} 
              />
            </Routes>
          </div>

          <Footer />

          {/* Modals */}
          <AuthModal 
            isOpen={authModalOpen} 
            onClose={() => setAuthModalOpen(false)} 
            initialMode={authMode} 
          />

          <BookArtisanModal 
            isOpen={bookingModalOpen} 
            onClose={() => setBookingModalOpen(false)} 
            artisan={selectedArtisan}
            onBookingSuccess={() => alert('Booking request created successfully! Check your dashboard.')}
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
