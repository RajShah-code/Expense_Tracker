

/**
 * SectionHeader - Premium page header component.
 */
export default function SectionHeader({ title, description, badge, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <div className="flex items-center gap-2.5">
          <h2
            className="text-xl font-extrabold tracking-tight leading-none"
            style={{ color: 'var(--text-primary)' }}
          >
            {title}
          </h2>
          {badge !== undefined && badge !== null && (
            <span
              className="badge badge-slate text-[11px] font-bold"
              style={{ fontSize: '11px' }}
            >
              {badge}
            </span>
          )}
        </div>
        {description && (
          <p
            className="text-sm font-medium mt-1.5 leading-relaxed"
            style={{ color: 'var(--text-tertiary)' }}
          >
            {description}
          </p>
        )}
      </div>
      {children && (
        <div className="flex items-center gap-2.5 shrink-0">{children}</div>
      )}
    </div>
  );
}
