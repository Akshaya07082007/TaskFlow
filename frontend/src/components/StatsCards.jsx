import {
  AlertTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  DashboardIcon,
} from './Icons';

export default function StatsCards({ counts }) {
  const cards = [
    {
      label: 'Total Tasks',
      value: counts.total,
      icon: <DashboardIcon size={20} />,
      tone: 'total',
    },
    {
      label: 'Pending Tasks',
      value: counts.pending,
      icon: <ClockIcon size={20} />,
      tone: 'pending',
    },
    {
      label: 'Completed Tasks',
      value: counts.completed,
      icon: <CheckCircleIcon size={20} />,
      tone: 'completed',
    },
    {
      label: 'Overdue Tasks',
      value: counts.overdue,
      icon: <AlertTriangleIcon size={20} />,
      tone: 'overdue',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Task Summary">
      {cards.map((card) => (
        <div key={card.label} className={`stat-card stat-${card.tone}`}>
          <div className="stat-icon">{card.icon}</div>
          <div className="stat-content">
            <span className="stat-label">{card.label}</span>
            <strong className="stat-value">{card.value}</strong>
          </div>
        </div>
      ))}
    </section>
  );
}
