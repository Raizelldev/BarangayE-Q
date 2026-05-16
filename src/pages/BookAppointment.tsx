import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, CheckCircle2, ArrowLeft, Loader2, AlertTriangle,
  ChevronLeft, ChevronRight, Clock, Calendar, ChevronDown, Sparkles,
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

const SERVICE_COLORS: Record<string, string> = {
  'Barangay Clearance': '#3b82f6',
  'Certificate of Residency': '#10b981',
  'Certificate of Indigency': '#8b5cf6',
  'Business Permit Clearance': '#f59e0b',
};

function ServiceDropdown({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full p-4 rounded-2xl text-left flex items-center justify-between transition-all"
        style={{
          background: '#e8edf4',
          boxShadow: open
            ? 'inset 4px 4px 10px #c5ccd8, inset -4px -4px 10px #ffffff, 0 0 0 3px rgba(59,130,246,0.2)'
            : 'inset 4px 4px 10px #c5ccd8, inset -4px -4px 10px #ffffff',
        }}
      >
        <span className={`font-semibold text-sm ${value ? 'text-slate-700' : 'text-slate-300'}`}>
          {value ? <>{SERVICE_ICONS[value]} {value}</> : 'Choose a service...'}
        </span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={16} className="text-slate-400" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute top-full mt-2 w-full z-50 p-2 rounded-2xl"
            style={{ background: '#e8edf4', boxShadow: '10px 10px 24px #c5ccd8, -10px -10px 24px #ffffff' }}
          >
            {SERVICES.map(s => (
              <motion.button
                key={s}
                type="button"
                whileHover={{ x: 4 }}
                onClick={() => { onChange(s); setOpen(false); }}
                className="w-full text-left px-4 py-3.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-3"
                style={value === s
                  ? { background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', color: '#ffffff', boxShadow: '0 4px 12px rgba(29,78,216,0.3)' }
                  : { color: '#475569' }
                }
              >
                <span className="text-base">{SERVICE_ICONS[s]}</span>
                {s}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CustomCalendar({
  value, onChange, minDate, takenSlots, selectedTime
}: {
  value: string; onChange: (date: string) => void;
  minDate: string; takenSlots: { date: string; time: string }[]; selectedTime: string;
}) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const toStr = (y: number, m: number, d: number) =>
    `${y}-${String(m + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;

  const isDisabled = (d: number) => toStr(viewYear, viewMonth, d) < minDate;
  const isSelected = (d: number) => toStr(viewYear, viewMonth, d) === value;
  const isToday = (d: number) => toStr(viewYear, viewMonth, d) === minDate;
  const isFullyBooked = (d: number) => {
    if (!selectedTime) return false;
    return takenSlots.some(s => s.date === toStr(viewYear, viewMonth, d) && s.time === selectedTime);
  };

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="w-full select-none">
      <div className="flex items-center justify-between mb-5">
        <motion.button type="button" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
          onClick={prevMonth}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-blue-600 transition-colors"
          style={{ boxShadow: '3px 3px 7px #c5ccd8, -3px -3px 7px #ffffff', background: '#e8edf4' }}
        >
          <ChevronLeft size={16} />
        </motion.button>
        <span className="font-bold text-slate-700 text-sm">{monthNames[viewMonth]} {viewYear}</span>
        <motion.button type="button" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
          onClick={nextMonth}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-blue-600 transition-colors"
          style={{ boxShadow: '3px 3px 7px #c5ccd8, -3px -3px 7px #ffffff', background: '#e8edf4' }}
        >
          <ChevronRight size={16} />
        </motion.button>
      </div>

      <div className="grid grid-cols-7 mb-2">
        {weekDays.map(d => (
          <div key={d} className="text-center text-[10px] font-black text-slate-300 py-1 uppercase tracking-wider">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (!d) return <div key={`e-${i}`} />;
          const disabled = isDisabled(d);
          const selected = isSelected(d);
          const todayCell = isToday(d);
          const booked = isFullyBooked(d);

          return (
            <motion.button
              key={d}
              type="button"
              whileHover={!disabled && !booked ? { scale: 1.12 } : {}}
              whileTap={!disabled && !booked ? { scale: 0.9 } : {}}
              onClick={() => !disabled && !booked && onChange(toStr(viewYear, viewMonth, d))}
              className="relative h-9 w-full rounded-xl text-xs font-bold transition-all duration-150"
              style={selected
                ? { background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', color: '#fff', boxShadow: '0 4px 12px rgba(29,78,216,0.4)' }
                : booked
                  ? { background: 'rgba(239,68,68,0.06)', color: '#fca5a5', cursor: 'not-allowed', textDecoration: 'line-through' }
                  : disabled
                    ? { color: '#e2e8f0', cursor: 'not-allowed' }
                    : todayCell
                      ? { color: '#2563eb', fontWeight: 900, boxShadow: 'inset 2px 2px 5px #c5ccd8, inset -2px -2px 5px #ffffff' }
                      : { color: '#475569', boxShadow: '3px 3px 6px #c5ccd8, -3px -3px 6px #ffffff', background: '#e8edf4' }
              }
            >
              {d}
              {todayCell && !selected && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full" style={{ background: '#3b82f6' }} />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

const TIME_SLOTS = ['08:00','09:00','10:00','11:00','13:00','14:00','15:00','16:00'];

function formatTime(t: string) {
  const [h, m] = t.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2,'0')} ${suffix}`;
}

function CustomTimePicker({
  value, onChange, takenSlots, selectedDate
}: {
  value: string; onChange: (v: string) => void;
  takenSlots: { date: string; time: string }[]; selectedDate: string;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {TIME_SLOTS.map(slot => {
        const taken = selectedDate && takenSlots.some(s => s.date === selectedDate && s.time === slot);
        const selected = value === slot;
        return (
          <motion.button
            key={slot}
            type="button"
            whileHover={!taken ? { scale: 1.04 } : {}}
            whileTap={!taken ? { scale: 0.96 } : {}}
            disabled={!!taken}
            onClick={() => !taken && onChange(slot)}
            className="py-2.5 rounded-xl text-xs font-bold transition-all"
            style={selected
              ? { background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', color: '#fff', boxShadow: '0 4px 12px rgba(29,78,216,0.4)' }
              : taken
                ? { background: 'rgba(239,68,68,0.05)', color: '#fca5a5', cursor: 'not-allowed', textDecoration: 'line-through' }
                : { background: '#e8edf4', color: '#475569', boxShadow: '3px 3px 7px #c5ccd8, -3px -3px 7px #ffffff' }
            }
          >
            {formatTime(slot)}
          </motion.button>
        );
      })}
    </div>
  );
}

export function BookAppointment() {
  const navigate = useNavigate();
  const { user } = useUser();
  const { addToQueue, isSlotTaken, queue } = useQueue();
  const today = new Date().toISOString().split('T')[0];

  const takenSlots = queue
    .filter(i => i.status !== 'done')
    .map(i => ({ date: i.preferredDate, time: i.preferredTime }));

  const [formData, setFormData] = useState({ service: '', date: '', time: '', notes: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [queueNumber, setQueueNumber] = useState('');
  const [slotError, setSlotError] = useState('');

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

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex items-center gap-4">
        <motion.button
          whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
          onClick={() => navigate('/dashboard')}
          className="p-3 rounded-2xl text-slate-500 hover:text-blue-600 transition-colors"
          style={{ background: '#e8edf4', boxShadow: '5px 5px 10px #c5ccd8, -5px -5px 10px #ffffff' }}
        >
          <ArrowLeft size={20} />
        </motion.button>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Book Appointment</h1>
          <p className="text-slate-400 font-medium">Schedule your visit to the barangay hall.</p>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {!isSuccess ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            className="neu-card p-8"
          >
            <form onSubmit={handleSubmit} className="space-y-8">

              {/* Service */}
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <FileText size={14} style={{ color: '#3b82f6' }} />
                  Select Service
                </label>
                <ServiceDropdown value={formData.service} onChange={v => handleInputChange('service', v)} />
                {formData.service && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 ml-1"
                  >
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ background: SERVICE_COLORS[formData.service] }}
                    />
                    <span className="text-xs font-bold" style={{ color: SERVICE_COLORS[formData.service] }}>
                      {formData.service} selected
                    </span>
                  </motion.div>
                )}
              </div>

              {/* Calendar + Time */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <Calendar size={14} style={{ color: '#3b82f6' }} />
                    Preferred Date <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div className="p-4 rounded-2xl" style={{ boxShadow: 'inset 4px 4px 10px #c5ccd8, inset -4px -4px 10px #ffffff', background: '#e8edf4' }}>
                    <CustomCalendar
                      value={formData.date}
                      onChange={v => handleInputChange('date', v)}
                      minDate={today}
                      takenSlots={takenSlots}
                      selectedTime={formData.time}
                    />
                  </div>
                  {selectedDateLabel && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs font-bold ml-1" style={{ color: '#3b82f6' }}>
                      📅 {selectedDateLabel}
                    </motion.p>
                  )}
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <Clock size={14} style={{ color: '#3b82f6' }} />
                    Preferred Time <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div className="p-4 rounded-2xl" style={{ boxShadow: 'inset 4px 4px 10px #c5ccd8, inset -4px -4px 10px #ffffff', background: '#e8edf4' }}>
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-3">
                      Office Hours · 8AM – 5PM
                    </p>
                    <CustomTimePicker
                      value={formData.time}
                      onChange={v => handleInputChange('time', v)}
                      takenSlots={takenSlots}
                      selectedDate={formData.date}
                    />
                    {formData.time && (
                      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs font-bold mt-3" style={{ color: '#3b82f6' }}>
                        ⏰ {formatTime(formData.time)} selected
                      </motion.p>
                    )}
                  </div>
                </div>
              </div>

              {/* Slot error */}
              <AnimatePresence>
                {slotError && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                    className="flex items-start gap-3 p-4 rounded-2xl text-sm font-medium"
                    style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', color: '#dc2626' }}
                  >
                    <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                    {slotError}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Notes */}
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <FileText size={14} style={{ color: '#3b82f6' }} />
                  Additional Notes <span className="normal-case font-medium text-slate-300">(optional)</span>
                </label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={e => handleInputChange('notes', e.target.value)}
                  className="w-full p-4 rounded-2xl text-slate-700 resize-none text-sm font-medium placeholder-slate-300 outline-none transition-all"
                  style={{ boxShadow: 'inset 4px 4px 10px #c5ccd8, inset -4px -4px 10px #ffffff', background: '#e8edf4' }}
                  placeholder="Any special requirements or information we should know..."
                />
              </div>

              {/* Submit */}
              <motion.button
                whileHover={{ scale: 1.02, boxShadow: '0 18px 36px rgba(29,78,216,0.45)' }}
                whileTap={{ scale: 0.98 }}
                disabled={isSubmitting || !formData.date || !formData.time || !formData.service}
                type="submit"
                className="w-full py-4 text-white rounded-2xl font-extrabold text-base flex items-center justify-center gap-3 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                style={{ background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', boxShadow: '0 12px 24px rgba(29,78,216,0.4)' }}
              >
                {isSubmitting ? (
                  <><Loader2 className="animate-spin" size={20} /><span>Processing...</span></>
                ) : (
                  <><Sparkles size={18} /><span>Confirm Appointment</span></>
                )}
              </motion.button>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 250, damping: 22 }}
            className="neu-card p-12 text-center"
          >
            {/* Checkmark */}
            <motion.div
              initial={{ scale: 0, rotate: -15 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.15 }}
              className="w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-7"
              style={{ background: 'linear-gradient(135deg,#34d399,#059669)', boxShadow: '0 16px 36px rgba(5,150,105,0.4)' }}
            >
              <CheckCircle2 size={44} className="text-white" />
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-2">Booking Confirmed!</h2>
              <p className="text-slate-400 font-medium mb-8">Your appointment has been successfully scheduled.</p>
            </motion.div>

            {/* Queue number card */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="relative overflow-hidden p-8 rounded-3xl max-w-xs mx-auto mb-8"
              style={{ boxShadow: 'inset 6px 6px 14px #c5ccd8, inset -6px -6px 14px #ffffff', background: '#e8edf4' }}
            >
              <div
                className="absolute top-0 left-0 right-0 h-1 rounded-t-3xl"
                style={{ background: 'linear-gradient(90deg,#3b82f6,#1d4ed8)' }}
              />
              <p className="text-xs font-black text-slate-300 uppercase tracking-widest mb-2">Your Queue Number</p>
              <p
                className="font-black tracking-tight queue-number"
                style={{ fontSize: '2.8rem', background: 'linear-gradient(135deg,#60a5fa,#1d4ed8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
              >
                {queueNumber}
              </p>
              <p className="text-xs text-slate-400 font-medium mt-3">
                {new Date(`${formData.date}T${formData.time}`).toLocaleString('en-US', {
                  weekday: 'long', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                })}
              </p>
            </motion.div>

            {/* CTA buttons */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-3 justify-center"
            >
              <motion.button
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={() => navigate('/queue')}
                className="px-8 py-3.5 text-white rounded-2xl font-bold text-sm"
                style={{ background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', boxShadow: '0 8px 20px rgba(29,78,216,0.4)' }}
              >
                View Queue Status
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={() => navigate('/dashboard')}
                className="px-8 py-3.5 rounded-2xl font-bold text-sm text-slate-600"
                style={{ background: '#e8edf4', boxShadow: '5px 5px 10px #c5ccd8, -5px -5px 10px #ffffff' }}
              >
                Back to Dashboard
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}