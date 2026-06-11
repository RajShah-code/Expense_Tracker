
/**
 * KPIStatCard - Premium metric card with accent color treatment.
 *
 * @param {string} title       - Card label
 * @param {string|number} value - Big hero value
 * @param {React.Component} icon - React icon component
 * @param {'emerald'|'rose'|'indigo'|'amber'} accentColor
 * @param {string} description - Auxiliary helper text
 */
export default function KPIStatCard({ title, value, icon: Icon, accentColor = 'indigo', description }) {
  const accent = {
    emerald: {
      iconBg:   'rgba(16, 185, 129, 0.12)',
      iconColor: '#10b981',
      blob:     'rgba(16, 185, 129, 0.07)',
      border:   'rgba(16, 185, 129, 0.15)',
      glow:     '0 4px 20px rgba(16, 185, 129, 0.12)',
    },
    rose: {
      iconBg:   'rgba(244, 63, 94, 0.10)',
      iconColor: '#f43f5e',
      blob:     'rgba(244, 63, 94, 0.06)',
      border:   'rgba(244, 63, 94, 0.12)',
      glow:     '0 4px 20px rgba(244, 63, 94, 0.10)',
    },
    indigo: {
      iconBg:   'rgba(99, 102, 241, 0.10)',
      iconColor: '#6366f1',
      blob:     'rgba(99, 102, 241, 0.06)',
      border:   'rgba(99, 102, 241, 0.12)',
      glow:     '0 4px 20px rgba(99, 102, 241, 0.10)',
    },
    amber: {
      iconBg:   'rgba(245, 158, 11, 0.10)',
      iconColor: '#f59e0b',
      blob:     'rgba(245, 158, 11, 0.06)',
      border:   'rgba(245, 158, 11, 0.12)',
      glow:     '0 4px 20px rgba(245, 158, 11, 0.10)',
    },
  }[accentColor] || {};

  return (
    <div
      className="kpi-card group"
      style={{
        borderColor: accent.border,
      }}
    >
      {/* Decorative blob */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          top: '-30px',
          right: '-30px',
          width: '120px',
          height: '120px',
          borderRadius: '50%',
          background: accent.blob,
          pointerEvents: 'none',
          transition: 'opacity 300ms ease',
        }}
      />

      <div className="relative flex items-start justify-between gap-4">
        {/* Text stack */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <span
            className="section-label block"
            style={{ color: 'var(--text-muted)' }}
          >
            {title}
          </span>

          <div
            className="text-2xl sm:text-[1.75rem] font-extrabold tracking-tight leading-none"
            style={{ color: 'var(--text-primary)' }}
          >
            {value}
          </div>

          {description && (
            <p
              className="text-xs font-medium"
              style={{ color: 'var(--text-tertiary)' }}
            >
              {description}
            </p>
          )}
        </div>

        {/* Icon badge */}
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110"
          style={{
            background: accent.iconBg,
            color: accent.iconColor,
          }}
        >
          {Icon && <Icon className="w-5 h-5" />}
        </div>
      </div>
    </div>
  );
}
