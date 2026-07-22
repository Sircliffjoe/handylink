import React from 'react';

export const SafetyChecksSection = () => {
  const checks = [
    'Government ID and BVN / Identity verification',
    'Criminal history and background screening',
    'Physical address and workshop verification',
    'Trade certification & experience audit',
    'Customer feedback & ongoing rating reviews',
    'Direct zero-tolerance safety compliance audit'
  ];

  return (
    <section className="section" style={{ background: '#f8fafc' }}>
      <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'center' }}>
        <div>
          <div className="section-subtitle">Safety & Trust</div>
          <h2 className="section-title" style={{ marginBottom: '1.5rem' }}>
            Six checks before anyone rings your bell.
          </h2>
          <p style={{ color: '#64748b', fontSize: '1rem', lineHeight: '1.7' }}>
            Every artisan on HandyLink undergoes strict multi-stage verification before taking any customer job. Your safety and peace of mind are non-negotiable.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {checks.map((item, index) => (
            <div 
              key={index}
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '1rem 1.25rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                fontSize: '0.95rem',
                fontWeight: '600',
                color: '#0f172a',
                boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
              }}
            >
              <div style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                background: '#ecfdf5',
                color: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.85rem',
                flexShrink: 0
              }}>✓</div>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
