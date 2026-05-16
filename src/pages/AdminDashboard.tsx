import { useMemo, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle, Check, MoreVertical,
  Inbox, PartyPopper, Activity, Play,
  Bell, History, Trash2, Camera, X, ChevronDown, ChevronUp,
  TrendingUp, Users2, Zap,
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

  const historyList = useMemo(() =>
    allAppointments
      .filter(a => a.status === 'done')
      .sort((a, b) => b.timestamp - a.timestamp),
    [allAppointments]
  );

  const nextWaiting = useMemo(() =>
    queue.filter(q => q.status === 'waiting')[0] || null,
    [queue]
  );

  const handleServeNow = (id: string) => {
    if (currentlyServing) { incrementCompleted(); removeFromQueue(currentlyServing.id); }
    updateQueueItem(id, { status: 'serving' });
    setNotifiedId(null);
  };

  const handleMarkDone = (id: string) => {
    incrementCompleted();
    removeFromQueue(id);
    setNotifiedId(null);
  };

  const handleCallNext = () => {
    if (currentlyServing) { incrementCompleted(); removeFromQueue(currentlyServing.id); }
    setTimeout(() => {
      const next = queue.find(q => q.status === 'waiting' && q.id !== currentlyServing?.id);
      if (next) updateQueueItem(next.id, { status: 'serving' });
    }, 50);
    setNotifiedId(null);
  };

  const handleNotify = (id: string) => {
    setNotifiedId(id);
    setTimeout(() => setNotifiedId(prev => prev === id ? null : prev), 4000);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    const reader = new FileReader();
    reader.onload = ev => {
      if (ev.target?.result && user) setAvatar(user.email, ev.target.result as string);
    };
    reader.readAsDataURL(file);
  };

  const getInitials = (name: string) =>
    name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  const statCards = [
    {
      label: 'Total Today',
      value: stats.total,
      icon: TrendingUp,
      color: '#3b82f6',
      bg: 'rgba(59,130,246,0.1)',
      desc: 'appointments',
    },
    {
      label: 'In Queue',
      value: stats.waiting,
      icon: Users2,
      color: '#f59e0b',
      bg: 'rgba(245,158,11,0.1)',
      desc: 'waiting & serving',
    },
    {
      label: 'Completed',
      value: stats.completed,
      icon: CheckCircle,
      color: '#10b981',
      bg: 'rgba(16,185,129,0.1)',
      desc: 'served today',
    },
  ];

  return (
    <div className="space-y-8 pb-10">

      {/* ── Notify Toast ── */}
      <AnimatePresence>
        {notifiedId && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 text-white px-6 py-4 rounded-2xl max-w-sm w-full"
            style={{
              background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)',
              boxShadow: '0 20px 44px rgba(29,78,216,0.5)',
            }}
          >
            <Bell size={20} className="animate-bounce shrink-0" />
            <div className="flex-1">
              <p className="font-bold text-sm">Notification Sent!</p>
              <p className="text-blue-100 text-xs mt-0.5 font-medium">Please prepare — you're next to be served.</p>
            </div>
            <button onClick={() => setNotifiedId(null)} className="text-white/60 hover:text-white transition-colors">
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <div
              className="w-14 h-14 rounded-2xl overflow-hidden flex items-center justify-center font-black text-lg"
              style={{
                background: currentAvatar ? 'transparent' : 'linear-gradient(135deg,#3b82f6,#1d4ed8)',
                color: 'white',
                boxShadow: '6px 6px 14px #c5ccd8, -6px -6px 14px #ffffff',
              }}
            >
              {currentAvatar
                ? <img src={currentAvatar} alt="avatar" className="w-full h-full object-cover" />
                : getInitials(user?.name || 'A')
              }
            </div>
            <div className="absolute inset-0 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: 'rgba(0,0,0,0.4)' }}>
              <Camera size={16} className="text-white" />
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Admin Dashboard</h1>
              <span
                className="text-xs font-bold px-2.5 py-1 rounded-full"
                style={{ background: 'rgba(16,185,129,0.1)', color: '#059669', border: '1px solid rgba(16,185,129,0.2)' }}
              >
                LIVE
              </span>
            </div>
            <p className="text-slate-400 font-medium">Manage barangay service queues and appointments.</p>
          </div>
        </div>

        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => resetQueue()}
            className="px-4 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all"
            style={{
              background: 'rgba(239,68,68,0.07)',
              color: '#ef4444',
              border: '1px solid rgba(239,68,68,0.15)',
              boxShadow: '4px 4px 10px #c5ccd8, -4px -4px 10px #ffffff',
            }}
          >
            <Trash2 size={16} />
            Reset Queue
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleCallNext}
            disabled={activeQueue.length === 0}
            className="px-5 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 text-white transition-all disabled:opacity-40"
            style={{
              background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)',
              boxShadow: '0 8px 20px rgba(29,78,216,0.35)',
            }}
          >
            <Zap size={16} />
            Call Next
          </motion.button>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {statCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="neu-card p-6 relative overflow-hidden"
          >
            <div
              className="absolute top-0 right-0 w-24 h-24 rounded-full"
              style={{ background: card.bg, transform: 'translate(30%,-30%)' }}
            />
            <div className="relative z-10">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{ background: card.bg }}
              >
                <card.icon size={18} style={{ color: card.color }} />
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{card.label}</p>
              <p className="text-4xl font-black text-slate-800 tracking-tight queue-number">{card.value}</p>
              <p className="text-xs text-slate-400 font-medium mt-1">{card.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── Active Queue ── */}
      <div className="neu-card overflow-hidden">
        <div className="p-6 pb-0 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(59,130,246,0.1)' }}
            >
              <Activity size={18} style={{ color: '#3b82f6' }} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Active Queue</h2>
              <p className="text-xs text-slate-400 font-medium">{activeQueue.length} in queue</p>
            </div>
          </div>
          {currentlyServing && (
            <div
              className="flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full"
              style={{ background: 'rgba(59,130,246,0.1)', color: '#2563eb' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              Serving {currentlyServing.id}
            </div>
          )}
        </div>

        <div className="p-6 space-y-3">
          <AnimatePresence>
            {activeQueue.length > 0 ? activeQueue.map((item, idx) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20, scale: 0.95 }}
                transition={{ delay: idx * 0.04, layout: { duration: 0.3 } }}
                className="rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300"
                style={item.status === 'serving'
                  ? {
                    background: 'rgba(59,130,246,0.06)',
                    border: '1.5px solid rgba(59,130,246,0.2)',
                    boxShadow: '0 0 0 4px rgba(59,130,246,0.05)',
                  }
                  : {
                    background: '#e8edf4',
                    boxShadow: '5px 5px 12px #c5ccd8, -5px -5px 12px #ffffff',
                  }
                }
              >
                <div className="flex items-center gap-4">
                  {/* Avatar circle */}
                  <div className="relative shrink-0">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm"
                      style={
                        item.status === 'serving'
                          ? { background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', color: '#fff', boxShadow: '0 6px 16px rgba(29,78,216,0.4)' }
                          : { background: 'rgba(245,158,11,0.15)', color: '#d97706', boxShadow: 'inset 2px 2px 5px rgba(197,204,216,0.5)' }
                      }
                    >
                      {getInitials(item.name)}
                    </div>
                    {item.status === 'serving' && (
                      <span
                        className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white"
                        style={{ background: '#10b981' }}
                      />
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap mb-0.5">
                      <span className="font-bold text-slate-800 queue-number">{item.id}</span>
                      <span
                        className="text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider"
                        style={
                          item.status === 'waiting'
                            ? { background: 'rgba(245,158,11,0.1)', color: '#d97706', border: '1px solid rgba(245,158,11,0.2)' }
                            : { background: 'rgba(59,130,246,0.1)', color: '#2563eb', border: '1px solid rgba(59,130,246,0.2)' }
                        }
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-700">{item.name}</p>
                    <p className="text-xs text-slate-400 font-medium">{item.service}</p>
                    {item.preferredDate && (
                      <p className="text-xs text-slate-300 mt-1">
                        📅 {new Date(`${item.preferredDate}T${item.preferredTime || '00:00'}`).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 shrink-0">
                  {item.status === 'waiting' && nextWaiting?.id === item.id && (
                    <motion.button
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={() => handleNotify(item.id)}
                      className="px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-1.5 transition-all"
                      style={notifiedId === item.id
                        ? { background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', color: '#fff', boxShadow: '0 4px 12px rgba(29,78,216,0.4)' }
                        : { background: 'rgba(59,130,246,0.08)', color: '#2563eb', boxShadow: '3px 3px 8px #c5ccd8, -3px -3px 8px #ffffff' }
                      }
                    >
                      <Bell size={15} />
                      Notify
                    </motion.button>
                  )}

                  {item.status === 'waiting' && (
                    <motion.button
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={() => handleServeNow(item.id)}
                      className="px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-1.5 text-white transition-all"
                      style={{ background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', boxShadow: '0 6px 16px rgba(29,78,216,0.35)' }}
                    >
                      <Play size={15} />
                      Serve
                    </motion.button>
                  )}

                  {item.status === 'serving' && (
                    <motion.button
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={() => handleMarkDone(item.id)}
                      className="px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-1.5 text-white transition-all"
                      style={{ background: 'linear-gradient(135deg,#34d399,#059669)', boxShadow: '0 6px 16px rgba(5,150,105,0.35)' }}
                    >
                      <Check size={15} />
                      Done
                    </motion.button>
                  )}

                  <motion.button
                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    className="p-2.5 rounded-xl text-slate-300 hover:text-slate-500 transition-colors"
                    style={{ boxShadow: '3px 3px 8px #c5ccd8, -3px -3px 8px #ffffff', background: '#e8edf4' }}
                  >
                    <MoreVertical size={18} />
                  </motion.button>
                </div>
              </motion.div>
            )) : (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl p-14 flex flex-col items-center justify-center text-center"
                style={{ boxShadow: 'inset 5px 5px 12px #c5ccd8, inset -5px -5px 12px #ffffff' }}
              >
                {stats.total === 0 ? (
                  <>
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                      style={{ background: 'rgba(148,163,184,0.15)', boxShadow: 'inset 3px 3px 8px #c5ccd8, inset -3px -3px 8px #ffffff' }}
                    >
                      <Inbox size={28} className="text-slate-300" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-600 mb-1">No active queue</h3>
                    <p className="text-sm text-slate-400 font-medium">No residents are currently waiting in line.</p>
                  </>
                ) : (
                  <>
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                      style={{ background: 'rgba(16,185,129,0.1)' }}
                    >
                      <PartyPopper size={28} style={{ color: '#10b981' }} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-700 mb-1">All done for today!</h3>
                    <p className="text-sm text-slate-400 font-medium">All {stats.total} appointments have been handled.</p>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── History ── */}
      <div className="neu-card overflow-hidden">
        <button
          onClick={() => setShowHistory(h => !h)}
          className="w-full flex items-center justify-between p-6 transition-colors hover:bg-white/20"
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(139,92,246,0.1)' }}
            >
              <History size={18} style={{ color: '#8b5cf6' }} />
            </div>
            <div className="text-left">
              <h2 className="text-base font-bold text-slate-800">Transaction History</h2>
              <p className="text-xs text-slate-400 font-medium">{historyList.length} completed transaction{historyList.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {historyList.length > 0 && showHistory && (
              <motion.button
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={e => { e.stopPropagation(); resetQueue(); }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all"
                style={{ background: 'rgba(239,68,68,0.07)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.12)' }}
              >
                <Trash2 size={13} />
                Clear
              </motion.button>
            )}
            <div className="text-slate-400">
              {showHistory ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </div>
          </div>
        </button>

        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="px-6 pb-6 space-y-2.5 border-t pt-4" style={{ borderColor: 'rgba(197,204,216,0.4)' }}>
                {historyList.length === 0 ? (
                  <div className="text-center py-10">
                    <History size={32} className="mx-auto mb-3 text-slate-200" />
                    <p className="text-sm font-medium text-slate-400">No completed transactions yet</p>
                  </div>
                ) : historyList.map((item, i) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.035 }}
                    className="p-4 rounded-2xl flex items-center justify-between gap-4"
                    style={{ background: '#e8edf4', boxShadow: '4px 4px 10px #c5ccd8, -4px -4px 10px #ffffff' }}
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs queue-number"
                        style={{ background: 'rgba(16,185,129,0.12)', color: '#059669' }}
                      >
                        {getInitials(item.name)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-bold text-slate-700 text-sm queue-number">{item.id}</span>
                          <span
                            className="text-[10px] px-2 py-0.5 rounded-full font-bold"
                            style={{ background: 'rgba(16,185,129,0.1)', color: '#059669' }}
                          >
                            Done
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium">{item.name} · {item.service}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {new Date(item.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <CheckCircle size={18} style={{ color: '#10b981' }} className="shrink-0" />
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