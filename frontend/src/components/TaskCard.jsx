import { formatDueDate, isTaskOverdue } from '../utils/taskHelpers';
import {
  CalendarIcon,
  CheckCircleIcon,
  EditIcon,
  TrashIcon,
} from './Icons';

export default function TaskCard({
  task,
  onToggleStatus,
  onEdit,
  onDelete,
  isBusy,
}) {
  const isCompleted = task.status === 'Completed';
  const overdue = isTaskOverdue(task);
  const priorityClass = `priority-${(task.priority || 'Medium').toLowerCase()}`;

  return (
    <article
      className={`task-card ${isCompleted ? 'task-completed' : ''} ${
        overdue ? 'task-overdue' : ''
      }`}
    >
      <div className="task-card-top">
        <div className="task-badges">
          <span className={`badge ${priorityClass}`}>{task.priority}</span>
          <span
            className={`badge ${
              isCompleted ? 'status-completed' : 'status-pending'
            }`}
          >
            {task.status}
          </span>
          {overdue && <span className="badge badge-overdue">Overdue</span>}
        </div>

        <div className="task-actions">
          <button
            className="icon-btn"
            onClick={() => onEdit(task)}
            disabled={isBusy}
            title="Edit task"
            aria-label={`Edit ${task.title}`}
          >
            <EditIcon />
          </button>
          <button
            className="icon-btn icon-btn-danger"
            onClick={() => onDelete(task)}
            disabled={isBusy}
            title="Delete task"
            aria-label={`Delete ${task.title}`}
          >
            <TrashIcon />
          </button>
        </div>
      </div>

      <h3 className="task-title">{task.title}</h3>

      <p className="task-description">
        {task.description ? task.description : 'No description provided.'}
      </p>

      <div className="task-card-footer">
        <div className={`task-date ${overdue ? 'task-date-overdue' : ''}`}>
          <CalendarIcon />
          <span>{formatDueDate(task.due_date)}</span>
        </div>

        <button
          className={`status-toggle-btn ${
            isCompleted ? 'is-completed' : ''
          }`}
          onClick={() => onToggleStatus(task)}
          disabled={isBusy}
        >
          <CheckCircleIcon size={15} />
          <span>{isCompleted ? 'Mark Pending' : 'Mark Completed'}</span>
        </button>
      </div>
    </article>
  );
}
