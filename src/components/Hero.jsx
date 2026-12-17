import { motion } from 'framer-motion';
import {
  FiArrowRight,
  FiBriefcase,
  FiCheckCircle,
  FiSearch,
  FiShield,
  FiStar,
  FiUsers,
} from 'react-icons/fi';
import mainImage from '../assets/main.png';
import { useRoleNavigation } from '../hooks/useRoleNavigation';

const QUICK_HIGHLIGHTS = [
  { icon: <FiShield />, label: 'Verified Employers' },
  { icon: <FiBriefcase />, label: 'Kitchen & Hotel Roles' },
  { icon: <FiUsers />, label: 'Direct HR Contact' },
];

const Hero = () => {
  const { handleJobseekerCta, handleApplyCta } = useRoleNavigation();

  return (
    <div className="relative overflow-hidden bg-slate-900 pt-16">
      {/* Full-bleed background image */}
      <div className="absolute inset-0">
        <img
          className="h-full w-full object-cover object-center opacity-40"
          src={mainImage}
          alt="Professional kitchen team"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/70 to-slate-900/40" />
      </div>

      {/* Centered Hero Content */}
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center px-4 py-14 text-center sm:px-6 sm:py-20 lg:px-8 lg:py-24">

        {/* Eyebrow badge */}
        <motion.span
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-3.5 inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/20 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-widest text-orange-400 backdrop-blur-sm sm:text-xs"
        >
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-orange-400" />
          Culinary &amp; Hospitality Careers
        </motion.span>

        {/* Headline — "Starts Here" on the next line */}
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="mb-4 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl leading-[1.1]"
        >
          Your Culinary Career
          <span className="mt-1 block text-orange-500">
            <span className="relative inline-block">
              Starts Here
              <svg
                className="absolute -bottom-1.5 left-0 h-2 w-full text-amber-400"
                viewBox="0 0 200 12"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 9C50 3 150 3 198 9"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </span>
        </motion.h1>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mx-auto mb-5 max-w-xl text-sm font-normal leading-relaxed text-slate-300 sm:text-base"
        >
          Connect with hotels, restaurants, and hospitality employers looking
          for culinary talent. Discover chef jobs, internships, and kitchen
          leadership roles — with transparent salaries and direct employer
          contact.
        </motion.p>

        {/* Highlight pills */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.15 }}
          className="mb-6 flex flex-wrap items-center justify-center gap-2"
        >
          {QUICK_HIGHLIGHTS.map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm"
            >
              <span className="text-orange-400">{item.icon}</span>
              {item.label}
            </span>
          ))}
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          className="mb-5 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row"
        >
          <button
            type="button"
            onClick={handleJobseekerCta}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-orange-500/30 transition-all hover:bg-orange-600 active:scale-[0.98] cursor-pointer sm:w-auto"
          >
            <FiSearch size={16} />
            Find Chef Jobs
            <FiArrowRight
              size={15}
              className="transition-transform group-hover:translate-x-1"
            />
          </button>

          <button
            type="button"
            onClick={() => handleApplyCta()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-orange-500 bg-transparent px-6 py-3 text-sm font-extrabold text-white transition-all hover:bg-orange-500 active:scale-[0.98] cursor-pointer sm:w-auto"
          >
            Submit Application
          </button>
        </motion.div>

        {/* Trust row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[11px] font-semibold text-slate-300 sm:text-xs"
        >
          <span className="inline-flex items-center gap-1.5">
            <FiCheckCircle className="text-emerald-400" size={13} />
            Free for Job Seekers
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FiStar className="text-amber-400" size={13} />
            100% Verified Listings
          </span>
        </motion.div>

      </div>
    </div>
  );
};

export default Hero;