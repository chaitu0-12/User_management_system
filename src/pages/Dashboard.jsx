// src/pages/Dashboard.jsx
import React, { useEffect, useState } from 'react';
import { Users, UserCheck, UserX, UserPlus, TrendingUp, ArrowUpRight } from 'lucide-react';
import { getUsers } from '../services/api';
import { NavLink } from 'react-router-dom';

const StatCard = ({ label, value, icon: Icon, color, change }) => {
  const colors = {
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    red: 'bg-red-50 text-red-600 border-red-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
  };
  return (
    <div className="card p-5 flex items-start justify-between gap-4">
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
        {change !== undefined && (
          <p className="text-xs text-emerald-600 font-medium mt-2 flex items-center gap-1">
            <TrendingUp size={12} /> <span>+{change} this month</span>
          </p>
        )}
      </div>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${colors[color]}`}>
        <Icon size={22} />
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getUsers({});
        if (!Array.isArray(data)) {
          throw new Error('Unexpected users API response. Expected a user array.');
        }
        const users = data;
        const active = users.filter((u) => u.status === 'Active').length;
        setStats({ total: users.length, active, inactive: users.length - active });
        setRecentUsers(users.slice(-5).reverse());
      } catch (err) {
        setStats({ total: 0, active: 0, inactive: 0 });
        setRecentUsers([]);
        setLoadError(err.message || 'Failed to load users. Check the backend service and VITE_API_URL configuration.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-6 w-full">
      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={loading ? '—' : stats.total} icon={Users} color="indigo" change={stats.total} />
        <StatCard label="Active Users" value={loading ? '—' : stats.active} icon={UserCheck} color="emerald" />
        <StatCard label="Inactive Users" value={loading ? '—' : stats.inactive} icon={UserX} color="red" />
        <StatCard label="New This Month" value={loading ? '—' : stats.total} icon={UserPlus} color="amber" />
      </div>

      {/* Quick actions */}
      <div className="card p-5">
        <h2 className="text-base font-bold text-slate-800 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <NavLink to="/register" className="btn-primary">
            <UserPlus size={16} /> Register New User
          </NavLink>
          <NavLink to="/users" className="btn-secondary">
            <Users size={16} /> Manage Users
          </NavLink>
        </div>
      </div>

      {/* Recent Users */}
      <div className="card">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-800">Recent Registrations</h2>
          <NavLink
            to="/users"
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
          >
            View all <ArrowUpRight size={14} />
          </NavLink>
        </div>
        {loading ? (
          <div className="p-8 text-center text-slate-400 text-sm">Loading...</div>
        ) : loadError ? (
          <div className="p-8 text-center text-red-600 text-sm" role="alert">
            {loadError}
          </div>
        ) : recentUsers.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            No users yet.{' '}
            <NavLink to="/register" className="text-indigo-600 hover:underline">
              Register the first user →
            </NavLink>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentUsers.map((u) => (
              <div key={u._id} className="flex items-center gap-4 px-5 py-3">
                {u.profilePicture ? (
                  <img
                    src={`${import.meta.env.VITE_API_URL}${u.profilePicture}`}
                    alt={u.fullName}
                    className="w-9 h-9 rounded-full object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center">
                    <span className="text-xs font-bold text-indigo-700">
                      {u.fullName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-700 truncate">{u.fullName}</p>
                  <p className="text-xs text-slate-400 truncate">{u.email}</p>
                </div>
                <span className={u.status === 'Active' ? 'badge-active' : 'badge-inactive'}>
                  {u.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
