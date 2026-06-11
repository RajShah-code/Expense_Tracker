

/**
 * EmptyState - Premium empty state with dashed container.
 */
export default function EmptyState({ title, message, icon: Icon, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        {Icon && <Icon className="w-6 h-6" />}
      </div>
      <div>
        <h3
          className="font-bold text-base leading-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          {title}
        </h3>
        <p
          className="text-sm font-medium mt-1.5 max-w-xs mx-auto leading-relaxed"
          style={{ color: 'var(--text-tertiary)' }}
        >
          {message}
        </p>
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
