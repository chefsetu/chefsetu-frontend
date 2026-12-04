
import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiMail,
  FiLock,
  FiKey,
  FiEye,
  FiEyeOff,
  FiCheckCircle,
  FiAlertCircle,
  FiUser,
  FiBriefcase,
  FiArrowRight,
  FiShield,
  FiStar,
  FiArrowLeft,
} from 'react-icons/fi';

import { useAuth } from '../../context/AuthContext';
import {
  VALIDATION_PATTERNS,
  extractApiError,
} from '../../utils/errorHandler';

import logo from '../../assets/logo1.png';

const getDefaultRouteForRole = (role) => {
  if (role === 'EMPLOYER') return '/employer/dashboard';
  if (role === 'ADMIN') return '/admin/dashboard';
  if (role === 'JOBSEEKER') return '/jobseeker/dashboard';
  return '/';
};

const inputClass =
  'w-full h-13 pl-11 pr-11 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all duration-200 focus:bg-white focus:border-orange-400 focus:ring-4 focus:ring-orange-500/10';

const Field = ({ label, icon: Icon, children }) => (
  <div>
    <label className="block text-xs font-bold text-slate-700 mb-2 tracking-wide">
      {label}
    </label>
    <div className="relative">
      <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-10" size={17} />
      {children}
    </div>
  </div>
);

