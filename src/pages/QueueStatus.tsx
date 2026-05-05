import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Users, BellRing } from 'lucide-react';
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

  // Progress toward front: 0% = just joined, 100% = next to be served
  const progressPercent = useMemo(() => {
    if (!userPosition || waitingList.length <= 1) return userPosition === 1 ? 100 : 0;
    return ((waitingList.length - userPosition) / (waitingList.length - 1)) * 100;
  }, [userPosition, waitingList.length]);
  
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

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1000);
  };
  const SkeletonLoader = () =>
  <div className="space-y-8 animate-pulse">
      <div className="neu-card p-10 h-64 flex flex-col items-center justify-center">
        <div className="h-6 w-32 bg-slate-300/50 rounded-full mb-6"></div>
        <div className="h-20 w-64 bg-slate-300/50 rounded-2xl"></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="neu-card p-8 h-40"></div>
        <div className="neu-card p-8 h-40"></div>
      </div>
    </div>;

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Queue Status</h1>
          <p className="text-slate-500">
            Real-time updates for barangay services.
          </p>
        </div>
        <div className="flex gap-2">
          <motion.button
            whileHover={{
              scale: 1.05
            }}
            whileTap={{
              scale: 0.95
            }}
            onClick={() => resetQueue()}
            className="neu-button p-3 rounded-xl text-red-600 flex items-center gap-2">
            Reset
          </motion.button>
          <motion.button
            whileHover={{
              scale: 1.05
            }}
            whileTap={{
              scale: 0.95
            }}
            onClick={handleRefresh}
            className="neu-button p-3 rounded-xl text-blue-600 flex items-center gap-2">

            <RefreshCw size={20} className={isRefreshing ? 'animate-spin' : ''} />
            <span className="hidden sm:inline font-medium">Refresh</span>
          </motion.button>
        </div>
      </div>

      {isLoading ?
      <SkeletonLoader /> :

      <motion.div
        initial={{
          opacity: 0,
          y: 20
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        className="space-y-8">
        
          {/* Main Display */}
          <div className="neu-card p-10 text-center relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-2 bg-gradient-primary"></div>
            <div className="absolute -left-20 -top-20 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl"></div>
            <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl"></div>

            <div className="relative z-10">
              <div className="inline-flex items-center justify-center p-4 rounded-full bg-blue-50 text-blue-600 mb-6 shadow-inner">
                <BellRing size={32} className="animate-bounce" />
              </div>
              <h2 className="text-xl font-semibold text-slate-500 uppercase tracking-widest mb-2">
                {currentlyServing ? 'Now Serving' : 'No Active Queue'}
              </h2>
              {currentlyServing ? (
                <>
                  <motion.div
                    key={currentlyServing.id}
                    initial={{
                      scale: 0.9,
                      opacity: 0
                    }}
                    animate={{
                      scale: 1,
                      opacity: 1
                    }}
                    className="text-6xl md:text-8xl font-black text-gradient tracking-tighter mb-4">
                    {currentlyServing.id}
                  </motion.div>
                  <p className="text-lg text-slate-600 font-medium">
                    Counter 1 • {currentlyServing.service}
                  </p>
                </>
              ) : (
                <div className="text-center py-8">
                  <p className="text-lg text-slate-500 font-medium mb-4">No one is being served</p>
                  <p className="text-sm text-slate-400">Book an appointment to join the queue</p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* User's Number */}
            <div className="neu-card p-8 flex flex-col justify-center">
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">
                {userPosition ? 'Your Position' : 'Your Number'}
              </p>
              <div className="text-4xl font-bold text-slate-800 mb-4">
                {userPosition ? getOrdinalSuffix(userPosition) : 'No Queue Number'}
              </div>
              <div className="flex items-center gap-3 text-sm font-medium text-slate-600 bg-slate-100/50 p-3 rounded-xl w-fit">
                <Users size={18} className="text-blue-500" />
                <span>
                  {userPosition ? `Estimated wait: ${userPosition * 5}-${userPosition * 5 + 10} mins` : 'Book an appointment to get a number'}
                </span>
              </div>
            </div>

            {/* Progress */}
            {userPosition && (
              <div className="neu-card p-8 flex flex-col justify-center">
                <div className="flex justify-between items-end mb-4">
                  <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
                    Position
                  </p>
                  <p className="text-2xl font-bold text-blue-600">{getOrdinalSuffix(userPosition)} in line</p>
                </div>

                <div className="relative h-4 bg-[#eef2f6] rounded-full neu-pressed overflow-hidden mb-4">
                  <motion.div
                    initial={{
                      width: 0
                    }}
                    animate={{
                      width: `${progressPercent}%`
                    }}
                    transition={{
                      duration: 1,
                      delay: 0.5
                    }}
                    className="absolute top-0 left-0 h-full bg-gradient-primary rounded-full" />
                </div>

                <div className="flex justify-between text-xs font-medium text-slate-400">
                  <span>Next up</span>
                  <span>End of queue</span>
                </div>
              </div>
            )}
          </div>

          {/* Upcoming Queue */}
          <div className="neu-card p-8">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Up Next</h3>
            <div className="space-y-3">
              {waitingList.slice(0, 3).map((item, index) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 rounded-2xl neu-flat">
                  <div className="flex items-center gap-4">
                    <span className="text-slate-400 font-bold w-6">
                      {index + 1}.
                    </span>
                    <span className="font-semibold text-slate-700">{item.id}</span>
                  </div>
                  <span className="text-sm text-slate-500">Waiting...</span>
                </div>
              ))}
              {waitingList.length === 0 && (
                <div className="text-center py-8 text-slate-400">
                  <p>No one in queue</p>
                  <p className="text-sm">Book an appointment to join the queue</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      }
    </div>
  );
}