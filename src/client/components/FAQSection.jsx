import React, { useState } from 'react';

export const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: 'How does HandyLink work?',
      a: 'Simply post your service need or browse verified artisan profiles in your area. Choose a suitable time slot, review upfront pricing, and book instantly. You can chat directly with your artisan until job completion.'
    },
    {
      q: 'How do you verify artisans?',
      a: 'Every artisan completes a 6-stage background audit including government identity check, criminal record check, physical address audit, and trade skill assessment.'
    },
    {
      q: 'How do payments work?',
      a: 'Payments are processed securely online or via card/transfer upon booking. Funds are held safely in escrow and released to the artisan only after you confirm the job is satisfactorily completed.'
    },
    {
      q: 'Can I reschedule or cancel my booking?',
      a: 'Yes, you can easily reschedule or cancel your job from your client dashboard up to 2 hours before the scheduled time slot free of charge.'
    },
    {
      q: 'What if something goes wrong?',
      a: 'All bookings on HandyLink are backed by our 100% Quality Work Guarantee. If the work is incomplete or unsatisfactory, our customer support team will dispatch a master pro or refund your booking.'
    }
  ];

  return (
    <section className="section" id="faqs" style={{ background: '#ffffff' }}>
      <div className="container">
        <div className="section-header">
          <div className="section-subtitle">FAQ</div>
          <h2 className="section-title">Answers, in plain English.</h2>
        </div>

        <div className="faq-list">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx} className="faq-item">
                <button 
                  className="faq-question" 
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                >
                  <span>{faq.q}</span>
                  <span style={{ fontSize: '1.25rem', color: '#64748b' }}>{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && <div className="faq-answer">{faq.a}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
