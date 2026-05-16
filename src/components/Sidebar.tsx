import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, CalendarPlus, ListOrdered,
  LogOut, Users, Menu, X, ChevronRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../contexts/UserContext';

export function Sidebar() {
  const { user, logout, currentAvatar } = useUser();
  const navigate = useNavigate();

  if (!user) return null;
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const residentLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, color: '#3b82f6' },
    { name: 'Book Appointment', path: '/book', icon: CalendarPlus, color: '#10b981' },
    { name: 'Queue Status', path: '/queue', icon: ListOrdered, color: '#f59e0b' },
  ];

  const adminLinks = [
    { name: 'Admin Dashboard', path: '/admin', icon: LayoutDashboard, color: '#3b82f6' },
    { name: 'Queue Management', path: '/admin/queue', icon: Users, color: '#8b5cf6' },
  ];

  const links = user.role === 'resident' ? residentLinks : adminLinks;

  const getInitials = (name: string) =>
    name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  const SidebarContent = () => (
    <div className="flex flex-col h-full py-7 px-5">

      {/* ── Logo ── */}
      <div className="flex items-center gap-3 px-2 mb-10">
        <div
          className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
          style={{
            background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)',
            boxShadow: '0 8px 20px rgba(29,78,216,0.4)',
          }}
        >
          <span className="text-white font-black text-sm tracking-tight">BEQ</span>
        </div>
        <div>
          <p className="font-extrabold text-slate-800 text-sm leading-tight">E-Queue</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Barangay System</p>
        </div>
      </div>

      {/* ── Nav links ── */}
      <nav className="flex-1 space-y-2">
        <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest px-3 mb-3">
          {user.role === 'admin' ? 'Management' : 'Navigation'}
        </p>
        {links.map((link) => {
          const isActive =
            location.pathname === link.path ||
            (link.path === '/admin/queue' && location.pathname.includes('/admin/queue'));

          return (
            <NavLink
              key={link.name}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className="block relative"
            >
              <motion.div
                whileHover={{ x: isActive ? 0 : 3 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-3.5 px-4 py-3.5 rounded-2xl transition-all duration-200 relative overflow-hidden group"
                style={isActive ? {
                  background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)',
                  boxShadow: '0 8px 20px rgba(29,78,216,0.35)',
                } : {
                  background: 'transparent',
                }}
              >
                {/* hover bg */}
                {!isActive && (
                  <div
                    className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    style={{ background: 'rgba(59,130,246,0.06)' }}
                  />
                )}

                {/* Icon container */}
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200"
                  style={isActive
                    ? { background: 'rgba(255,255,255,0.2)' }
                    : { background: `${link.color}14`, boxShadow: 'inset 2px 2px 5px rgba(0,0,0,0.04)' }
                  }
                >
                  <link.icon
                    size={16}
                    style={{ color: isActive ? '#ffffff' : link.color }}
                  />
                </div>

                <span
                  className="font-semibold text-sm relative z-10"
                  style={{ color: isActive ? '#ffffff' : '#475569' }}
                >
                  {link.name}
                </span>

                {isActive && (
                  <motion.div
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="ml-auto"
                  >
                    <ChevronRight size={14} className="text-white/70" />
                  </motion.div>
                )}
              </motion.div>
            </NavLink>
          );
        })}
      </nav>

      {/* ── User profile card ── */}
      <div className="mt-auto">
        <div className="divider mb-5" />
        <div className="flex items-center gap-3 px-2 mb-4">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 overflow-hidden font-bold text-sm"
            style={{
              background: currentAvatar ? 'transparent' : 'linear-gradient(135deg,#60a5fa,#2563eb)',
              color: 'white',
              boxShadow: '0 4px 12px rgba(37,99,235,0.3)',
            }}
          >
            {currentAvatar
              ? <img src={currentAvatar} alt="avatar" className="w-full h-full object-cover" />
              : getInitials(user.name)
            }
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-700 truncate">{user.name}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: user.role === 'admin' ? '#2563eb' : '#10b981' }}>
              {user.role}
            </p>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => { logout(); navigate('/'); }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold text-sm transition-all duration-200 group"
          style={{
            background: 'rgba(239,68,68,0.06)',
            color: '#ef4444',
            border: '1px solid rgba(239,68,68,0.1)',
          }}
        >
          <LogOut size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          Sign Out
        </motion.button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <motion.button
        whileTap={{ scale: 0.93 }}
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-3 rounded-xl text-blue-600"
        style={{
          background: '#e8edf4',
          boxShadow: '5px 5px 10px #c5ccd8, -5px -5px 10px #ffffff',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.span
            key={isOpen ? 'x' : 'menu'}
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </motion.span>
        </AnimatePresence>
      </motion.button>

      {/* Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="lg:hidden fixed inset-0 z-40"
            style={{ background: 'rgba(30,41,59,0.18)', backdropFilter: 'blur(4px)' }}
          />
        )}
      </AnimatePresence>

      {/* Sidebar panel */}
      <motion.aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-68 transform transition-transform duration-300 ease-in-out lg:transform-none ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{
          width: 264,
          background: '#e8edf4',
          borderRight: '1px solid rgba(255,255,255,0.6)',
          boxShadow: '10px 0 24px rgba(197,204,216,0.4)',
        }}
      >
        <SidebarContent />
      </motion.aside>
    </>
  );
}