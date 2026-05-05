import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export interface QueueItem {
  id: string;
  name: string;
  email: string;
  service: string;
  status: 'waiting' | 'serving' | 'done';
  timestamp: number;
  preferredDate: string;   // "YYYY-MM-DD"
  preferredTime: string;   // "HH:MM"
}

interface QueueContextType {
  queue: QueueItem[];
  addToQueue: (item: Omit<QueueItem, 'id' | 'timestamp' | 'status'>) => string;
  updateQueueItem: (id: string, updates: Partial<QueueItem>) => void;
  removeFromQueue: (id: string) => void;
  completedToday: number;
  incrementCompleted: () => void;
  getNextQueueNumber: () => string;
  resetQueue: () => void;
  queueCounter: number;
  cleanupQueue: () => void;
  isSlotTaken: (date: string, time: string) => boolean;
  allAppointments: QueueItem[]; // full history including done
}

const QueueContext = createContext<QueueContextType | undefined>(undefined);

const STORAGE_KEY = 'brgy_queue';
const HISTORY_KEY = 'brgy_history';
const COUNTER_KEY = 'brgy_counter';
const COMPLETED_KEY = 'brgy_completed';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function QueueProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<QueueItem[]>(() =>
    loadFromStorage<QueueItem[]>(STORAGE_KEY, [])
  );
  // allAppointments = active queue + completed history
  const [history, setHistory] = useState<QueueItem[]>(() =>
    loadFromStorage<QueueItem[]>(HISTORY_KEY, [])
  );
  const [queueCounter, setQueueCounter] = useState<number>(() =>
    loadFromStorage<number>(COUNTER_KEY, 1)
  );
  const [completedToday, setCompletedToday] = useState<number>(() =>
    loadFromStorage<number>(COMPLETED_KEY, 0)
  );

  // Persist every change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
  }, [queue]);

  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem(COUNTER_KEY, JSON.stringify(queueCounter));
  }, [queueCounter]);

  useEffect(() => {
    localStorage.setItem(COMPLETED_KEY, JSON.stringify(completedToday));
  }, [completedToday]);

  const allAppointments: QueueItem[] = [
    ...queue,
    ...history.filter(h => !queue.some(q => q.id === h.id))
  ];

  const getNextQueueNumber = () =>
    `BRG-${String(queueCounter).padStart(4, '0')}`;

  const isSlotTaken = (date: string, time: string): boolean => {
    return queue.some(
      item =>
        item.preferredDate === date &&
        item.preferredTime === time &&
        item.status !== 'done'
    );
  };

  const addToQueue = (item: Omit<QueueItem, 'id' | 'timestamp' | 'status'>): string => {
    const id = `BRG-${String(queueCounter).padStart(4, '0')}`;
    const newItem: QueueItem = {
      ...item,
      id,
      status: 'waiting',
      timestamp: Date.now()
    };

    setQueueCounter(prev => prev + 1);

    setQueue(prev => {
      const serving = prev.filter(q => q.status === 'serving');
      const waiting = prev.filter(q => q.status === 'waiting');
      // Insert new item in date/time order (earliest preferred date = front)
      const updated = [...waiting, newItem].sort((a, b) => {
        const dtA = new Date(`${a.preferredDate}T${a.preferredTime || '00:00'}`).getTime();
        const dtB = new Date(`${b.preferredDate}T${b.preferredTime || '00:00'}`).getTime();
        return dtA - dtB;
      });
      return [...serving, ...updated];
    });

    // Also save to history immediately so it persists
    setHistory(prev => [...prev.filter(h => h.id !== id), newItem]);

    return id;
  };

  const updateQueueItem = (id: string, updates: Partial<QueueItem>) => {
    setQueue(prev =>
      prev.map(item => item.id === id ? { ...item, ...updates } : item)
    );
    // Sync history too
    setHistory(prev =>
      prev.map(item => item.id === id ? { ...item, ...updates } : item)
    );
  };

  const removeFromQueue = (id: string) => {
    // Move to history as 'done' before removing from active queue
    setQueue(prev => {
      const item = prev.find(q => q.id === id);
      if (item) {
        setHistory(h => [
          ...h.filter(x => x.id !== id),
          { ...item, status: 'done' }
        ]);
      }
      return prev.filter(q => q.id !== id);
    });
  };

  const incrementCompleted = () => setCompletedToday(prev => prev + 1);

  const resetQueue = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(HISTORY_KEY);
    localStorage.removeItem(COUNTER_KEY);
    localStorage.removeItem(COMPLETED_KEY);
    setQueue([]);
    setHistory([]);
    setQueueCounter(1);
    setCompletedToday(0);
  };

  const cleanupQueue = () => setQueue([]);

  return (
    <QueueContext.Provider value={{
      queue,
      addToQueue,
      updateQueueItem,
      removeFromQueue,
      completedToday,
      incrementCompleted,
      getNextQueueNumber,
      resetQueue,
      queueCounter,
      cleanupQueue,
      isSlotTaken,
      allAppointments,
    }}>
      {children}
    </QueueContext.Provider>
  );
}

export function useQueue() {
  const context = useContext(QueueContext);
  if (!context) throw new Error('useQueue must be used within a QueueProvider');
  return context;
}