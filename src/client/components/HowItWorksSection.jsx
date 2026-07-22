import React from 'react';

export const HowItWorksSection = () => {
  const steps = [
    { num: '01', title: 'Post a job', desc: 'Describe your repair, task or project in under 60 seconds.' },
    { num: '02', title: 'Pick artisan', desc: 'Browse verified profiles, ratings, hourly rates and past reviews.' },
    { num: '03', title: 'Book & Pay', desc: 'Select a suitable date & time slot. Payment held securely in escrow.' },
    { num: '04', title: 'Work Done', desc: 'Artisan completes job to your satisfaction. Approve & leave a review.' },
  ];

  return (
    <section className="section" id="how-it-works">
      <div className="container">
        <div className="section-header">
          <div className="section-subtitle">Easy Process</div>
          <h2 className="section-title">From tap to job done in four steps.</h2>
        </div>

        <div className="steps-grid">
          {steps.map((step, idx) => (
            <div key={idx} className="step-card">
              <div className="step-num">{step.num}</div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
