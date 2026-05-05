import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarPlus,
  ListOrdered,
  LogOut,
  Users,
  Menu,
  X } from
'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../contexts/UserContext';

export function Sidebar() {
  const { user, logout } = useUser();
  const navigate = useNavigate();
  
  if (!user) return null;
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const residentLinks = [
  {
    name: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard
  },
  {
    name: 'Book Appointment',
    path: '/book',
    icon: CalendarPlus
  },
  {
    name: 'Queue Status',
    path: '/queue',
    icon: ListOrdered
  }];

  const adminLinks = [
  {
    name: 'Admin Dashboard',
    path: '/admin',
    icon: LayoutDashboard
  },
  {
    name: 'Queue Management',
    path: '/admin/queue',
    icon: Users
  }];

  const links = user.role === 'resident' ? residentLinks : adminLinks;
  const toggleSidebar = () => setIsOpen(!isOpen);
  const SidebarContent = () =>
  <div className="flex flex-col h-full p-6">
      <div className="flex items-center justify-center mb-10">
        <div className="w-16 h-16 rounded-full bg-gradient-primary flex items-center justify-center text-white font-bold text-lg shadow-lg">
          BEQ
        </div>
      </div>

      <nav className="flex-1 space-y-4">
        {links.map((link) => {
        const isActive =
        location.pathname === link.path ||
        link.path === '/admin/queue' &&
        location.pathname.includes('/admin/queue');
        return (
          <NavLink
            key={link.name}
            to={link.path}
            onClick={() => setIsOpen(false)}
            className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${isActive ? 'bg-gradient-primary text-white shadow-lg shadow-blue-500/30' : 'neu-flat text-slate-600 hover:text-blue-600'}`}>
            
              <link.icon size={20} className={isActive ? 'text-white' : ''} />
              <span className="font-medium">{link.name}</span>
            </NavLink>);

      })}
      </nav>

      <div className="mt-auto pt-8 border-t border-slate-300/50">
        <button
        onClick={() => {
          logout();
          navigate('/');
        }}
        className="flex items-center gap-4 px-4 py-3 rounded-xl neu-button text-red-500 hover:text-red-600 w-full justify-center">
        
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>;

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={toggleSidebar}
        className="lg:hidden fixed top-4 left-4 z-50 p-3 rounded-xl neu-button text-blue-600">
        
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen &&
        <motion.div
          initial={{
            opacity: 0
          }}
          animate={{
            opacity: 1
          }}
          exit={{
            opacity: 0
          }}
          onClick={toggleSidebar}
          className="lg:hidden fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40" />

        }
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-72 bg-[#eef2f6] border-r border-white/50 shadow-[10px_0_20px_rgba(209,217,230,0.5)] transform transition-transform duration-300 ease-in-out lg:transform-none ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        <SidebarContent />
      </motion.aside>
    </>);

}