const PrimaryButton = ({ children, submitting }) => (
  <button
    type="submit"
    disabled={submitting}
    className="group w-full h-13 flex items-center justify-center gap-2 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm shadow-lg shadow-orange-500/20 transition-all duration-200"
  >
    {children}
    {!submitting && (
      <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
    )}
  </button>
);

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    user,
    isAuthenticated,
    login,
    verifyOtp,
    resendOtp,
    forgotPassword,
    resetPassword,
  } = useAuth();

  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState(location.state?.email || '');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState(
    location.state?.message || ''
  );
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;

    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [resendCooldown]);

  if (isAuthenticated && user?.role) {
    return (
      <Navigate
        to={getDefaultRouteForRole(user.role)}
        replace
      />
    );
  }

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const authData = await login({
        email: email.trim(),
        password,
      });

      const role = authData?.user?.role;
      const fromPath = location.state?.from?.pathname;

      const destination =
        fromPath && fromPath !== '/login'
          ? fromPath
          : getDefaultRouteForRole(role);

      navigate(destination, { replace: true });
    } catch (err) {
      const msg = extractApiError(
        err,
        'Invalid email or password.'
      );

      setErrorMsg(msg);

      if (msg.toLowerCase().includes('verif')) {
        setSuccessMsg(
          'Email not verified yet? Verify your account using the OTP option below.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!VALIDATION_PATTERNS.OTP.test(otp.trim())) {
      setErrorMsg('Please enter the 6-digit numeric OTP.');
      return;
    }

    setSubmitting(true);

    try {
      await verifyOtp({
        email: email.trim(),
        otp: otp.trim(),
      });

      setOtp('');
      setMode('login');
      setSuccessMsg(
        'Email verified successfully! Sign in with your password.'
      );
    } catch (err) {
      setErrorMsg(
        extractApiError(err, 'Invalid or expired OTP.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async (purpose) => {
    if (resendCooldown > 0 || !email.trim()) return;

    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      await resendOtp({
        email: email.trim(),
        purpose,
      });

      setResendCooldown(60);
      setSuccessMsg(
        `A fresh 6-digit OTP has been sent to ${email.trim()}.`
      );
    } catch (err) {
      setErrorMsg(
        extractApiError(err, 'Could not resend OTP right now.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      await forgotPassword(email.trim());

      setResendCooldown(60);
      setOtp('');
      setPassword('');
      setMode('reset-password');

      setSuccessMsg(
        `If an account exists for ${email.trim()}, a 6-digit reset code was sent.`
      );
    } catch (err) {
      setErrorMsg(
        extractApiError(err, 'Unable to send reset code.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!VALIDATION_PATTERNS.OTP.test(otp.trim())) {
      setErrorMsg('Please enter the 6-digit numeric OTP.');
      return;
    }

    if (!VALIDATION_PATTERNS.PASSWORD.test(password)) {
      setErrorMsg(
        'Password must be 8–72 characters with uppercase, lowercase, number, and special character.'
      );
      return;
    }

    setSubmitting(true);

    try {
      await resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        newPassword: password,
      });

      setOtp('');
      setPassword('');
      setMode('login');

      setSuccessMsg(
        'Password updated! Please sign in with your new password.'
      );
    } catch (err) {
      setErrorMsg(
        extractApiError(err, 'Failed to reset password.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const titles = {
    login: 'Welcome back',
    'verify-otp': 'Verify your email',
    'forgot-password': 'Forgot password?',
    'reset-password': 'Create new password',
  };

  const descriptions = {
    login: 'Sign in to continue your hospitality journey.',
    'verify-otp': 'Enter the verification code sent to your email.',
    'forgot-password': 'We will send you a secure password reset code.',
    'reset-password': 'Enter your OTP and choose a new password.',
  };

  return (
    <div className="min-h-screen pt-20 bg-[#f8f7f4]">

      <div className="max-w-[1440px] mx-auto min-h-[calc(100vh-80px)] p-3 sm:p-5 lg:p-8">

        <div className="min-h-[650px] lg:min-h-[760px] grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[28px] overflow-hidden shadow-[0_20px_80px_rgba(15,23,42,0.08)] border border-slate-100">

          {/* LEFT BRAND PANEL */}
          <section className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#171b20] text-white p-12 xl:p-16">

            <div className="absolute inset-0 bg-gradient-to-br from-[#29221e] via-[#171b20] to-[#101820]" />

            <div className="absolute -top-32 -right-24 w-96 h-96 rounded-full bg-orange-500/15 blur-[90px]" />
            <div className="absolute bottom-10 -left-32 w-96 h-96 rounded-full bg-amber-500/10 blur-[100px]" />

            <div className="absolute top-0 right-0 w-full h-full opacity-[0.04]"
              style={{
                backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />

            <div className="relative z-10">

              <Link
                to="/"
                className="inline-flex items-center bg-white rounded-2xl px-5 py-3 shadow-xl"
              >
                <img
                  src={logo}
                  alt="ChefSetu"
                  className="w-32 h-auto object-contain"
                />
              </Link>

              <div className="mt-20 xl:mt-24 max-w-lg">

                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/10 border border-orange-400/20 text-orange-300 text-xs font-bold tracking-widest uppercase">
                  <FiShield size={14} />
                  India's Hospitality Network
                </div>

                <h1 className="mt-8 text-4xl xl:text-[52px] leading-[1.15] font-extrabold tracking-tight">
                  Great careers begin with
                  <span className="block text-orange-400 mt-2">
                    great connections.
                  </span>
                </h1>

                <p className="mt-6 text-slate-300 text-base leading-8 max-w-md">
                  Connecting talented chefs, hospitality professionals,
                  hotels and restaurants through one trusted career platform.
                </p>

              </div>

              {/* FEATURE CARDS */}
              <div className="mt-12 grid grid-cols-2 gap-4">

                <div className="p-5 rounded-2xl bg-white/[0.06] border border-white/10 backdrop-blur-sm">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
                    <FiUser size={20} />
                  </div>

                  <h3 className="font-bold text-sm mt-4">
                    For Professionals
                  </h3>

                  <p className="text-xs text-slate-400 mt-2 leading-5">
                    Build your profile and discover career opportunities.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white/[0.06] border border-white/10 backdrop-blur-sm">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
                    <FiBriefcase size={20} />
                  </div>

                  <h3 className="font-bold text-sm mt-4">
                    For Employers
                  </h3>

                  <p className="text-xs text-slate-400 mt-2 leading-5">
                    Find talented people for your hospitality business.
                  </p>
                </div>

              </div>
            </div>

            {/* BOTTOM TRUST SECTION */}
            <div className="relative z-10 pt-8 border-t border-white/10 flex items-center justify-between gap-4">

              <div className="flex items-center gap-2 text-sm text-slate-300">
                <div className="flex text-orange-400 gap-0.5">
                  {[1, 2, 3, 4, 5].map((item) => (
                    <FiStar key={item} size={12} fill="currentColor" />
                  ))}
                </div>
                <span>Built for hospitality careers</span>
              </div>

              <span className="text-xs text-slate-500">
                ChefSetu Portal
              </span>

            </div>
          </section>

          {/* RIGHT AUTH PANEL */}
          <section className="flex items-center justify-center p-5 sm:p-10 lg:p-12 xl:p-16 bg-white">

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="w-full max-w-[440px]"
            >

              {/* MOBILE BRAND */}
              <div className="lg:hidden flex justify-center mb-8">
                <Link to="/">
                  <img
                    src={logo}
                    alt="ChefSetu"
                    className="w-36 h-auto object-contain"
                  />
                </Link>
              </div>

              {/* FORM HEADING */}
              <div className="mb-8">

                <div className="w-12 h-1 rounded-full bg-orange-500 mb-6" />

                <p className="text-xs uppercase tracking-[0.2em] font-extrabold text-orange-600 mb-3">
                  {mode === 'login' ? 'Your Career Starts Here' : 'Account Security'}
                </p>

                <h2 className="text-3xl sm:text-[36px] font-extrabold tracking-tight text-slate-900">
                  {titles[mode]}
                </h2>

                <p className="text-sm leading-6 text-slate-500 mt-3">
                  {descriptions[mode]}
                </p>

              </div>

              {/* ALERT MESSAGES */}
              <AnimatePresence mode="wait">

                {errorMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mb-5 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm flex items-start gap-3"
                  >
                    <FiAlertCircle className="mt-0.5 shrink-0" size={17} />
                    <span>{errorMsg}</span>
                  </motion.div>
                )}

                {successMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm flex items-start gap-3"
                  >
                    <FiCheckCircle className="mt-0.5 shrink-0" size={17} />
                    <span>{successMsg}</span>
                  </motion.div>
                )}

              </AnimatePresence>

              {/* LOGIN FORM */}
              {mode === 'login' && (
                <form onSubmit={handleLoginSubmit} className="space-y-5">

                  <Field label="Email Address" icon={FiMail}>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email address"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Password" icon={FiLock}>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={inputClass}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-orange-600 transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                    </button>
                  </Field>

                  <div className="flex justify-end -mt-1">
                    <button
                      type="button"
                      onClick={() => switchMode('forgot-password')}
                      className="text-xs font-bold text-orange-600 hover:text-orange-700 transition-colors"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <div className="pt-2">
                    <PrimaryButton submitting={submitting}>
                      {submitting ? 'Signing in...' : 'Sign In to Your Account'}
                    </PrimaryButton>
                  </div>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => switchMode('verify-otp')}
                      className="text-sm text-slate-500 hover:text-orange-600 font-medium transition-colors"
                    >
                      Have an unverified account?{' '}
                      <span className="font-bold underline underline-offset-4">
                        Verify OTP
                      </span>
                    </button>
                  </div>

                </form>
              )}

              {/* VERIFY OTP */}
              {mode === 'verify-otp' && (
                <form onSubmit={handleVerifyOtpSubmit} className="space-y-5">

                  <Field label="Email Address" icon={FiMail}>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your registered email"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="6-Digit Verification Code" icon={FiKey}>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      autoComplete="one-time-code"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 6-digit OTP"
                      className={`${inputClass} tracking-[0.35em] font-bold`}
                    />
                  </Field>

                  <PrimaryButton submitting={submitting}>
                    {submitting ? 'Verifying...' : 'Verify Email Address'}
                  </PrimaryButton>

                  <div className="flex justify-between items-center text-sm">
                    <button
                      type="button"
                      disabled={resendCooldown > 0 || submitting || !email.trim()}
                      onClick={() => handleResendOtp('EMAIL_VERIFICATION')}
                      className="font-bold text-orange-600 hover:text-orange-700 disabled:text-slate-400"
                    >
                      {resendCooldown > 0
                        ? `Resend in ${resendCooldown}s`
                        : 'Resend OTP'}
                    </button>

                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="text-slate-500 hover:text-slate-900 font-semibold flex items-center gap-1"
                    >
                      <FiArrowLeft size={14} />
                      Sign In
                    </button>
                  </div>

                </form>
              )}

              {/* FORGOT PASSWORD */}
              {mode === 'forgot-password' && (
                <form onSubmit={handleForgotPasswordSubmit} className="space-y-5">

                  <Field label="Registered Email Address" icon={FiMail}>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your registered email"
                      className={inputClass}
                    />
                  </Field>

                  <PrimaryButton submitting={submitting}>
                    {submitting ? 'Sending OTP...' : 'Send Password Reset Code'}
                  </PrimaryButton>

                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="w-full text-sm font-semibold text-slate-500 hover:text-orange-600 flex justify-center items-center gap-2 pt-2"
                  >
                    <FiArrowLeft size={15} />
                    Back to Sign In
                  </button>

                </form>
              )}

              {/* RESET PASSWORD */}
              {mode === 'reset-password' && (
                <form onSubmit={handleResetPasswordSubmit} className="space-y-5">

                  <Field label="6-Digit Reset OTP" icon={FiKey}>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      autoComplete="one-time-code"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter your reset OTP"
                      className={`${inputClass} tracking-[0.35em] font-bold`}
                    />
                  </Field>

                  <Field label="New Password" icon={FiLock}>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      maxLength={72}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a strong password"
                      className={inputClass}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-orange-600"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                    </button>
                  </Field>

                  <p className="text-xs text-slate-400 leading-5">
                    Use 8–72 characters with uppercase, lowercase, a number
                    and a special character.
                  </p>

                  <PrimaryButton submitting={submitting}>
                    {submitting ? 'Updating Password...' : 'Update Password'}
                  </PrimaryButton>

                  <div className="flex justify-between items-center text-sm">
                    <button
                      type="button"
                      disabled={resendCooldown > 0 || submitting || !email.trim()}
                      onClick={() => handleResendOtp('PASSWORD_RESET')}
                      className="font-bold text-orange-600 hover:text-orange-700 disabled:text-slate-400"
                    >
                      {resendCooldown > 0
                        ? `Resend in ${resendCooldown}s`
                        : 'Resend OTP'}
                    </button>

                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="text-slate-500 hover:text-slate-900 font-semibold"
                    >
                      Back to Sign In
                    </button>
                  </div>

                </form>
              )}

              {/* REGISTRATION OPTIONS */}
              <div className="mt-9 pt-7 border-t border-slate-100">

                <p className="text-center text-xs font-bold uppercase tracking-widest text-slate-400 mb-5">
                  New to ChefSetu?
                </p>

                <div className="grid grid-cols-2 gap-3">

                  <Link
                    to="/register/jobseeker"
                    className="group p-4 rounded-xl border border-slate-200 hover:border-orange-300 hover:bg-orange-50/50 transition-all duration-200"
                  >
                    <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-orange-100 text-orange-600 mb-3 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                      <FiUser size={18} />
                    </div>

                    <p className="text-sm font-bold text-slate-800">
                      Join as Chef
                    </p>

                    <p className="text-[11px] text-slate-500 mt-1 leading-4">
                      Explore career opportunities
                    </p>

                    <FiArrowRight className="mt-3 text-orange-500 group-hover:translate-x-1 transition-transform" />
                  </Link>

                  <Link
                    to="/register/employer"
                    className="group p-4 rounded-xl border border-slate-200 hover:border-orange-300 hover:bg-orange-50/50 transition-all duration-200"
                  >
                    <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-100 text-slate-700 mb-3 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                      <FiBriefcase size={18} />
                    </div>

                    <p className="text-sm font-bold text-slate-800">
                      Join as Hotel
                    </p>

                    <p className="text-[11px] text-slate-500 mt-1 leading-4">
                      Hire hospitality talent
                    </p>

                    <FiArrowRight className="mt-3 text-orange-500 group-hover:translate-x-1 transition-transform" />
                  </Link>

                </div>
              </div>

              {/* SECURITY FOOTER */}
              <div className="mt-7 flex justify-center items-center gap-2 text-[11px] text-slate-400">
                <FiShield size={13} className="text-emerald-500" />
                Secure authentication · ChefSetu
              </div>

            </motion.div>
          </section>

        </div>

        <p className="text-center text-xs text-slate-400 mt-5">
          © {new Date().getFullYear()} ChefSetu. All rights reserved.
        </p>

      </div>
    </div>
  );
};

export default LoginPage;
