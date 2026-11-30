// src/pages/UserManagement.jsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Search, Eye, Edit2, Trash2, CheckCircle2, XCircle,
  UserPlus, Filter, RefreshCw, Users, ChevronRight,
} from 'lucide-react';
import { getUsers, deleteUser, toggleUserStatus } from '../services/api';
import Modal from '../components/Modal';
import { useNavigate } from 'react-router-dom';

const AVATAR_API = 'https://ui-avatars.com/api/?background=e0e7ff&color=4f46e5&bold=true&size=64&name=';
const EMPTY_USERS = [];

const UserManagement = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewUser, setViewUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const safeUsers = Array.isArray(users) ? users : EMPTY_USERS;

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await getUsers({
        search: search.trim() || undefined,
        status: statusFilter !== 'All' ? statusFilter : undefined,
      });
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setUsers([]);
      setError(
        err.response?.data?.message ||
        err.message ||
        'Failed to load users. Check the backend service and VITE_API_URL configuration.'
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(load, 300); // debounce search
    return () => clearTimeout(timer);
  }, [load]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteUser(deleteTarget._id);
      setDeleteTarget(null);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    } finally {
      setDeleting(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      await toggleUserStatus(id);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Status change failed.');
    }
  };

  const stats = useMemo(() => ({
    total: safeUsers.length,
    active: safeUsers.filter((u) => u.status === 'Active').length,
    inactive: safeUsers.filter((u) => u.status === 'Inactive').length,
  }), [safeUsers]);

  return (
    <div className="space-y-5 w-full">
      {/* Summary badges */}
      <div className="flex flex-wrap gap-3">
        {[
          { label: 'Total', value: stats.total, color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
          { label: 'Active', value: stats.active, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
          { label: 'Inactive', value: stats.inactive, color: 'bg-red-50 text-red-700 border-red-200' },
        ].map(({ label, value, color }) => (
          <div key={label} className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-semibold ${color}`}>
            <Users size={14} />
            {label}: {loading ? '—' : value}
          </div>
        ))}
      </div>

      {/* Filters row */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            {/* Search */}
            <div className="relative flex-1 max-w-xs">
              <Search size={16} className="absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search name or email…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-9 text-sm"
              />
            </div>
            {/* Status filter */}
            <div className="relative">
              <Filter size={16} className="absolute left-3 top-3 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field pl-9 pr-8 text-sm w-36"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={load}
              className="btn-secondary text-sm"
              title="Refresh"
            >
              <RefreshCw size={14} />
            </button>
            <button
              onClick={() => navigate('/register')}
              className="btn-primary text-sm"
            >
              <UserPlus size={14} /> Add User
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full" aria-label="User Management Table">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {['User', 'Email', 'Mobile', 'Age', 'Gender', 'Country', 'Registered', 'Status', 'Actions'].map(
                  (h) => <th key={h} className="table-th">{h}</th>
                )}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="text-center py-16 text-slate-400 text-sm">
                    <div className="flex flex-col items-center gap-2">
                      <span className="w-6 h-6 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                      Loading users…
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={9} className="text-center py-14 text-red-500 text-sm">{error}</td>
                </tr>
              ) : safeUsers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-14 text-slate-400 text-sm">
                    <div className="flex flex-col items-center gap-2">
                      <Users size={36} className="text-slate-200" />
                      <span>No users found</span>
                      <button onClick={() => navigate('/register')} className="text-indigo-600 text-xs font-medium hover:underline flex items-center gap-1 mt-1">
                        Register the first user <ChevronRight size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                safeUsers.map((user) => <UserRow key={user._id} user={user} onView={setViewUser} onEdit={() => navigate(`/register?edit=${user._id}`)} onDelete={setDeleteTarget} onToggle={handleToggle} />)
              )}
            </tbody>
          </table>
        </div>
        {/* Footer */}
        {!loading && safeUsers.length > 0 && (
          <div className="px-5 py-3 border-t border-slate-100 text-xs text-slate-400">
            Showing {safeUsers.length} user{safeUsers.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* ── View Modal ── */}
      <Modal isOpen={!!viewUser} onClose={() => setViewUser(null)} title="User Profile" size="md">
        {viewUser && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <img
                src={viewUser.profilePicture
                  ? `${import.meta.env.VITE_API_URL}${viewUser.profilePicture}`
                  : `${AVATAR_API}${encodeURIComponent(viewUser.fullName)}`}
                alt={viewUser.fullName}
                className="w-16 h-16 rounded-2xl object-cover border border-slate-200"
              />
              <div>
                <p className="text-lg font-bold text-slate-800">{viewUser.fullName}</p>
                <p className="text-sm text-slate-500">{viewUser.email}</p>
                <span className={viewUser.status === 'Active' ? 'badge-active' : 'badge-inactive'}>
                  {viewUser.status}
                </span>
              </div>
            </div>
            <hr className="border-slate-100" />
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                ['Mobile', viewUser.mobile],
                ['Age', viewUser.age],
                ['Date of Birth', viewUser.dob ? new Date(viewUser.dob).toLocaleDateString() : '—'],
                ['Gender', viewUser.gender],
                ['Country', viewUser.country],
                ['State', viewUser.state],
                ['Registered', new Date(viewUser.createdAt).toLocaleDateString()],
                ['Hobbies', (viewUser.hobbies || []).join(', ') || '—'],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-slate-400 text-xs font-medium">{k}</p>
                  <p className="text-slate-700 font-medium">{v ?? '—'}</p>
                </div>
              ))}
            </div>
            {viewUser.address && (
              <div>
                <p className="text-slate-400 text-xs font-medium">Address</p>
                <p className="text-slate-700 text-sm">{viewUser.address}</p>
              </div>
            )}
            <div className="flex gap-2 pt-2">
              <button
                className="btn-primary flex-1"
                onClick={() => { setViewUser(null); navigate(`/register?edit=${viewUser._id}`); }}
              >
                <Edit2 size={14} /> Edit
              </button>
              <button className="btn-secondary" onClick={() => setViewUser(null)}>Close</button>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Delete Confirm Modal ── */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Confirm Delete" size="sm">
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Are you sure you want to permanently delete{' '}
              <span className="font-semibold text-slate-800">{deleteTarget.fullName}</span>?
              This action cannot be undone.
            </p>
            <div className="flex gap-2">
              <button
                className="btn-danger flex-1 flex items-center justify-center gap-2"
                disabled={deleting}
                onClick={handleDelete}
              >
                {deleting ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <Trash2 size={14} />}
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
              <button className="btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

// Individual table row component
const UserRow = ({ user, onView, onEdit, onDelete, onToggle }) => {
  const AVATAR_API = 'https://ui-avatars.com/api/?background=e0e7ff&color=4f46e5&bold=true&size=64&name=';
  return (
    <tr className="table-row">
      <td className="table-td">
        <div className="flex items-center gap-3">
          <img
            src={user.profilePicture
              ? `${import.meta.env.VITE_API_URL}${user.profilePicture}`
              : `${AVATAR_API}${encodeURIComponent(user.fullName)}`}
            alt={user.fullName}
            className="w-9 h-9 rounded-xl object-cover border border-slate-200 flex-shrink-0"
          />
          <span className="font-semibold text-slate-700 whitespace-nowrap">{user.fullName}</span>
        </div>
      </td>
      <td className="table-td text-slate-500">{user.email}</td>
      <td className="table-td text-slate-500 whitespace-nowrap">{user.mobile}</td>
      <td className="table-td">{user.age}</td>
      <td className="table-td">{user.gender}</td>
      <td className="table-td">{user.country}</td>
      <td className="table-td whitespace-nowrap text-slate-500">
        {new Date(user.createdAt).toLocaleDateString()}
      </td>
      <td className="table-td">
        <span className={user.status === 'Active' ? 'badge-active' : 'badge-inactive'}>
          {user.status}
        </span>
      </td>
      <td className="table-td">
        <div className="flex items-center gap-1">
          {/* View */}
          <ActionBtn label="View" color="text-indigo-600 hover:bg-indigo-50" onClick={() => onView(user)}>
            <Eye size={15} />
          </ActionBtn>
          {/* Edit */}
          <ActionBtn label="Edit" color="text-amber-600 hover:bg-amber-50" onClick={onEdit}>
            <Edit2 size={15} />
          </ActionBtn>
          {/* Delete */}
          <ActionBtn label="Delete" color="text-red-600 hover:bg-red-50" onClick={() => onDelete(user)}>
            <Trash2 size={15} />
          </ActionBtn>
          {/* Toggle status */}
          {user.status === 'Active' ? (
            <ActionBtn label="Deactivate" color="text-slate-500 hover:bg-slate-100" onClick={() => onToggle(user._id)}>
              <XCircle size={15} />
            </ActionBtn>
          ) : (
            <ActionBtn label="Activate" color="text-emerald-600 hover:bg-emerald-50" onClick={() => onToggle(user._id)}>
              <CheckCircle2 size={15} />
            </ActionBtn>
          )}
        </div>
      </td>
    </tr>
  );
};

const ActionBtn = ({ label, color, onClick, children }) => (
  <button
    onClick={onClick}
    title={label}
    aria-label={label}
    className={`w-7 h-7 flex items-center justify-center rounded-lg transition ${color}`}
  >
    {children}
  </button>
);

export default UserManagement;
