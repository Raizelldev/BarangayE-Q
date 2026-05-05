import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, CheckCircle2, ArrowLeft, Loader2, AlertTriangle,
  ChevronLeft, ChevronRight, Clock, Calendar, ChevronDown
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';
import { useQueue } from '../contexts/QueueContext';


const SERVICES = [
  'Barangay Clearance',
  'Certificate of Residency',
  'Certificate of Indigency',
  'Business Permit Clearance',
];

const SERVICE_ICONS: Record<string, string> = {
  'Barangay Clearance': '📋',
  'Certificate of Residency': '🏠',
  'Certificate of Indigency': '📄',
  'Business Permit Clearance': '🏢',
};

function ServiceDropdown({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`w-full p-4 bg-[#eef2f6] rounded-2xl neu-pressed focus:outline-none focus:ring-2 focus:ring-blue-400/50 text-left flex items-center justify-between transition-all ${open ? 'ring-2 ring-blue-400/50' : ''}`}>
        <span className={value ? 'text-slate-700 font-semibold' : 'text-slate-400'}>
          {value ? <>{SERVICE_ICONS[value]} {value}</> : 'Choose a service...'}
        </span>
        <ChevronDown size={18} className={`text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full mt-2 w-full z-50 neu-card p-2 rounded-2xl overflow-hidden">
            {SERVICES.map(s => (
              <motion.button
                key={s}
                type="button"
                whileHover={{ x: 4 }}
                onClick={() => { onChange(s); setOpen(false); }}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150 flex items-center gap-3
                  ${value === s
                    ? 'bg-gradient-primary text-white shadow-md'
                    : 'text-slate-600 hover:bg-blue-50 hover:text-blue-600'}`}>
                <span className="text-lg">{SERVICE_ICONS[s]}</span>
                {s}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Custom Calendar ───────────────────────────────────────────────────────────
function CustomCalendar({
  value, onChange, minDate, takenSlots, selectedTime
}: {
  value: string;
  onChange: (date: string) => void;
  minDate: string;
  takenSlots: { date: string; time: string }[];
  selectedTime: string;
}) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const monthNames = ['January','February','March','April','May','June',
    'July','August','September','October','November','December'];

  const toStr = (y: number, m: number, d: number) =>
    `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  const isDisabled = (d: number) => toStr(viewYear, viewMonth, d) < minDate;
  const isSelected = (d: number) => toStr(viewYear, viewMonth, d) === value;
  const isToday = (d: number) => toStr(viewYear, viewMonth, d) === minDate;
  const isFullyBooked = (d: number) => {
    if (!selectedTime) return false;
    const dateStr = toStr(viewYear, viewMonth, d);
    return takenSlots.some(s => s.date === dateStr && s.time === selectedTime);
  };

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="w-full select-none">
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-4">
        <motion.button type="button" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
          onClick={prevMonth}
          className="w-9 h-9 rounded-xl neu-button flex items-center justify-center text-slate-500 hover:text-blue-600">
          <ChevronLeft size={18} />
        </motion.button>
        <span className="font-bold text-slate-700 text-base">
          {monthNames[viewMonth]} {viewYear}
        </span>
        <motion.button type="button" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
          onClick={nextMonth}
          className="w-9 h-9 rounded-xl neu-button flex items-center justify-center text-slate-500 hover:text-blue-600">
          <ChevronRight size={18} />
        </motion.button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 mb-2">
        {weekDays.map(d => (
          <div key={d} className="text-center text-xs font-bold text-slate-400 py-1">{d}</div>
        ))}
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (!d) return <div key={`empty-${i}`} />;
          const disabled = isDisabled(d);
          const selected = isSelected(d);
          const todayCell = isToday(d);
          const booked = isFullyBooked(d);

          return (
            <motion.button
              key={d}
              type="button"
              whileHover={!disabled && !booked ? { scale: 1.15 } : {}}
              whileTap={!disabled && !booked ? { scale: 0.9 } : {}}
              onClick={() => !disabled && !booked && onChange(toStr(viewYear, viewMonth, d))}
              className={`
                relative h-9 w-full rounded-xl text-sm font-semibold transition-all duration-200
                ${selected
                  ? 'bg-gradient-primary text-white shadow-[0_4px_12px_rgba(30,64,175,0.4)]'
                  : booked
                    ? 'bg-red-50 text-red-300 cursor-not-allowed line-through'
                    : disabled
                      ? 'text-slate-300 cursor-not-allowed'
                      : todayCell
                        ? 'text-blue-600 neu-pressed font-black'
                        : 'text-slate-600 hover:bg-blue-50 hover:text-blue-600 neu-button'
                }
              `}>
              {d}
              {todayCell && !selected && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-blue-500 rounded-full" />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 pt-3 border-t border-slate-100">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-gradient-primary" />
          <span className="text-xs text-slate-400">Selected</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-blue-500" />
          <span className="text-xs text-slate-400">Today</span>
        </div>
        {selectedTime && (
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-200" />
            <span className="text-xs text-slate-400">Slot taken</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Custom Time Picker ────────────────────────────────────────────────────────
const TIME_SLOTS = [
  '08:00','08:30','09:00','09:30','10:00','10:30',
  '11:00','11:30','13:00','13:30','14:00','14:30',
  '15:00','15:30','16:00','16:30','17:00'
];

function formatTime(t: string) {
  const [h, m] = t.split(':').map(Number);
  const ampm = h < 12 ? 'AM' : 'PM';
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, '0')} ${ampm}`;
}

