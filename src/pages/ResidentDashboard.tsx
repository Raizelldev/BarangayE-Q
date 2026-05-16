import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarPlus, ListOrdered, ClipboardList,
  ArrowRight, ArrowUp, Clock,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';
import { useQueue } from '../contexts/QueueContext';

export function ResidentDashboard() {
  const navigate = useNavigate();
  const { user } = useUser();
  const { queue, allAppointments } = useQueue();
  const [showAppointments, setShowAppointments] = useState(false);

  const userAppointments = useMemo(() =>
    allAppointments
      .filter(item => item.email === user?.email)
      .sort((a, b) => b.timestamp - a.timestamp),
    [allAppointments, user?.email]
  );

  const currentlyServing = useMemo(() => queue.find(item => item.status === 'serving'), [queue]);

  const userQueuePosition = useMemo(() => {
    const waitingItems = queue.filter(item => item.status === 'waiting');
    const userIndex = waitingItems.findIndex(item => item.email === user?.email);
    return userIndex !== -1 ? userIndex + 1 : null;
  }, [queue, user?.email]);

  const getOrdinalSuffix = (num: number): string => {
    const j = num % 10, k = num % 100;
    if (j === 1 && k !== 11) return num + 'st';
    if (j === 2 && k !== 12) return num + 'nd';
    if (j === 3 && k !== 13) return num + 'rd';
    return num + 'th';
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 280, damping: 22 } },
  };

  const actionCards = [
    {
      icon: CalendarPlus,
      title: 'Book Appointment',
      desc: 'Schedule a visit for clearances, certificates, and other services.',
      cta: 'Get started',
      color: '#3b82f6',
      bgColor: 'rgba(59,130,246,0.1)',
      onClick: () => navigate('/book'),
    },
    {
      icon: ListOrdered,
      title: 'Queue Status',
      desc: 'Check real-time queue updates and your current position in line.',
      cta: 'Check status',
      color: '#10b981',
      bgColor: 'rgba(16,185,129,0.1)',
      onClick: () => navigate('/queue'),
    },
    {
      icon: ClipboardList,
      title: 'My Appointments',
      desc: 'View your history and upcoming scheduled barangay visits.',
      cta: showAppointments ? 'Hide history' : 'View history',
      color: '#8b5cf6',
      bgColor: 'rgba(139,92,246,0.1)',
      onClick: () => setShowAppointments(!showAppointments),
      isToggle: true,
    },
  ];

  return (
    <div className="space-y-8 pb-10">

      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <motion.span
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              className="text-2xl"
            >👋</motion.span>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
              Hello, {user?.name?.split(' ')[0] || 'Resident'}!
            </h1>
          </div>
          <p className="text-slate-400 font-medium ml-1">Here's your barangay service overview for today.</p>
        </div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="neu-flat-sm px-5 py-3 rounded-2xl flex items-center gap-2.5 shrink-0"
        >
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(59,130,246,0.12)' }}>
            <Clock size={15} style={{ color: '#3b82f6' }} />
          </div>
          <span className="font-semibold text-slate-600 text-sm">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </span>
        </motion.div>
      </motion.div>

      {/* ── Now Serving hero ── */}
      {currentlyServing ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 200, damping: 20 }}
          className="relative overflow-hidden rounded-3xl p-8 text-white"
          style={{
            background: 'linear-gradient(135deg,#3b82f6 0%,#1d4ed8 60%,#1e40af 100%)',
            boxShadow: '0 24px 48px -12px rgba(29,78,216,0.5)',
          }}
        >
          {/* Decoration */}
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }} />
          <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full" style={{ background: 'rgba(255,255,255,0.04)' }} />
          <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-white opacity-40" />
          <div className="absolute top-8 right-12 w-1 h-1 rounded-full bg-white opacity-30" />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-green-300 animate-pulse" />
                <p className="text-blue-200 font-bold text-xs uppercase tracking-widest">Now Serving</p>
              </div>
              <h2
                className="font-black tracking-tight leading-none queue-number"
                style={{ fontSize: 'clamp(3rem,8vw,5rem)' }}
              >
                {currentlyServing.id}
              </h2>
              <p className="mt-2 text-blue-100 font-medium">{currentlyServing.service}</p>
            </div>
            {userQueuePosition && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="text-center md:text-right p-6 rounded-2xl"
                style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.15)' }}
              >
                <p className="text-blue-200 text-xs font-bold uppercase tracking-wider mb-1">Your Position</p>
                <p className="text-4xl font-black">{getOrdinalSuffix(userQueuePosition)}</p>
                <p className="mt-1.5 text-xs font-bold bg-white/20 py-1 px-3 rounded-full inline-block text-blue-100">in line</p>
              </motion.div>
            )}
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="neu-card p-8 relative overflow-hidden"
        >
          <div className="absolute inset-0 rounded-3xl" style={{ background: 'linear-gradient(135deg,rgba(59,130,246,0.03),rgba(139,92,246,0.03))' }} />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0"
                style={{ background: 'rgba(59,130,246,0.08)', boxShadow: 'inset 3px 3px 8px rgba(197,204,216,0.5), inset -3px -3px 8px rgba(255,255,255,0.8)' }}
              >
                <ListOrdered size={28} style={{ color: '#3b82f6' }} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-700 mb-1">No Active Queue</h2>
                <p className="text-slate-400 text-sm font-medium max-w-xs">
                  Book an appointment to get your queue number and track your position.
                </p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/book')}
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-2xl font-bold text-white shrink-0 text-sm"
              style={{ background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', boxShadow: '0 8px 20px rgba(29,78,216,0.35)' }}
            >
              <CalendarPlus size={18} />
              Book Appointment
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* ── Action cards ── */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-3 gap-5"
      >
        {actionCards.map((card) => (
          <motion.div
            key={card.title}
            variants={itemVariants}
            whileHover={{ scale: 1.03, y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={card.onClick}
            className="neu-card p-6 cursor-pointer group relative overflow-hidden"
          >
            {/* Subtle gradient overlay on hover */}
            <div
              className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ background: `radial-gradient(ellipse at 0% 0%,${card.bgColor},transparent 70%)` }}
            />

            <div className="relative z-10">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5 transition-all duration-300"
                style={{
                  background: card.bgColor,
                  boxShadow: 'inset 2px 2px 6px rgba(197,204,216,0.3), inset -2px -2px 6px rgba(255,255,255,0.6)',
                }}
              >
                <card.icon size={22} style={{ color: card.color }} />
              </div>

              <h3 className="text-lg font-bold text-slate-800 mb-2">{card.title}</h3>
              <p className="text-slate-400 text-sm mb-5 leading-relaxed font-medium">{card.desc}</p>

              <div className="flex items-center gap-1.5 text-sm font-bold transition-all duration-200 group-hover:gap-2.5" style={{ color: card.color }}>
                {card.cta}
                <motion.span
                  animate={card.isToggle && showAppointments ? { rotate: 90 } : { rotate: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {card.isToggle && showAppointments ? <ArrowUp size={15} /> : <ArrowRight size={15} />}
                </motion.span>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* ── Appointments history ── */}
      <AnimatePresence>
        {showAppointments && (
          <motion.div
            initial={{ opacity: 0, y: 16, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: 8, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="neu-card p-8 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-800">Recent Appointments</h3>
              <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
                {userAppointments.length} total
              </span>
            </div>

            <div className="space-y-3">
              {userAppointments.length > 0 ? (
                userAppointments.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="neu-flat p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-500 font-bold text-xs shrink-0 queue-number"
                        style={{ boxShadow: 'inset 3px 3px 7px #c5ccd8, inset -3px -3px 7px #ffffff' }}
                      >
                        {item.id.split('-')[1]}
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-700 text-sm">{item.service}</h4>
                        <p className="text-xs text-slate-400 mt-0.5 font-medium">
                          {new Date(item.timestamp).toLocaleDateString('en-US', {
                            month: 'short', day: 'numeric', year: 'numeric',
                            hour: '2-digit', minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>

                    <span
                      className="px-3 py-1.5 rounded-full text-xs font-bold w-fit shrink-0"
                      style={
                        item.status === 'waiting' ? { background: 'rgba(245,158,11,0.1)', color: '#d97706', border: '1px solid rgba(245,158,11,0.2)' } :
                        item.status === 'serving' ? { background: 'rgba(59,130,246,0.1)', color: '#2563eb', border: '1px solid rgba(59,130,246,0.2)' } :
                        { background: 'rgba(16,185,129,0.1)', color: '#059669', border: '1px solid rgba(16,185,129,0.2)' }
                      }
                    >
                      {item.status === 'done' ? 'Completed' : item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                    </span>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-14">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 mx-auto"
                    style={{ boxShadow: 'inset 4px 4px 10px #c5ccd8, inset -4px -4px 10px #ffffff' }}
                  >
                    <ClipboardList size={28} className="text-slate-300" />
                  </div>
                  <h4 className="font-bold text-slate-600 mb-1">No Appointments Yet</h4>
                  <p className="text-sm text-slate-400 font-medium">Book your first appointment to see it here.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}