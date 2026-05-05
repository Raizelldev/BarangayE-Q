import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarPlus,
  ListOrdered,
  ClipboardList,
  ArrowRight,
  ArrowUp,
  Clock } from
'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';
import { useQueue } from '../contexts/QueueContext';
export function ResidentDashboard() {
  const navigate = useNavigate();
  const { user } = useUser();
  const { queue, allAppointments } = useQueue();
  const [showAppointments, setShowAppointments] = useState(false);
  
  // Get user's appointments from queue
  const userAppointments = useMemo(() => {
    return allAppointments
      .filter(item => item.email === user?.email)
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [allAppointments, user?.email]);
  
  // Get current serving item
  const currentlyServing = useMemo(() => {
    return queue.find(item => item.status === 'serving');
  }, [queue]);
  
  // Get user's position in queue
  const userQueuePosition = useMemo(() => {
    const waitingItems = queue.filter(item => item.status === 'waiting');
    const userIndex = waitingItems.findIndex(item => item.email === user?.email);
    return userIndex !== -1 ? userIndex + 1 : null;
  }, [queue, user?.email]);
  
  const getOrdinalSuffix = (num: number): string => {
    const j = num % 10;
    const k = num % 100;
    if (j === 1 && k !== 11) {
      return num + 'st';
    }
    if (j === 2 && k !== 12) {
      return num + 'nd';
    }
    if (j === 3 && k !== 13) {
      return num + 'rd';
    }
    return num + 'th';
  };
  
  const containerVariants = {
    hidden: {
      opacity: 0
    },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };
  const itemVariants = {
    hidden: {
      opacity: 0,
      y: 20
    },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 24
      }
    }
  };
  return (
    <div className="space-y-8 pb-10">
      <motion.div
        initial={{
          opacity: 0,
          y: -20
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">
            Welcome back, {user?.name || 'Resident'}! 
          </h1>
          <p className="text-slate-500">
            Here's what's happening with your barangay requests today.
          </p>
        </div>
        <div className="neu-flat px-6 py-3 rounded-2xl flex items-center gap-3">
          <Clock className="text-blue-500" size={20} />
          <span className="font-medium text-slate-700">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric'
            })}
          </span>
        </div>
      </motion.div>

      {/* Current Queue Highlight */}
      {currentlyServing ? (
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.95
          }}
          animate={{
            opacity: 1,
            scale: 1
          }}
          transition={{
            delay: 0.2
          }}
          className="relative overflow-hidden rounded-3xl bg-gradient-primary p-8 text-white shadow-[0_20px_40px_-15px_rgba(30,64,175,0.5)]">
          
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl"></div>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <p className="text-blue-100 font-medium mb-1 uppercase tracking-wider text-sm">
                Now Serving
              </p>
              <h2 className="text-5xl md:text-6xl font-bold tracking-tight">
                {currentlyServing.id}
              </h2>
              <p className="mt-2 text-blue-50">{currentlyServing.service}</p>
            </div>
            {userQueuePosition && (
              <div className="text-center md:text-right bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <p className="text-blue-100 text-sm mb-1">Your Position</p>
                <p className="text-3xl font-bold">{userQueuePosition}{getOrdinalSuffix(userQueuePosition)}</p>
                <p className="mt-2 text-sm font-medium bg-white/20 py-1 px-3 rounded-full inline-block">
                  in line
                </p>
              </div>
            )}
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.95
          }}
          animate={{
            opacity: 1,
            scale: 1
          }}
          transition={{
            delay: 0.2
          }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-100 to-slate-200 p-8 text-slate-600 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)]">
          
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-slate-300 opacity-20 rounded-full blur-3xl"></div>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-center gap-6 text-center">
            <div>
              <div className="w-20 h-20 bg-slate-200 rounded-full flex items-center justify-center mb-4 shadow-inner">
                <ListOrdered size={40} className="text-slate-400" />
              </div>
              <h2 className="text-2xl font-bold text-slate-700 mb-2">
                No Active Queue
              </h2>
              <p className="text-slate-500 max-w-md">
                Book an appointment to get your queue number and track your position in line.
              </p>
              <button
                onClick={() => navigate('/book')}
                className="mt-6 px-6 py-3 bg-gradient-primary text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all flex items-center gap-2 mx-auto">
                <CalendarPlus size={20} />
                Book Appointment
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Action Cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <motion.div
          variants={itemVariants}
          whileHover={{
            scale: 1.03,
            y: -5
          }}
          whileTap={{
            scale: 0.98
          }}
          onClick={() => navigate('/book')}
          className="neu-card p-6 cursor-pointer group">
          
          <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300 shadow-inner">
            <CalendarPlus size={28} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">
            Book Appointment
          </h3>
          <p className="text-slate-500 text-sm mb-6">
            Schedule a visit for clearances, certificates, and other services.
          </p>
          <div className="flex items-center text-blue-600 font-medium text-sm group-hover:translate-x-2 transition-transform">
            Get started <ArrowRight size={16} className="ml-1" />
          </div>
        </motion.div>

        <motion.div
          variants={itemVariants}
          whileHover={{
            scale: 1.03,
            y: -5
          }}
          whileTap={{
            scale: 0.98
          }}
          onClick={() => navigate('/queue')}
          className="neu-card p-6 cursor-pointer group">
          
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-6 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300 shadow-inner">
            <ListOrdered size={28} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">
            View Queue Status
          </h3>
          <p className="text-slate-500 text-sm mb-6">
            Check real-time queue updates and your current position.
          </p>
          <div className="flex items-center text-emerald-600 font-medium text-sm group-hover:translate-x-2 transition-transform">
            Check status <ArrowRight size={16} className="ml-1" />
          </div>
        </motion.div>

        <motion.div
          variants={itemVariants}
          whileHover={{
            scale: 1.03,
            y: -5
          }}
          whileTap={{
            scale: 0.98
          }}
          onClick={() => setShowAppointments(!showAppointments)}
          className="neu-card p-6 cursor-pointer group">
          
          <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center mb-6 group-hover:bg-purple-600 group-hover:text-white transition-colors duration-300 shadow-inner">
            <ClipboardList size={28} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">
            My Appointments
          </h3>
          <p className="text-slate-500 text-sm mb-6">
            View your history and upcoming scheduled barangay visits.
          </p>
          <div className="flex items-center text-purple-600 font-medium text-sm group-hover:translate-x-2 transition-transform">
            {showAppointments ? 'Hide History' : 'View history'}{' '}
            {showAppointments ? (
              <ArrowUp size={16} className="ml-1" />
            ) : (
              <ArrowRight size={16} className="ml-1" />
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* Recent Activity */}
      {showAppointments && (
        <motion.div
        initial={{
          opacity: 0,
          y: 20
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          delay: 0.4
        }}
        className="neu-card p-8 mt-8">
        
        <h3 className="text-lg font-bold text-slate-800 mb-6">
          Recent Appointments
        </h3>
        <div className="space-y-4">
          {userAppointments.length > 0 ? (
            userAppointments.map((item, index) => (
              <div
                key={item.id}
                className="neu-flat p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl neu-pressed flex items-center justify-center text-slate-500 font-bold text-sm">
                      {item.id.split('-')[1]}
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-700">
                        {item.service}
                      </h4>
                      <p className="text-sm text-slate-500">
                        {new Date(item.timestamp).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                  <div
                    className={`px-4 py-1.5 rounded-full text-sm font-medium ${
                      item.status === 'waiting' ? 'bg-amber-100 text-amber-500' :
                      item.status === 'serving' ? 'bg-blue-100 text-blue-500' :
                      'bg-emerald-100 text-emerald-500'
                    } w-fit`}>
                    {item.status === 'done' ? 'Completed' : item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mb-4 shadow-inner mx-auto">
                  <ClipboardList size={32} className="text-slate-400" />
                </div>
                <h4 className="font-semibold text-slate-700 mb-2">
                  No Appointments Yet
                </h4>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Book your first appointment to see it here.
                </p>
              </div>
            )}
        </div>
      </motion.div>
      )}
    </div>
  );
}