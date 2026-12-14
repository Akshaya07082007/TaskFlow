/**
 * Returns today's date in YYYY-MM-DD format using local time.
 */
export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * A task is overdue if it is still Pending and its due_date is before today.
 */
export function isTaskOverdue(task) {
  if (!task.due_date || task.status === 'Completed') {
    return false;
  }
  return task.due_date < getTodayDateString();
}

/**
 * Formats YYYY-MM-DD into a readable short date like "Dec 14, 2026".
 */
export function formatDueDate(dateStr) {
  if (!dateStr) return 'No due date';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
