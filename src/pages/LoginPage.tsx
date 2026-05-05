import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../contexts/UserContext';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, User, ArrowRight, AlertCircle, Eye, EyeOff, CheckCircle, ShieldCheck } from 'lucide-react';

interface LoginPageProps {
  onLogin: (userData: { name: string; email: string; role: 'resident' | 'admin' }) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const { login } = useUser();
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
  const [successMessage, setSuccessMessage] = useState('');

  const switchMode = (toLogin: boolean) => {
    setIsLogin(toLogin);
    setError('');
    setSuccessMessage('');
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
        if (userExists(email)) {
          setError('An account with this email already exists.');
        } else {
          const ok = registerUser(email, password, fullName);
          if (ok) {
            setSuccessMessage('Account created! Please sign in with your credentials.');
            switchMode(true);
            setFullName(''); setPassword(''); setEmail('');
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
    <div className="min-h-screen bg-[#eef2f6] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-[-15%] left-[-10%] w-[500px] h-[500px] bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[500px] h-[500px] bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-[40%] right-[15%] w-64 h-64 bg-indigo-300/10 rounded-full blur-2xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md z-10">

        <div className="neu-card p-8 sm:p-10">

          {/* ── Branding ── */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-primary shadow-[0_8px_24px_rgba(30,64,175,0.35)] mb-4">
              <ShieldCheck size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
              {isAdmin ? 'Admin Portal' : isLogin ? 'Welcome back!' : 'Create account'}
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              {isAdmin
                ? 'Sign in to manage barangay services'
                : isLogin
                  ? 'Sign in to your BEQ account'
                  : 'Join the Barangay E-Queue System'}
            </p>
          </div>

          {/* ── Role toggle ── */}
          <div className="neu-pressed p-1 rounded-2xl flex mb-6 gap-1">
            {(['resident', 'admin'] as const).map(role => (
              <motion.button
                key={role}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => switchRole(role)}
                className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300 capitalize
                  ${userRole === role
                    ? 'bg-white shadow-[4px_4px_8px_#d1d9e6,-4px_-4px_8px_#ffffff] text-blue-600'
                    : 'text-slate-400 hover:text-slate-600'}`}>
                {role === 'admin' ? '🔐 Admin' : '👤 Resident'}
              </motion.button>
            ))}
          </div>

          {/* ── Alerts ── */}
          <AnimatePresence>
            {error && (
              <motion.div key="error"
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                className="mb-5 flex items-start gap-3 bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl text-sm font-medium shadow-sm">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                {error}
              </motion.div>
            )}
            {successMessage && (
              <motion.div key="success"
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                className="mb-5 flex items-start gap-3 bg-emerald-50 border border-emerald-100 text-emerald-600 p-4 rounded-2xl text-sm font-medium shadow-sm">
                <CheckCircle size={16} className="mt-0.5 shrink-0" />
                {successMessage}
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Form ── */}
          <AnimatePresence mode="wait">
            <motion.form
              key={`${userRole}-${isLogin}`}
              initial={{ opacity: 0, x: isLogin ? -16 : 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: isLogin ? 16 : -16 }}
              transition={{ duration: 0.25 }}
              onSubmit={handleSubmit}
              className="space-y-5">

              {/* Full name — register or admin */}
              {(!isLogin || isAdmin) && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">
                    Full Name
                  </label>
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
                      className="w-full pl-10 pr-4 py-3.5 bg-[#eef2f6] border-none rounded-2xl neu-pressed focus:outline-none focus:ring-2 focus:ring-blue-400/40 text-slate-700 placeholder-slate-400 text-sm transition-shadow" />
                  </div>
                </div>
              )}

              {/* Email */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder={isAdmin ? 'Admin Email' : 'juan@example.com'}
                    className="w-full pl-10 pr-4 py-3.5 bg-[#eef2f6] border-none rounded-2xl neu-pressed focus:outline-none focus:ring-2 focus:ring-blue-400/40 text-slate-700 placeholder-slate-400 text-sm transition-shadow" />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <div className="flex items-center justify-between ml-1 mr-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                    Password
                  </label>
                  {isLogin && (
                    <a href="#" className="text-xs text-blue-500 hover:text-blue-700 font-semibold transition-colors">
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
                    className="w-full pl-10 pr-12 py-3.5 bg-[#eef2f6] border-none rounded-2xl neu-pressed focus:outline-none focus:ring-2 focus:ring-blue-400/40 text-slate-700 placeholder-slate-400 text-sm transition-shadow" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-blue-500 transition-colors">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Remember me — login only */}
              {isLogin && !isAdmin && (
                <div className="flex items-center gap-3 ml-1">
                  <button
                    type="button"
                    onClick={() => setRememberMe(r => !r)}
                    className={`w-5 h-5 rounded-md flex items-center justify-center transition-all duration-200 border-2 shrink-0
                      ${rememberMe
                        ? 'bg-gradient-primary border-blue-600 shadow-[0_2px_8px_rgba(30,64,175,0.4)]'
                        : 'neu-pressed border-transparent'}`}>
                    {rememberMe && <CheckCircle size={12} className="text-white" />}
                  </button>
                  <span
                    className="text-sm text-slate-500 font-medium select-none cursor-pointer"
                    onClick={() => setRememberMe(r => !r)}>
                    Remember me
                  </span>
                </div>
              )}

              {/* Submit */}
              <motion.button
                whileHover={{ scale: 1.02, boxShadow: '0 16px 28px rgba(30,64,175,0.45)' }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-gradient-primary text-white rounded-2xl font-bold text-base shadow-[0_8px_20px_rgba(30,64,175,0.35)] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-2">
                {isLoading ? (
                  <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />Processing...</>
                ) : (
                  <>{isLogin ? 'Sign In' : 'Create Account'}<ArrowRight size={18} /></>
                )}
              </motion.button>

              {/* Divider + Sign up link — residents only */}
              {!isAdmin && (
                <>
                  <div className="flex items-center gap-3 my-1">
                    <div className="flex-1 h-px bg-slate-200" />
                    <span className="text-xs text-slate-400 font-medium px-1">or</span>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>
                  <p className="text-center text-sm text-slate-500">
                    {isLogin ? "Don't have an account? " : 'Already have an account? '}
                    <button
                      type="button"
                      onClick={() => switchMode(!isLogin)}
                      className="text-blue-600 font-bold hover:text-blue-700 transition-colors">
                      {isLogin ? 'Sign Up' : 'Sign In'}
                    </button>
                  </p>
                </>
              )}
            </motion.form>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-400 mt-5">
          Barangay E-Queue System · Secure & Confidential
        </p>
      </motion.div>
    </div>
  );
}