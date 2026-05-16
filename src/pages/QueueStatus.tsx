import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Users, BellRing, Loader2 } from 'lucide-react';
import { useUser } from '../contexts/UserContext';
import { useQueue } from '../contexts/QueueContext';

export function QueueStatus() {
  const { user } = useUser();
  const { queue, resetQueue } = useQueue();
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const currentlyServing = useMemo(() => queue.find(item => item.status === 'serving'), [queue]);
  const waitingList = useMemo(() => queue.filter(item => item.status === 'waiting'), [queue]);
  const userPosition = useMemo(() => {
    const userIndex = waitingList.findIndex(item => item.email === user?.email);
    return userIndex !== -1 ? userIndex + 1 : null;
  }, [waitingList, user?.email]);

  const progressPercent = useMemo(() => {
    if (!userPosition || waitingList.length <= 1) return userPosition === 1 ? 100 : 0;
    return ((waitingList.length - userPosition) / (waitingList.length - 1)) * 100;
  }, [userPosition, waitingList.length]);

  const getOrdinalSuffix = (num: number): string => {
    const j = num % 10, k = num % 100;
    if (j === 1 && k !== 11) return num + 'st';
    if (j === 2 && k !== 12) return num + 'nd';
    if (j === 3 && k !== 13) return num + 'rd';
    return num + 'th';
  };

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const SkeletonLoader = () => (
    <div className="space-y-6 animate-pulse">
      <div className="neu-card p-10 h-64 rounded-3xl shimmer opacity-60" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="neu-card p-8 h-40 rounded-3xl shimmer opacity-40" />
        <div className="neu-card p-8 h-40 rounded-3xl shimmer opacity-40" />
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto pb-10">

      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Queue Status</h1>
          <p className="text-slate-400 font-medium">Real-time updates for barangay services.</p>
        </div>
        <div className="flex gap-2.5">
          <motion.button
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
            onClick={() => resetQueue()}
            className="px-4 py-2.5 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all"
            style={{
              background: 'rgba(239,68,68,0.07)',
              color: '#ef4444',
              border: '1px solid rgba(239,68,68,0.12)',
              boxShadow: '4px 4px 10px #c5ccd8, -4px -4px 10px #ffffff',
            }}
          >
            Reset
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
            onClick={handleRefresh}
            className="px-4 py-2.5 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all"
            style={{
              background: '#e8edf4',
              color: '#3b82f6',
              boxShadow: '5px 5px 10px #c5ccd8, -5px -5px 10px #ffffff',
            }}
          >
            {isRefreshing
              ? <Loader2 size={16} className="animate-spin" />
              : <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
            }
            <span className="hidden sm:inline">Refresh</span>
          </motion.button>
        </div>
      </div>

      {isLoading ? <SkeletonLoader /> : (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >

          {/* ── Main display ── */}
          <div
            className="relative overflow-hidden rounded-3xl p-10 text-center"
            style={{
              background: currentlyServing
                ? 'linear-gradient(135deg,#1e3a8a 0%,#1d4ed8 50%,#3b82f6 100%)'
                : '#e8edf4',
              boxShadow: currentlyServing
                ? '0 24px 48px -12px rgba(29,78,216,0.5)'
                : '10px 10px 24px #c5ccd8, -10px -10px 24px #ffffff',
            }}
          >
            {/* Decoration */}
            {currentlyServing && (
              <>
                <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full" style={{ background: 'rgba(255,255,255,0.04)' }} />
                <div className="absolute -bottom-16 -right-16 w-56 h-56 rounded-full" style={{ background: 'rgba(255,255,255,0.03)' }} />
                <div className="absolute top-0 left-0 right-0 h-1 rounded-t-3xl" style={{ background: 'rgba(255,255,255,0.2)' }} />
              </>
            )}

            <div className="relative z-10">
              <div
                className="inline-flex items-center justify-center p-4 rounded-2xl mb-6"
                style={currentlyServing
                  ? { background: 'rgba(255,255,255,0.15)' }
                  : { background: 'rgba(59,130,246,0.08)', boxShadow: 'inset 3px 3px 8px #c5ccd8, inset -3px -3px 8px #ffffff' }
                }
              >
                <BellRing
                  size={28}
                  className={currentlyServing ? 'animate-bounce' : ''}
                  style={{ color: currentlyServing ? '#ffffff' : '#3b82f6' }}
                />
              </div>

              <p
                className="text-sm font-bold uppercase tracking-widest mb-3"
                style={{ color: currentlyServing ? 'rgba(255,255,255,0.7)' : '#94a3b8' }}
              >
                {currentlyServing ? 'Now Serving' : 'No Active Queue'}
              </p>

              {currentlyServing ? (
                <>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentlyServing.id}
                      initial={{ scale: 0.85, opacity: 0, y: 8 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      exit={{ scale: 1.1, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                      className="queue-number font-black text-white leading-none mb-4"
                      style={{ fontSize: 'clamp(4rem,12vw,7rem)', letterSpacing: '-0.02em' }}
                    >
                      {currentlyServing.id}
                    </motion.div>
                  </AnimatePresence>
                  <p className="text-blue-100 font-medium">
                    Counter 1 · {currentlyServing.service}
                  </p>
                </>
              ) : (
                <div className="py-6">
                  <p className="text-lg font-semibold text-slate-500 mb-1">No one is being served</p>
                  <p className="text-sm text-slate-400 font-medium">Book an appointment to join the queue</p>
                </div>
              )}
            </div>
          </div>

          {/* ── Position cards ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* Your position */}
            <div className="neu-card p-7 flex flex-col justify-center relative overflow-hidden">
              <div
                className="absolute top-0 right-0 w-28 h-28 rounded-full"
                style={{ background: 'rgba(59,130,246,0.06)', transform: 'translate(30%,-30%)' }}
              />
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Your Position</p>
              <div
                className="font-black tracking-tight mb-4 queue-number"
                style={{ fontSize: '2.5rem', color: userPosition ? '#1e293b' : '#cbd5e1' }}
              >
                {userPosition ? getOrdinalSuffix(userPosition) : '—'}
              </div>
              <div
                className="flex items-center gap-2.5 text-xs font-semibold px-3.5 py-2.5 rounded-xl w-fit"
                style={{ background: 'rgba(59,130,246,0.08)', color: '#2563eb' }}
              >
                <Users size={14} />
                {userPosition
                  ? `Est. wait: ${userPosition * 5}–${userPosition * 5 + 10} mins`
                  : 'Book an appointment to join'
                }
              </div>
            </div>

            {/* Progress */}
            {userPosition ? (
              <div className="neu-card p-7 flex flex-col justify-center">
                <div className="flex justify-between items-center mb-5">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Queue Progress</p>
                  <span className="font-black text-xl text-slate-800 queue-number">{getOrdinalSuffix(userPosition)}</span>
                </div>

                {/* Progress bar */}
                <div
                  className="relative h-3 rounded-full mb-4 overflow-hidden"
                  style={{ boxShadow: 'inset 3px 3px 7px #c5ccd8, inset -3px -3px 7px #ffffff' }}
                >
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 1.2, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute top-0 left-0 h-full rounded-full"
                    style={{ background: 'linear-gradient(90deg,#60a5fa,#1d4ed8)' }}
                  />
                </div>

                <div className="flex justify-between text-xs font-bold text-slate-300">
                  <span>Next up</span>
                  <span>End of queue</span>
                </div>
              </div>
            ) : (
              <div
                className="rounded-3xl p-7 flex flex-col items-center justify-center text-center"
                style={{ boxShadow: 'inset 5px 5px 12px #c5ccd8, inset -5px -5px 12px #ffffff' }}
              >
                <p className="text-sm font-semibold text-slate-400 mb-1">Not in queue</p>
                <p className="text-xs text-slate-300 font-medium">Your progress will appear here once you join.</p>
              </div>
            )}
          </div>

          {/* ── Up next list ── */}
          <div className="neu-card p-7">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-slate-800">Up Next</h3>
              <span
                className="text-xs font-bold px-3 py-1 rounded-full"
                style={{ background: 'rgba(59,130,246,0.08)', color: '#2563eb' }}
              >
                {waitingList.length} waiting
              </span>
            </div>

            <div className="space-y-2.5">
              {waitingList.slice(0, 5).map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.06 }}
                  className="flex items-center justify-between p-4 rounded-2xl"
                  style={{
                    background: '#e8edf4',
                    boxShadow: '4px 4px 10px #c5ccd8, -4px -4px 10px #ffffff',
                    ...(item.email === user?.email ? { border: '1.5px solid rgba(59,130,246,0.3)' } : {}),
                  }}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black queue-number"
                      style={{
                        background: index === 0 ? 'linear-gradient(135deg,#3b82f6,#1d4ed8)' : 'rgba(148,163,184,0.15)',
                        color: index === 0 ? '#fff' : '#94a3b8',
                      }}
                    >
                      {index + 1}
                    </div>
                    <span className="font-bold text-slate-700 text-sm queue-number">{item.id}</span>
                    {item.email === user?.email && (
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                        style={{ background: 'rgba(59,130,246,0.1)', color: '#2563eb' }}
                      >
                        You
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-300 font-semibold">Waiting</span>
                </motion.div>
              ))}

              {waitingList.length === 0 && (
                <div
                  className="text-center py-10 rounded-2xl"
                  style={{ boxShadow: 'inset 4px 4px 10px #c5ccd8, inset -4px -4px 10px #ffffff' }}
                >
                  <p className="text-sm font-semibold text-slate-400 mb-1">No one in queue</p>
                  <p className="text-xs text-slate-300 font-medium">Book an appointment to join the queue</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}