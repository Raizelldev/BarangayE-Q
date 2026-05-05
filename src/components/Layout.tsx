import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { motion } from 'framer-motion';
import { useUser } from '../contexts/UserContext';

export function Layout() {
  const { user, logout } = useUser();
  
  if (!user) return null;
  return (
    <div className="flex h-screen bg-[#eef2f6] overflow-hidden">
      <Sidebar />

      <main className="flex-1 overflow-y-auto p-4 lg:p-8 pt-20 lg:pt-8">
        <motion.div
          initial={{
            opacity: 0,
            y: 20
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          exit={{
            opacity: 0,
            y: -20
          }}
          transition={{
            duration: 0.3
          }}
          className="max-w-6xl mx-auto h-full">
          
          <Outlet />
        </motion.div>
      </main>
    </div>);

}