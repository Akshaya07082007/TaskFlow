import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
} from './api/tasksApi';
import { MenuIcon, PlusIcon } from './components/Icons';
import Sidebar from './components/Sidebar';
import StatsCards from './components/StatsCards';
import TaskCard from './components/TaskCard';
import TaskModal from './components/TaskModal';
import { isTaskOverdue } from './utils/taskHelpers';

const FILTER_OPTIONS = [
  { id: 'All', label: 'All Tasks' },
  { id: 'Pending', label: 'Pending Tasks' },
  { id: 'Completed', label: 'Completed Tasks' },
];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [busyTaskId, setBusyTaskId] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const loadTasks = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const data = await fetchTasks();
      setTasks(data);
    } catch (err) {
      setErrorMessage(
        err.message || 'Could not load tasks. Please check your backend connection.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Calculate dashboard metrics
  const counts = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'Completed').length;
    const pending = tasks.filter((t) => t.status === 'Pending').length;
    const overdue = tasks.filter((t) => isTaskOverdue(t)).length;
    return { total, pending, completed, overdue };
  }, [tasks]);

  // Filter tasks based on the selected view
  const filteredTasks = useMemo(() => {
    if (activeFilter === 'Pending') {
      return tasks.filter((task) => task.status === 'Pending');
    }
    if (activeFilter === 'Completed') {
      return tasks.filter((task) => task.status === 'Completed');
    }
    return tasks;
  }, [tasks, activeFilter]);

  const handleOpenAddModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (isSaving) return;
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleSaveTask = async (payload) => {
    setIsSaving(true);
    setErrorMessage('');
    try {
      if (editingTask) {
        const updated = await updateTask(editingTask.id, payload);
        setTasks((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
      } else {
        const created = await createTask(payload);
        setTasks((prev) => [created, ...prev]);
      }
      setIsModalOpen(false);
      setEditingTask(null);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to save task.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (task) => {
    const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    setBusyTaskId(task.id);
    setErrorMessage('');
    try {
      const updated = await updateTask(task.id, { status: nextStatus });
      setTasks((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (err) {
      setErrorMessage(err.message || 'Failed to update task status.');
    } finally {
      setBusyTaskId(null);
    }
  };

  const handleDeleteTask = async (task) => {
    const confirmed = window.confirm(
      `Delete "${task.title}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    setBusyTaskId(task.id);
    setErrorMessage('');
    try {
      await deleteTask(task.id);
      setTasks((prev) => prev.filter((item) => item.id !== task.id));
    } catch (err) {
      setErrorMessage(err.message || 'Failed to delete task.');
    } finally {
      setBusyTaskId(null);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        onOpenAddModal={handleOpenAddModal}
        counts={counts}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-toggle-btn"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <MenuIcon />
            </button>
            <div>
              <h1 className="page-title">TaskFlow Dashboard</h1>
              <p className="page-subtitle">
                Organize, prioritize, and track your daily tasks in one place.
              </p>
            </div>
          </div>

          <button className="btn btn-primary" onClick={handleOpenAddModal}>
            <PlusIcon size={18} />
            <span>Add Task</span>
          </button>
        </header>

        {errorMessage && (
          <div className="error-banner" role="alert">
            <span>{errorMessage}</span>
            <button
              className="error-retry-btn"
              onClick={loadTasks}
              type="button"
            >
              Retry
            </button>
          </div>
        )}

        <StatsCards counts={counts} />

        <section className="tasks-section">
          <div className="tasks-toolbar">
            <h2 className="section-title">
              {FILTER_OPTIONS.find((f) => f.id === activeFilter)?.label}
              <span className="section-count">{filteredTasks.length}</span>
            </h2>

            <div className="filter-pills" role="tablist" aria-label="Task status filters">
              {FILTER_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  role="tab"
                  aria-selected={activeFilter === option.id}
                  className={`filter-pill ${
                    activeFilter === option.id ? 'active' : ''
                  }`}
                  onClick={() => setActiveFilter(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="empty-state">
              <div className="spinner" />
              <p>Loading your tasks...</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">
              <h3>No tasks found</h3>
              <p>
                {activeFilter === 'All'
                  ? 'Get started by creating your first task.'
                  : `You have no ${activeFilter.toLowerCase()} tasks right now.`}
              </p>
              {activeFilter === 'All' && (
                <button
                  className="btn btn-primary"
                  onClick={handleOpenAddModal}
                >
                  <PlusIcon size={18} />
                  <span>Create First Task</span>
                </button>
              )}
            </div>
          ) : (
            <div className="tasks-grid">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggleStatus={handleToggleStatus}
                  onEdit={handleOpenEditModal}
                  onDelete={handleDeleteTask}
                  isBusy={busyTaskId === task.id}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <TaskModal
        isOpen={isModalOpen}
        editingTask={editingTask}
        onClose={handleCloseModal}
        onSubmit={handleSaveTask}
        isSaving={isSaving}
      />
    </div>
  );
}
