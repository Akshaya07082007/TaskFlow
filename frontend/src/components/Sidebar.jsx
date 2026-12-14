import {
  CheckCircleIcon,
  CheckSquareIcon,
  ClockIcon,
  CloseIcon,
  DashboardIcon,
  PlusIcon,
} from './Icons';

export default function Sidebar({
  activeFilter,
  onSelectFilter,
  onOpenAddModal,
  counts,
  isOpen,
  onClose,
}) {
  const navItems = [
    {
      id: 'All',
      label: 'All Tasks',
      icon: <DashboardIcon />,
      count: counts.total,
    },
    {
      id: 'Pending',
      label: 'Pending Tasks',
      icon: <ClockIcon />,
      count: counts.pending,
    },
    {
      id: 'Completed',
      label: 'Completed Tasks',
      icon: <CheckCircleIcon />,
      count: counts.completed,
    },
  ];

  const handleNavClick = (filterId) => {
    onSelectFilter(filterId);
    onClose();
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand">
            <span className="brand-icon">
              <CheckSquareIcon size={22} />
            </span>
            <div>
              <span className="brand-name">TaskFlow</span>
              <span className="brand-tag">Workspace</span>
            </div>
          </div>
          <button
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <CloseIcon />
          </button>
        </div>

        <button
          className="btn btn-primary sidebar-add-btn"
          onClick={() => {
            onOpenAddModal();
            onClose();
          }}
        >
          <PlusIcon size={18} />
          <span>Add New Task</span>
        </button>

        <nav className="sidebar-nav" aria-label="Task Filters">
          <p className="nav-section-label">Views</p>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeFilter === item.id ? 'active' : ''}`}
              onClick={() => handleNavClick(item.id)}
            >
              <span className="nav-item-left">
                {item.icon}
                <span>{item.label}</span>
              </span>
              <span className="nav-badge">{item.count}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <p className="sidebar-tip">
            Stay organized by breaking big goals into clear, prioritized tasks.
          </p>
        </div>
      </aside>
    </>
  );
}
