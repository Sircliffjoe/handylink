import React from 'react';
import { HeroSection } from '../components/HeroSection';
import { FeaturesSection } from '../components/FeaturesSection';
import { HowItWorksSection } from '../components/HowItWorksSection';
import { ServicesGridSection } from '../components/ServicesGridSection';
import { SafetyChecksSection } from '../components/SafetyChecksSection';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { IncomeCTASection } from '../components/IncomeCTASection';
import { FAQSection } from '../components/FAQSection';
import { CallToActionBanner } from '../components/CallToActionBanner';

export const HomePage = ({ onOpenAuth, onBookClick }) => {
  return (
    <main>
      <HeroSection onOpenAuth={onOpenAuth} onBookClick={onBookClick} />
      <FeaturesSection />
      <HowItWorksSection />
      <ServicesGridSection />
      <SafetyChecksSection />
      <TestimonialsSection />
      <IncomeCTASection onOpenAuth={onOpenAuth} />
      <FAQSection />
      <CallToActionBanner onOpenAuth={onOpenAuth} />
    </main>
  );
};
