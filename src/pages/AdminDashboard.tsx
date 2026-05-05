import React, { useMemo, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle, Clock, Mic, Check, MoreVertical,
  Inbox, PartyPopper, TrendingUp, Activity, Play,
  Bell, History, Trash2, Camera, X, ChevronDown, ChevronUp
} from 'lucide-react';
import { useQueue } from '../contexts/QueueContext';
import { useUser } from '../contexts/UserContext';

export function AdminDashboard() {
  const { queue, allAppointments, updateQueueItem, removeFromQueue, completedToday, incrementCompleted, resetQueue } = useQueue();
  const { user, currentAvatar, setAvatar } = useUser();
  const [showHistory, setShowHistory] = useState(false);
  const [notifiedId, setNotifiedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => {
    const total = queue.length + completedToday;
    const waiting = queue.filter(q => q.status === 'waiting').length;
    const serving = queue.filter(q => q.status === 'serving').length;
    return { total, waiting: waiting + serving, completed: completedToday };
  }, [queue, completedToday]);

  const activeQueue = queue.filter(q => q.status !== 'done');
  const currentlyServing = queue.find(q => q.status === 'serving');

  // History: all done appointments from allAppointments
  const historyList = useMemo(() =>
    allAppointments
      .filter(a => a.status === 'done')
      .sort((a, b) => b.timestamp - a.timestamp),
    [allAppointments]
  );

  // Next waiting person (for Notify)
  const nextWaiting = useMemo(() =>
    queue.filter(q => q.status === 'waiting')[0] || null,
    [queue]
  );

  const handleServeNow = (id: string) => {
    if (currentlyServing) {
      incrementCompleted();
      removeFromQueue(currentlyServing.id);
    }
    updateQueueItem(id, { status: 'serving' });
    setNotifiedId(null);
  };

  const handleMarkDone = (id: string) => {
    incrementCompleted();
    removeFromQueue(id);
    setNotifiedId(null);
  };

  const handleCallNext = () => {
    if (currentlyServing) {
      incrementCompleted();
      removeFromQueue(currentlyServing.id);
    }
    setTimeout(() => {
      const next = queue.find(q => q.status === 'waiting' && q.id !== currentlyServing?.id);
      if (next) updateQueueItem(next.id, { status: 'serving' });
    }, 50);
    setNotifiedId(null);
  };

  const handleNotify = (id: string) => {
    setNotifiedId(id);
    // Auto-dismiss after 4s
    setTimeout(() => setNotifiedId(prev => prev === id ? null : prev), 4000);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    const reader = new FileReader();
    reader.onload = ev => {
      if (ev.target?.result && user) {
        setAvatar(user.email, ev.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const getInitials = (name: string) =>
    name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'waiting': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'serving': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'done':    return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default:        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getAvatarColor = (status: string) => {
    switch (status) {
      case 'waiting': return 'bg-amber-500 text-white';
      case 'serving': return 'bg-blue-500 text-white';
      case 'done':    return 'bg-emerald-500 text-white';
      default:        return 'bg-slate-400 text-white';
    }
  };

  return (
    <div className="space-y-8 pb-10">

      {/* ── Notify Toast ── */}
      <AnimatePresence>
        {notifiedId && (
          <motion.div
            initial={{ opacity: 0, y: -60, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -60, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 bg-gradient-primary text-white px-6 py-4 rounded-2xl shadow-[0_16px_40px_rgba(30,64,175,0.45)] max-w-sm w-full">
            <Bell size={22} className="animate-bounce shrink-0" />
            <div className="flex-1">
              <p className="font-bold text-sm">Notification Sent!</p>
              <p className="text-blue-100 text-xs mt-0.5">
                "Please prepare, you're the next to be served."
              </p>
            </div>
            <button onClick={() => setNotifiedId(null)} className="text-white/70 hover:text-white">
              <X size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {/* Profile photo */}
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <div className="w-14 h-14 rounded-2xl overflow-hidden neu-card flex items-center justify-center">
              {currentAvatar
                ? <img src={currentAvatar} alt="avatar" className="w-full h-full object-cover" />
                : <span className="text-xl font-black text-blue-600">{getInitials(user?.name || 'A')}</span>
              }
            </div>
            <div className="absolute inset-0 bg-black/40 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Camera size={18} className="text-white" />
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Admin Dashboard</h1>
            <p className="text-slate-500">Manage barangay service queues and appointments.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => resetQueue()}
            className="px-4 py-3 neu-button text-red-600 rounded-xl font-bold flex items-center gap-2">
            Reset Queue
          </motion.button>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={handleCallNext}
            disabled={activeQueue.length === 0}
            className="px-6 py-3 bg-gradient-primary text-white rounded-xl font-bold shadow-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
            <Mic size={20} />
            Call Next Number
          </motion.button>
        </div>
      </div>

      {/* ── Now Serving Banner ── */}
      <AnimatePresence>
        {currentlyServing && (
          <motion.div
            key={currentlyServing.id}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="relative overflow-hidden rounded-3xl bg-gradient-primary p-6 text-white shadow-[0_20px_40px_-15px_rgba(30,64,175,0.5)]">
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl" />
            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center font-bold text-2xl border-2 border-white/40">
                  {getInitials(currentlyServing.name)}
                </div>
                <div>
                  <p className="text-blue-100 text-sm font-medium uppercase tracking-wider mb-1">🔔 Now Serving at Counter 1</p>
                  <p className="text-3xl font-black tracking-tight">{currentlyServing.id}</p>
                  <p className="text-blue-100 text-sm mt-1">{currentlyServing.name} • {currentlyServing.service}</p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={() => handleMarkDone(currentlyServing.id)}
                className="flex items-center gap-2 px-6 py-3 bg-white text-blue-700 rounded-xl font-bold shadow-lg hover:bg-emerald-50 hover:text-emerald-700 transition-colors">
                <Check size={20} />
                Mark as Done
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Stats ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Total Today', value: stats.total, icon: <Activity size={32} />, color: 'blue', sub: 'Active', subEl: <TrendingUp size={12} className="text-emerald-500" /> },
          { label: 'Waiting',     value: stats.waiting, icon: <Clock size={32} />, color: 'amber', sub: 'In Queue', subEl: <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" /> },
          { label: 'Completed',   value: stats.completed, icon: <CheckCircle size={32} />, color: 'emerald', sub: 'Done', subEl: <div className="w-2 h-2 bg-emerald-400 rounded-full" /> },
        ].map(({ label, value, icon, color, sub, subEl }) => (
          <motion.div key={label} whileHover={{ y: -8 }} className="neu-card p-6 flex items-center gap-6 transition-all duration-300">
            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br from-${color}-100 to-${color}-200 text-${color}-600 flex items-center justify-center shadow-inner`}>
              {icon}
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">{label}</p>
              <motion.p key={value} initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="text-3xl font-bold text-slate-800">{value}</motion.p>
              <div className="flex items-center gap-1 mt-1">{subEl}<span className={`text-xs text-${color}-600 font-medium`}>{sub}</span></div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── Active Queue ── */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-slate-800">Active Queue</h2>
          <div className="neu-pressed px-4 py-2 rounded-lg text-sm font-medium text-slate-600">Counter 1</div>
        </div>

        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {activeQueue.length > 0 ? activeQueue.map(item => (
              <motion.div layout key={item.id}
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, x: -100, transition: { duration: 0.5, ease: 'easeInOut' } }}
                whileHover={{ scale: 1.01 }}
                className={`neu-card p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 ${item.status === 'serving' ? 'border-2 border-blue-400/50 bg-blue-50/30' : ''}`}>

                <div className="flex items-center gap-4 sm:gap-6">
                  <div className="relative">
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg shadow-inner transition-all duration-300 ${getAvatarColor(item.status)}`}>
                      {getInitials(item.name)}
                    </div>
                    {item.status === 'serving' && (
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-blue-400 rounded-full border-2 border-white animate-pulse" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-bold text-lg text-slate-800">{item.id}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${getStatusBadge(item.status)}`}>
                        {item.status === 'waiting' ? 'WAITING' : item.status === 'serving' ? 'SERVING' : 'DONE'}
                      </span>
                    </div>
                    <p className="text-slate-700 font-semibold">{item.name}</p>
                    <p className="text-sm text-slate-500">{item.service}</p>
                    {item.preferredDate && (
                      <p className="text-xs text-slate-400 mt-1">
                        📅 {new Date(`${item.preferredDate}T${item.preferredTime || '00:00'}`).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 sm:ml-auto">
                  {/* Notify — only for the next waiting person */}
                  {item.status === 'waiting' && nextWaiting?.id === item.id && (
                    <motion.button
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={() => handleNotify(item.id)}
                      className={`p-3 rounded-xl neu-button flex items-center gap-2 font-medium transition-all duration-200 ${notifiedId === item.id ? 'text-white bg-blue-500' : 'text-blue-500'}`}
                      title="Notify next resident">
                      <Bell size={18} />
                      <span className="font-medium text-sm">Notify</span>
                    </motion.button>
                  )}
                  {item.status === 'waiting' && (
                    <motion.button
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={() => handleServeNow(item.id)}
                      className="p-3 rounded-xl neu-button text-blue-600 flex items-center gap-2 transition-all duration-200 font-medium"
                      title="Serve Now">
                      <Play size={18} />
                      <span className="font-medium text-sm">Serve Now</span>
                    </motion.button>
                  )}
                  {item.status === 'serving' && (
                    <motion.button
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={() => handleMarkDone(item.id)}
                      className="p-3 rounded-xl neu-button text-emerald-600 flex items-center gap-2 transition-all duration-200"
                      title="Mark as Done">
                      <Check size={20} />
                      <span className="font-medium text-sm">Done</span>
                    </motion.button>
                  )}
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    className="p-3 rounded-xl neu-button text-slate-400 hover:text-slate-600 transition-colors">
                    <MoreVertical size={20} />
                  </motion.button>
                </div>
              </motion.div>
            )) : (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="neu-card p-12 flex flex-col items-center justify-center text-center">
                {stats.total === 0 ? (
                  <>
                    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4 shadow-inner text-slate-400"><Inbox size={40} /></div>
                    <h3 className="text-xl font-bold text-slate-700 mb-2">No active queue</h3>
                    <p className="text-slate-500">There are currently no residents waiting in line.</p>
                  </>
                ) : (
                  <>
                    <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-4 shadow-inner text-emerald-500"><PartyPopper size={40} /></div>
                    <h3 className="text-xl font-bold text-slate-700 mb-2">All services completed for today!</h3>
                    <p className="text-slate-500">Great job! All {stats.total} appointments have been handled.</p>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Queue Management / Transaction History ── */}
      <div className="neu-card overflow-hidden">
        <button
          onClick={() => setShowHistory(h => !h)}
          className="w-full flex items-center justify-between p-6 hover:bg-slate-50/50 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shadow-inner">
              <History size={20} />
            </div>
            <div className="text-left">
              <h2 className="text-lg font-bold text-slate-800">Queue Management</h2>
              <p className="text-sm text-slate-500">{historyList.length} completed transaction{historyList.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {historyList.length > 0 && showHistory && (
              <motion.button
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={e => { e.stopPropagation(); resetQueue(); }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-red-500 neu-button">
                <Trash2 size={15} />
                Clear History
              </motion.button>
            )}
            {showHistory ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
          </div>
        </button>

        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden">
              <div className="px-6 pb-6 space-y-3 border-t border-slate-100 pt-4">
                {historyList.length === 0 ? (
                  <div className="text-center py-10 text-slate-400">
                    <History size={36} className="mx-auto mb-3 opacity-40" />
                    <p className="font-medium">No completed transactions yet</p>
                  </div>
                ) : historyList.map((item, i) => (
                  <motion.div key={item.id}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="neu-flat p-4 rounded-2xl flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-sm shadow-inner">
                        {getInitials(item.name)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-700 text-sm">{item.id}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-600 font-semibold">Completed</span>
                        </div>
                        <p className="text-sm text-slate-600">{item.name} — {item.service}</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {new Date(item.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <CheckCircle size={20} className="text-emerald-400 shrink-0" />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}