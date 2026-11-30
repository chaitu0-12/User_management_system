// src/components/Header.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Menu, Bell, CheckCheck, UserPlus, Users } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getUsers } from '../services/api';

const pageTitles = {
  '/dashboard': { title: 'Dashboard', sub: 'Welcome back, Admin' },
  '/register': { title: 'Register User', sub: 'Add a new user to the system' },
  '/users': { title: 'User Management', sub: 'View and manage all registered users' },
};

const Header = ({ onMenuClick }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const page = pageTitles[location.pathname] || { title: 'Admin', sub: '' };

  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(true);
  const [loadingNotif, setLoadingNotif] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const toggleNotifications = async () => {
    const nextOpen = !notifOpen;
    setNotifOpen(nextOpen);
    if (nextOpen) {
      setLoadingNotif(true);
      try {
        const { data } = await getUsers({});
        setNotifications(data.slice(-5).reverse());
      } catch {
        setNotifications([]);
      } finally {
        setLoadingNotif(false);
      }
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4 flex-shrink-0">
      {/* Left: hamburger + page title */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-slate-800 leading-tight">{page.title}</h1>
          <p className="text-xs text-slate-500">{page.sub}</p>
        </div>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-2">
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={toggleNotifications}
            className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label="Notifications"
            aria-expanded={notifOpen}
          >
            <Bell size={20} />
            {unread && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-200 z-50 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                <span className="text-sm font-bold text-slate-800">Notifications</span>
                {unread && (
                  <button
                    type="button"
                    onClick={() => setUnread(false)}
                    className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
                  >
                    <CheckCheck size={13} /> Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {loadingNotif ? (
                  <div className="p-4 text-center text-xs text-slate-400">Loading activity...</div>
                ) : notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">No recent notifications</div>
                ) : (
                  notifications.map((u) => (
                    <button
                      key={u._id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        setUnread(false);
                        navigate('/users');
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-slate-50 transition flex items-start gap-3"
                    >
                      <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <UserPlus size={14} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-800 truncate">
                          {u.fullName} registered
                        </p>
                        <p className="text-xs text-slate-500 truncate">{u.email}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {new Date(u.createdAt).toLocaleDateString()} • {u.status}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>

              <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/users');
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
                >
                  <Users size={13} /> View all users
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center shadow-sm ml-1">
          <span className="text-xs font-bold text-white">AD</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
