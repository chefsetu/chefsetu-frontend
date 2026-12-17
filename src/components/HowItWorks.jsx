import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiSearch,
  FiFileText,
  FiSend,
  FiUserCheck,
  FiArrowRight,
  FiChevronRight,
  FiClock,
  FiCheckCircle,
} from 'react-icons/fi';

const steps = [
  {
    num: '01',
    icon: <FiSearch />,
    title: 'Explore Jobs',
    desc: 'Find opportunities matching your skills and experience.',
    badge: 'Search & Filter',
    meta: 'Cuisine • City • Role',
  },
  {
    num: '02',
    icon: <FiFileText />,
    title: 'Choose an Opportunity',
    desc: 'Review job title, salary, location and requirements.',
    badge: 'Clear Details',
    meta: 'Salary • Shift • Perks',
  },
  {
    num: '03',
    icon: <FiSend />,
    title: 'Apply',
    desc: 'Click Apply Now and complete the simple application form.',
    badge: '1-Click Apply',
    meta: 'Resume shared directly',
  },
  {
    num: '04',
    icon: <FiUserCheck />,
    title: 'Get Connected',
    desc: 'Our team reviews your application and contacts you regarding relevant roles.',
    badge: 'Verified Connect',
    meta: 'Direct Employer Contact',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 26, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

const HowItWorks = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-orange-50/30 py-24 border-t border-slate-100">
      {/* Soft background glows */}
      <div className="pointer-events-none absolute -top-20 left-1/4 h-72 w-72 rounded-full bg-orange-200/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-amber-200/25 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-100/80 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-widest text-orange-700">
            <FiClock size={12} />
            Simple 4-Step Process
          </span>

          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] leading-tight">
            How It{' '}
            <span className="bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 bg-clip-text text-transparent">
              Works
            </span>
          </h2>

          <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
            Your journey to a new career in 4 simple steps. We make the
            application process fast and seamless.
          </p>
        </motion.div>

        {/* Steps Container */}
        <div className="relative">
          {/* Desktop connecting progress rail behind cards */}
          <div className="pointer-events-none absolute left-[12%] right-[12%] top-[52px] hidden h-1 rounded-full bg-gradient-to-r from-orange-200 via-orange-400 to-amber-400 opacity-60 lg:block" />

          {/* Steps Grid */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="relative z-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-6"
          >
            {steps.map((step, idx) => (
              <motion.div
                key={step.num}
                variants={cardVariants}
                whileHover={{ y: -8 }}
                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                className="group relative flex flex-col justify-between rounded-3xl border-2 border-slate-200/80 bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition-all duration-300 hover:border-orange-400 hover:shadow-xl hover:shadow-orange-500/10"
              >
                {/* Top gradient accent bar on hover */}
                <span className="absolute inset-x-6 top-0 h-[3px] origin-left scale-x-0 rounded-b-full bg-gradient-to-r from-orange-500 via-amber-500 to-orange-400 transition-transform duration-500 group-hover:scale-x-100" />

                <div>
                  {/* Top row: Icon badge + Step number */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-orange-50 text-2xl text-orange-600 shadow-xs transition-all duration-300 group-hover:scale-110 group-hover:bg-orange-500 group-hover:text-white">
                      {step.icon}
                    </div>

                    <span className="text-3xl font-black tracking-tight text-slate-200 transition-colors duration-300 group-hover:text-orange-200 select-none">
                      {step.num}
                    </span>
                  </div>

                  {/* Micro badge */}
                  <div className="mt-5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-100 bg-orange-50/80 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-orange-700">
                      <FiCheckCircle size={11} />
                      {step.badge}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="mt-3 text-lg font-extrabold text-slate-900 transition-colors group-hover:text-orange-600">
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {step.desc}
                  </p>
                </div>

                {/* Bottom meta footer */}
                <div className="mt-5 border-t border-slate-100 pt-3.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {step.meta}
                  </span>
                </div>

                {/* Desktop chevron connector between cards */}
                {idx < steps.length - 1 && (
                  <div className="pointer-events-none absolute -right-5 top-1/2 z-20 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-orange-200 bg-white text-orange-500 shadow-sm lg:flex">
                    <FiChevronRight size={16} strokeWidth={2.5} />
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Bottom CTA Strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.45, delay: 0.15 }}
          className="mt-12 flex flex-col items-center justify-between gap-4 rounded-2xl border border-orange-200/80 bg-gradient-to-r from-orange-50 via-amber-50/70 to-white px-6 py-5 sm:flex-row"
        >
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="hidden h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-500 text-white shadow-sm sm:grid">
              <FiSend size={18} />
            </div>
            <div>
              <p className="text-sm font-extrabold text-slate-900">
                Ready to take the next step in your culinary career?
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Browse verified kitchen, hotel, and restaurant openings today.
              </p>
            </div>
          </div>

          <Link
            to="/jobs"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-2.5 text-xs font-extrabold text-white shadow-md shadow-orange-500/25 transition hover:bg-orange-600 active:scale-[0.98]"
          >
            Find Jobs Now
            <FiArrowRight size={15} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;