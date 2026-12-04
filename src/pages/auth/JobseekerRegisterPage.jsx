import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiKey,
  FiEye,
  FiEyeOff,
  FiCheckCircle,
  FiAlertCircle,
  FiAward,
  FiFileText,
  FiCalendar,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { VALIDATION_PATTERNS, extractApiError } from '../../utils/errorHandler';
import logo from '../../assets/logo1.png';

const JobseekerRegisterPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, registerJobseeker, verifyOtp, resendOtp, login } = useAuth();

  const [step, setStep] = useState('register'); // 'register' | 'verify-otp'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  if (isAuthenticated && user?.role === 'JOBSEEKER') {
    return <Navigate to="/jobseeker/dashboard" replace />;
  }

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedName = fullName.trim();
    if (trimmedName.length < 2 || trimmedName.length > 150) {
      setErrorMsg('Full name must be between 2 and 150 characters.');
      return;
    }
    if (phone && !VALIDATION_PATTERNS.PHONE.test(phone.trim())) {
      setErrorMsg('Enter a valid phone number (7–25 digits, optional + prefix).');
      return;
    }
    if (!VALIDATION_PATTERNS.PASSWORD.test(password)) {
      setErrorMsg(
        'Password must be 8–72 characters with uppercase, lowercase, number, and special character (@$!%*?&#^()_+=-).'
      );
      return;
    }

    setSubmitting(true);
    try {
      const regData = await registerJobseeker({
        fullName: trimmedName,
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
      });
      setResendCooldown(regData?.resendCooldownSeconds || 60);
      setStep('verify-otp');
      setSuccessMsg(`Verification OTP sent to ${email.trim()}. Check your inbox!`);
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Registration failed. Please check your details.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyAndEnter = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!VALIDATION_PATTERNS.OTP.test(otp.trim())) {
      setErrorMsg('Please enter the 6-digit numeric OTP.');
      return;
    }

    setSubmitting(true);
    try {
      await verifyOtp({ email: email.trim(), otp: otp.trim() });

      // Automatically sign the candidate into their workspace
      try {
        await login({ email: email.trim(), password });
        navigate('/jobseeker/dashboard', { replace: true });
      } catch {
        navigate('/login', {
          state: {
            email: email.trim(),
            message: 'Email verified! Sign in with your password to complete your chef profile.',
          },
        });
      }
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Invalid or expired OTP.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || !email.trim()) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      await resendOtp({ email: email.trim(), purpose: 'EMAIL_VERIFICATION' });
      setResendCooldown(60);
      setSuccessMsg(`A new 6-digit OTP was sent to ${email.trim()}.`);
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Unable to resend OTP right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 bg-slate-50 flex items-stretch">
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT CANDIDATE SHOWCASE */}
        <div className="hidden lg:flex lg:col-span-5 bg-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-orange-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <Link to="/" className="inline-flex items-center bg-white/95 px-4 py-2 rounded-xl shadow">
              <img src={logo} alt="ChefSetu" className="w-24 h-auto object-contain" />
            </Link>

            <div className="pt-2 space-y-4">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-orange-500/20 text-orange-400 border border-orange-500/30">
                For Chefs &amp; Hospitality Professionals
              </span>
              <h1 className="text-3xl xl:text-4xl font-extrabold leading-tight">
                Advance Your <span className="text-orange-500">Culinary Career</span>
              </h1>
              <p className="text-slate-300 text-sm leading-relaxed">
                Create your verified ChefSetu profile to connect directly with 5-star hotels, fine
                dining kitchens, bakeries, and hospitality groups—zero middlemen.
              </p>
            </div>

            <div className="space-y-4 pt-4">
              {[
                {
                  icon: FiFileText,
                  title: '1-Click S3 Resume Applications',
                  desc: 'Upload your resume once and apply across verified hospitality openings.',
                },
                {
                  icon: FiCalendar,
                  title: 'Direct Culinary Trials & Interviews',
                  desc: 'Receive live interview schedules, venue instructions, and stage updates.',
                },
                {
                  icon: FiAward,
                  title: 'Showcase Cuisines & Brigade Skills',
                  desc: 'Highlight Tandoor, Continental, Bakery, F&B, and HACCP certifications.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon size={17} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{item.title}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 pt-6 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
            <span>Hiring for a hotel or restaurant?</span>
            <Link
              to="/register/employer"
              className="text-orange-400 hover:text-orange-300 font-bold underline"
            >
              Register as Employer →
            </Link>
          </div>
        </div>

        {/* RIGHT REGISTRATION FORM */}
        <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10 lg:p-14">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-8 sm:p-10"
          >
            <div className="mb-6">
              <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
                Job Seeker Onboarding
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                {step === 'register' ? 'Create Candidate Account' : 'Verify Your Email'}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {step === 'register'
                  ? 'Start applying to top culinary & hotel roles in minutes'
                  : `Enter the 6-digit OTP sent to ${email}`}
              </p>
            </div>

            {errorMsg && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                <FiAlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-start gap-2">
                <FiCheckCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {step === 'register' ? (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative">
                    <FiUser className="absolute left-3.5 top-3.5 text-slate-400" />
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={150}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Chef Arjun Nair"
                      className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Email Address *
                  </label>
                  <div className="relative">
                    <FiMail className="absolute left-3.5 top-3.5 text-slate-400" />
                    <input
                      type="email"
                      required
                      maxLength={255}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="arjun.chef@example.com"
                      className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Mobile Number <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <div className="relative">
                    <FiPhone className="absolute left-3.5 top-3.5 text-slate-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 9876543210"
                      className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Create Password *
                  </label>
                  <div className="relative">
                    <FiLock className="absolute left-3.5 top-3.5 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      maxLength={72}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 8 chars, A-Z, a-z, 0-9 & symbol"
                      className="w-full pl-10 pr-10 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-orange-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold rounded-xl text-sm shadow-md transition-all cursor-pointer"
                >
                  {submitting ? 'Creating Candidate Account...' : 'Register & Send OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyAndEnter} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    6-Digit Verification OTP
                  </label>
                  <div className="relative">
                    <FiKey className="absolute left-3.5 top-3.5 text-slate-400" />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="482910"
                      className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-sm font-mono tracking-widest focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold rounded-xl text-sm shadow-md"
                >
                  {submitting ? 'Verifying...' : 'Verify & Open Candidate Workspace'}
                </button>

                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    disabled={resendCooldown > 0 || submitting}
                    onClick={handleResend}
                    className="font-bold text-orange-600 hover:text-orange-700 disabled:text-slate-400"
                  >
                    {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep('register')}
                    className="text-slate-500 hover:text-slate-800 font-semibold"
                  >
                    Edit Email
                  </button>
                </div>
              </form>
            )}

            <div className="mt-7 pt-5 border-t border-slate-100 text-center text-xs text-slate-600 space-y-2">
              <p>
                Already have an account?{' '}
                <Link to="/login" className="font-bold text-orange-600 hover:underline">
                  Sign In
                </Link>
              </p>
              <p className="lg:hidden">
                Looking to hire chefs?{' '}
                <Link to="/register/employer" className="font-bold text-slate-900 underline">
                  Register as Employer
                </Link>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default JobseekerRegisterPage;