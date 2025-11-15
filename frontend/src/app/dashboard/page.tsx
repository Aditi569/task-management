'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Task } from '@/types';
import { api } from '@/lib/api';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({ title: '', description: '', status: 'pending' });

  useEffect(() => {
    if (!user) {
      router.push('/');
      return;
    }
    loadTasks();
  }, [user, filter, search]);

  const loadTasks = async () => {
    try {
      const data = await api.getTasks(filter, search);
      setTasks(data);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createTask(formData);
      loadTasks();
      setShowForm(false);
      setFormData({ title: '', description: '', status: 'pending' });
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;
    try {
      await api.updateTask(editingTask.id, formData);
      loadTasks();
      setEditingTask(undefined);
      setShowForm(false);
      setFormData({ title: '', description: '', status: 'pending' });
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.deleteTask(id);
      loadTasks();
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const openEditForm = (task: Task) => {
    setEditingTask(task);
    setFormData({ title: task.title, description: task.description || '', status: task.status });
    setShowForm(true);
  };

  if (!user) return null;

  const statusColors: Record<string, { bg: string; text: string }> = {
    pending: { bg: '#fef3c7', text: '#92400e' },
    'in-progress': { bg: '#dbeafe', text: '#1e40af' },
    completed: { bg: '#d1fae5', text: '#065f46' }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f7fafc' }}>
      <nav style={{ background: 'white', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>Task Dashboard</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ color: '#4a5568' }}>Welcome, {user.name}</span>
            <button onClick={logout} style={{ padding: '8px 16px', background: '#e53e3e', color: 'white', borderRadius: '8px', cursor: 'pointer' }}>
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 20px' }}>
        <div style={{ marginBottom: '24px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ flex: '1 1 200px', padding: '10px 16px', border: '1px solid #cbd5e0', borderRadius: '8px' }}
          />
          <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ padding: '10px 16px', border: '1px solid #cbd5e0', borderRadius: '8px' }}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <button onClick={() => { setEditingTask(undefined); setFormData({ title: '', description: '', status: 'pending' }); setShowForm(true); }} style={{ padding: '10px 24px', background: '#667eea', color: 'white', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' }}>
            + New Task
          </button>
        </div>

        {showForm && (
          <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
              {editingTask ? 'Edit Task' : 'Create New Task'}
            </h2>
            <form onSubmit={editingTask ? handleUpdateTask : handleCreateTask} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px' }}>Title</label>
                <input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e0', borderRadius: '8px' }} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px' }}>Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e0', borderRadius: '8px' }} rows={3} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px' }}>Status</label>
                <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e0', borderRadius: '8px' }}>
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="submit" style={{ flex: 1, background: '#667eea', color: 'white', padding: '10px', borderRadius: '8px', cursor: 'pointer' }}>
                  {editingTask ? 'Update' : 'Create'}
                </button>
                <button type="button" onClick={() => { setShowForm(false); setEditingTask(undefined); }} style={{ flex: 1, background: '#e2e8f0', padding: '10px', borderRadius: '8px', cursor: 'pointer' }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px' }}>Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px', color: '#718096' }}>No tasks found. Create your first task!</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {tasks.map((task) => {
              const colors = statusColors[task.status] || { bg: '#e2e8f0', text: '#2d3748' };
              return (
                <div key={task.id} style={{ background: 'white', padding: '16px', borderRadius: '8px', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                    <h3 style={{ fontWeight: '600', fontSize: '18px' }}>{task.title}</h3>
                    <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '12px', background: colors.bg, color: colors.text }}>
                      {task.status}
                    </span>
                  </div>
                  {task.description && <p style={{ color: '#4a5568', fontSize: '14px', marginBottom: '16px' }}>{task.description}</p>}
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => openEditForm(task)} style={{ padding: '6px 12px', background: '#667eea', color: 'white', borderRadius: '6px', fontSize: '14px', cursor: 'pointer' }}>Edit</button>
                    <button onClick={() => handleDeleteTask(task.id)} style={{ padding: '6px 12px', background: '#e53e3e', color: 'white', borderRadius: '6px', fontSize: '14px', cursor: 'pointer' }}>Delete</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}