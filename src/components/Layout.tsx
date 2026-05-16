import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { motion } from 'framer-motion';
import { useUser } from '../contexts/UserContext';

export function Layout() {
  const { user } = useUser();

  if (!user) return null;

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#e8edf4' }}>
      <Sidebar />

      {/* Main content */}
      <main className="flex-1 overflow-y-auto relative">
        {/* Subtle top ambient light */}
        <div
          className="fixed top-0 right-0 left-0 h-1 z-30 pointer-events-none"
          style={{ background: 'linear-gradient(90deg,transparent,rgba(59,130,246,0.12),transparent)' }}
        />

        <div className="p-4 lg:p-8 pt-20 lg:pt-8 min-h-full">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-6xl mx-auto"
          >
            <Outlet />
          </motion.div>
        </div>
      </main>
    </div>
  );
}