function CustomTimePicker({
  value, onChange, takenSlots, selectedDate
}: {
  value: string;
  onChange: (time: string) => void;
  takenSlots: { date: string; time: string }[];
  selectedDate: string;
}) {
  const isTaken = (t: string) =>
    selectedDate
      ? takenSlots.some(s => s.date === selectedDate && s.time === t)
      : false;

  return (
    <div className="grid grid-cols-3 gap-2">
      {TIME_SLOTS.map(slot => {
        const taken = isTaken(slot);
        const selected = value === slot;
        return (
          <motion.button
            key={slot}
            type="button"
            whileHover={!taken ? { scale: 1.05 } : {}}
            whileTap={!taken ? { scale: 0.95 } : {}}
            onClick={() => !taken && onChange(slot)}
            className={`
              py-2.5 px-2 rounded-xl text-sm font-semibold transition-all duration-200
              ${selected
                ? 'bg-gradient-primary text-white shadow-[0_4px_12px_rgba(30,64,175,0.35)]'
                : taken
                  ? 'bg-red-50 text-red-300 cursor-not-allowed line-through text-xs'
                  : 'neu-button text-slate-600 hover:text-blue-600 hover:bg-blue-50'
              }
            `}>
            {formatTime(slot)}
          </motion.button>
        );
      })}
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export function BookAppointment() {
  const navigate = useNavigate();
  const { user } = useUser();
  const { addToQueue, isSlotTaken, queue } = useQueue();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [queueNumber, setQueueNumber] = useState('');
  const [slotError, setSlotError] = useState('');
  const [formData, setFormData] = useState({ service: '', date: '', time: '', notes: '' });

  const today = new Date().toISOString().split('T')[0];

  // Build taken slots list from queue
  const takenSlots = queue
    .filter(q => q.status !== 'done' && q.preferredDate && q.preferredTime)
    .map(q => ({ date: q.preferredDate, time: q.preferredTime }));

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (field === 'date' || field === 'time') setSlotError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !formData.service || !formData.date || !formData.time) return;
    if (isSlotTaken(formData.date, formData.time)) {
      setSlotError(`This slot (${formData.date} at ${formatTime(formData.time)}) is already booked. Please choose another.`);
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      const id = addToQueue({
        name: user.name, email: user.email, service: formData.service,
        preferredDate: formData.date, preferredTime: formData.time,
      });
      setQueueNumber(id);
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 1500);
  };

  const selectedDateLabel = formData.date
    ? new Date(formData.date + 'T00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
    : null;

  return (
    <div className="max-w-3xl mx-auto pb-10">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex items-center gap-4">
        <button onClick={() => navigate('/dashboard')} className="neu-button p-3 rounded-xl text-slate-600 hover:text-blue-600">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Book Appointment</h1>
          <p className="text-slate-500">Schedule your visit to the barangay hall.</p>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {!isSuccess ? (
          <motion.div key="form" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="neu-card p-8">
            <form onSubmit={handleSubmit} className="space-y-8">

              {/* Service */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-700 ml-1 flex items-center gap-2">
                  <FileText size={18} className="text-blue-500" /> Select Service
                </label>
                <ServiceDropdown
                  value={formData.service}
                  onChange={v => handleInputChange('service', v)}
                />
              </div>

              {/* Calendar + Time side by side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Calendar */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-slate-700 ml-1 flex items-center gap-2">
                    <Calendar size={18} className="text-blue-500" />
                    Preferred Date <span className="text-red-400">*</span>
                  </label>
                  <div className="bg-[#eef2f6] rounded-2xl neu-pressed p-4">
                    <CustomCalendar
                      value={formData.date}
                      onChange={v => handleInputChange('date', v)}
                      minDate={today}
                      takenSlots={takenSlots}
                      selectedTime={formData.time}
                    />
                  </div>
                  {selectedDateLabel && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="text-xs text-blue-600 font-semibold ml-1">
                      📅 {selectedDateLabel}
                    </motion.p>
                  )}
                </div>

                {/* Time */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-slate-700 ml-1 flex items-center gap-2">
                    <Clock size={18} className="text-blue-500" />
                    Preferred Time <span className="text-red-400">*</span>
                  </label>
                  <div className="bg-[#eef2f6] rounded-2xl neu-pressed p-4">
                    <p className="text-xs text-slate-400 font-medium mb-3 uppercase tracking-wider">
                      Office Hours · 8AM – 5PM
                    </p>
                    <CustomTimePicker
                      value={formData.time}
                      onChange={v => handleInputChange('time', v)}
                      takenSlots={takenSlots}
                      selectedDate={formData.date}
                    />
                    {formData.time && (
                      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="text-xs text-blue-600 font-semibold mt-3">
                        ⏰ {formatTime(formData.time)} selected
                      </motion.p>
                    )}
                  </div>
                </div>
              </div>

              {/* Slot error */}
              <AnimatePresence>
                {slotError && (
                  <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                    className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-600 p-4 rounded-2xl text-sm font-medium">
                    <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                    {slotError}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Notes */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-700 ml-1 flex items-center gap-2">
                  <FileText size={18} className="text-blue-500" /> Additional Notes (Optional)
                </label>
                <textarea rows={3} value={formData.notes}
                  onChange={e => handleInputChange('notes', e.target.value)}
                  className="w-full p-4 bg-[#eef2f6] border-none rounded-2xl neu-pressed focus:outline-none focus:ring-2 focus:ring-blue-400/50 text-slate-700 resize-none"
                  placeholder="Any special requirements or information we should know..." />
              </div>

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                disabled={isSubmitting || !formData.date || !formData.time || !formData.service}
                type="submit"
                className="w-full py-4 bg-gradient-primary text-white rounded-2xl font-bold text-lg shadow-[0_10px_20px_rgba(30,64,175,0.3)] hover:shadow-[0_15px_25px_rgba(30,64,175,0.4)] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed">
                {isSubmitting ? <><Loader2 className="animate-spin" size={24} />Processing...</> : 'Confirm Appointment'}
              </motion.button>
            </form>
          </motion.div>
        ) : (
          <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="neu-card p-10 text-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.5, delay: 0.2 }}
              className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <CheckCircle2 size={48} className="text-green-500" />
            </motion.div>
            <h2 className="text-3xl font-bold text-slate-800 mb-2">Booking Confirmed!</h2>
            <p className="text-slate-500 mb-8">Your appointment has been successfully scheduled.</p>
            <div className="neu-pressed p-8 rounded-3xl max-w-sm mx-auto mb-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-primary" />
              <p className="text-sm text-slate-500 font-medium mb-2 uppercase tracking-wider">Your Queue Number</p>
              <p className="text-4xl font-black text-gradient tracking-tight">{queueNumber}</p>
              <p className="text-sm text-slate-400 mt-3">
                {new Date(`${formData.date}T${formData.time}`).toLocaleString('en-US', {
                  weekday: 'long', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                })}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/queue')}
                className="px-8 py-3 bg-gradient-primary text-white rounded-xl font-semibold shadow-lg">
                View Queue Status
              </motion.button>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/dashboard')}
                className="px-8 py-3 neu-button text-slate-700 rounded-xl font-semibold">
                Back to Dashboard
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}