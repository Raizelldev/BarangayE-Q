import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, User, ArrowRight, AlertCircle, Eye, EyeOff, CheckCircle, ShieldCheck } from 'lucide-react';

interface LoginPageProps {
  onLogin: (userData: { name: string; email: string; role: 'resident' | 'admin' }) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const { registerUser, validateUser, userExists } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [userRole, setUserRole] = useState<'resident' | 'admin'>('resident');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const switchMode = (toLogin: boolean) => {
    setIsLogin(toLogin);
    setError('');
    setSuccessMessage('');
    setConfirmPassword('');
  };

  const switchRole = (role: 'resident' | 'admin') => {
    setUserRole(role);
    setError('');
    setSuccessMessage('');
    setIsLogin(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));

    if (isLogin) {
      if (userRole === 'admin') {
        if (email === 'admin@barangay.gov.ph' && password === 'admin123') {
          onLogin({ name: 'Admin', email, role: 'admin' });
        } else {
          setError('Invalid admin credentials. Please check your email and password.');
        }
      } else {
        if (email && password) {
          const validatedUser = validateUser(email, password);
          if (validatedUser) {
            onLogin({ name: validatedUser.name, email: validatedUser.email, role: 'resident' });
          } else {
            setError('Invalid credentials. Please check your email and password.');
          }
        } else {
          setError('Please enter your email and password.');
        }
      }
    } else {
      if (fullName && email && password) {
        if (password !== confirmPassword) {
          setError('Passwords do not match.');
          setIsLoading(false);
          return;
        }
        if (userExists(email)) {
          setError('An account with this email already exists.');
        } else {
          const ok = registerUser(email, password, fullName);
          if (ok) {
            setSuccessMessage('Account created! Please sign in with your credentials.');
            switchMode(true);
            setFullName(''); setPassword(''); setEmail(''); setConfirmPassword('');
          } else {
            setError('Registration failed. Please try again.');
          }
        }
      } else {
        setError('Please fill in all fields.');
      }
    }
    setIsLoading(false);
  };

  const isAdmin = userRole === 'admin';

  return (
    <div className="min-h-screen bg-[#e8edf4] flex items-center justify-center p-4 relative overflow-hidden">

      {/* ── Geometric background decoration ── */}
      {/* Large soft blobs */}
      <div className="absolute top-[-20%] left-[-12%] w-[580px] h-[580px] rounded-full bg-blue-400 blob" style={{ opacity: 0.12 }} />
      <div className="absolute bottom-[-20%] right-[-12%] w-[520px] h-[520px] rounded-full bg-indigo-500 blob" style={{ opacity: 0.1 }} />
      <div className="absolute top-[35%] right-[8%] w-72 h-72 rounded-full bg-blue-300 blob" style={{ opacity: 0.08 }} />

      {/* Floating geometric shapes */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
        className="absolute top-[10%] right-[20%] w-24 h-24 rounded-2xl opacity-[0.06]"
        style={{ background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', border: '2px solid #3b82f6' }}
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 55, repeat: Infinity, ease: 'linear' }}
        className="absolute bottom-[18%] left-[10%] w-16 h-16 rounded-xl opacity-[0.08]"
        style={{ background: 'linear-gradient(135deg,#60a5fa,#3b82f6)', border: '2px solid #60a5fa' }}
      />
      <motion.div
        animate={{ y: [0, -18, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[20%] left-[12%] w-8 h-8 rounded-full opacity-[0.15]"
        style={{ background: '#3b82f6' }}
      />
      <motion.div
        animate={{ y: [0, 14, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="absolute bottom-[28%] right-[15%] w-5 h-5 rounded-full opacity-[0.12]"
        style={{ background: '#60a5fa' }}
      />

      {/* ── Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md z-10"
      >
        <div className="neu-card p-8 sm:p-10">

          {/* ── Branding ── */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, type: 'spring', stiffness: 300, damping: 20 }}
              className="flex items-center justify-center mb-3"
            >
              <div
                className="w-[72px] h-[72px] rounded-3xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)',
                  boxShadow: '0 12px 32px rgba(29,78,216,0.4), 0 0 0 1px rgba(255,255,255,0.1) inset',
                }}
              >
                <ShieldCheck size={34} className="text-white" />
              </div>
            </motion.div>

            {/* BEQ wordmark */}
            <div className="flex items-center justify-center mb-3">
              <span className="text-xs font-bold tracking-[0.25em] text-blue-500 uppercase">
                {isAdmin ? 'ADMIN PORTAL' : 'BARANGAY E-QUEUE'}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight leading-tight">
              {isAdmin ? 'Admin Sign In' : isLogin ? 'Welcome back' : 'Create account'}
            </h1>
            <p className="text-slate-400 text-sm mt-1.5 font-medium">
              {isAdmin
                ? 'Manage barangay services securely'
                : isLogin
                  ? 'Sign in to your BEQ account'
                  : 'Join the Barangay E-Queue System'}
            </p>
          </div>

          {/* ── Role toggle ── */}
          <div className="neu-pressed p-1.5 rounded-2xl flex mb-7 gap-1">
            {(['resident', 'admin'] as const).map(role => (
              <motion.button
                key={role}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => switchRole(role)}
                className="relative flex-1 py-2.5 text-sm font-bold rounded-xl transition-colors duration-200 capitalize overflow-hidden"
                style={{ color: userRole === role ? '#2563eb' : '#94a3b8' }}
              >
                {userRole === role && (
                  <motion.div
                    layoutId="role-pill"
                    className="absolute inset-0 rounded-xl"
                    style={{ background: '#e8edf4', boxShadow: '4px 4px 8px #c5ccd8, -4px -4px 8px #ffffff' }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center justify-center gap-1.5">
                  <span>{role === 'admin' ? '🔐' : '👤'}</span>
                  <span>{role === 'admin' ? 'Admin' : 'Resident'}</span>
                </span>
              </motion.button>
            ))}
          </div>

          {/* ── Alerts ── */}
          <AnimatePresence>
            {error && (
              <motion.div key="error"
                initial={{ opacity: 0, y: -10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                className="mb-5 flex items-start gap-3 p-4 rounded-2xl text-sm font-medium"
                style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', color: '#dc2626' }}
              >
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                {error}
              </motion.div>
            )}
            {successMessage && (
              <motion.div key="success"
                initial={{ opacity: 0, y: -10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                className="mb-5 flex items-start gap-3 p-4 rounded-2xl text-sm font-medium"
                style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', color: '#059669' }}
              >
                <CheckCircle size={16} className="mt-0.5 shrink-0" />
                {successMessage}
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Form ── */}
          <AnimatePresence mode="wait">
            <motion.form
              key={`${userRole}-${isLogin}`}
              initial={{ opacity: 0, x: isLogin ? -14 : 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: isLogin ? 14 : -14 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* Full name */}
              {(!isLogin || isAdmin) && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      required={!isLogin}
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      placeholder={isAdmin ? 'Administrator' : 'Juan Dela Cruz'}
                      className="input-neu w-full pl-10 pr-4 py-3.5 rounded-2xl text-slate-700 placeholder-slate-300 text-sm font-medium"
                    />
                  </div>
                </div>
              )}

              {/* Email */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder={isAdmin ? 'admin@barangay.gov.ph' : 'juan@example.com'}
                    className="input-neu w-full pl-10 pr-4 py-3.5 rounded-2xl text-slate-700 placeholder-slate-300 text-sm font-medium"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <div className="flex items-center justify-between ml-1 mr-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Password</label>
                  {isLogin && (
                    <a href="#" className="text-xs font-bold transition-colors" style={{ color: '#3b82f6' }}>
                      Forgot password?
                    </a>
                  )}
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="input-neu w-full pl-10 pr-12 py-3.5 rounded-2xl text-slate-700 placeholder-slate-300 text-sm font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-300 hover:text-blue-500 transition-colors"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password — register only */}
              {!isLogin && !isAdmin && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Confirm Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="input-neu w-full pl-10 pr-12 py-3.5 rounded-2xl text-slate-700 placeholder-slate-300 text-sm font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-300 hover:text-blue-500 transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>
              )}

              {/* Remember me */}
              {isLogin && !isAdmin && (
                <div className="flex items-center gap-3 ml-1">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setRememberMe(r => !r)}
                    className="relative w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-all duration-200"
                    style={rememberMe
                      ? { background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', boxShadow: '0 2px 10px rgba(29,78,216,0.4)' }
                      : { background: '#e8edf4', boxShadow: 'inset 2px 2px 5px #c5ccd8, inset -2px -2px 5px #ffffff' }
                    }
                  >
                    {rememberMe && (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500 }}>
                        <CheckCircle size={12} className="text-white" />
                      </motion.span>
                    )}
                  </motion.button>
                  <span className="text-sm text-slate-500 font-medium select-none cursor-pointer" onClick={() => setRememberMe(r => !r)}>
                    Remember me
                  </span>
                </div>
              )}

              {/* Submit */}
              <motion.button
                whileHover={{ scale: 1.02, boxShadow: '0 18px 32px rgba(29,78,216,0.45)' }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="w-full py-4 text-white rounded-2xl font-bold text-base flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed mt-2 transition-shadow"
                style={{
                  background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)',
                  boxShadow: '0 10px 24px rgba(29,78,216,0.38)',
                }}
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                    <motion.span animate={{ x: [0, 3, 0] }} transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}>
                      <ArrowRight size={18} />
                    </motion.span>
                  </>
                )}
              </motion.button>

              {/* Sign up link */}
              {!isAdmin && (
                <>
                  <div className="flex items-center gap-3 my-1">
                    <div className="flex-1 divider" />
                    <span className="text-xs text-slate-300 font-semibold px-1">or</span>
                    <div className="flex-1 divider" />
                  </div>
                  <p className="text-center text-sm text-slate-400">
                    {isLogin ? "Don't have an account? " : 'Already have an account? '}
                    <button
                      type="button"
                      onClick={() => switchMode(!isLogin)}
                      className="font-bold transition-colors"
                      style={{ color: '#2563eb' }}
                    >
                      {isLogin ? 'Sign Up' : 'Sign In'}
                    </button>
                  </p>
                </>
              )}
            </motion.form>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-xs text-slate-300 mt-5 font-medium tracking-wide"
        >
          Barangay E-Queue System · Secure &amp; Confidential
        </motion.p>
      </motion.div>
    </div>
  );
}