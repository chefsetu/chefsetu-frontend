import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiCheckCircle,
  FiTrendingUp,
  FiMap,
  FiBriefcase,
  FiTarget,
  FiZap,
  FiArrowRight,
  FiCheck,
  FiUsers,
  FiLayers,
} from 'react-icons/fi';

const reasons = [
  {
    num: '01',
    icon: <FiCheckCircle />,
    title: 'Quality Opportunities',
    desc: 'Discover genuine career opportunities shared through ChefSetu — verified properties, real roles, and transparent expectations.',
    tag: '100% Verified',
    tagClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    num: '02',
    icon: <FiBriefcase />,
    title: 'Multiple Roles',
    desc: 'Explore opportunities across kitchens, hotels, restaurants and hospitality — from Commis to Executive Chef.',
    tag: 'All Levels',
    tagClass: 'bg-orange-50 text-orange-700 border-orange-200',
  },
  {
    num: '03',
    icon: <FiZap />,
    title: 'Easy Application',
    desc: 'Apply quickly through our simple application process with direct resume sharing to hiring managers.',
    tag: '1-Click Apply',
    tagClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    num: '04',
    icon: <FiTarget />,
    title: 'Career Guidance',
    desc: 'Get connected with opportunities suited to your experience, cuisine specialties, and skills.',
    tag: 'Skill Matched',
    tagClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  {
    num: '05',
    icon: <FiMap />,
    title: 'Multiple Locations',
    desc: 'Explore job opportunities across different cities, resorts, and international destinations.',
    tag: 'Pan-India & Global',
    tagClass: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  {
    num: '06',
    icon: <FiTrendingUp />,
    title: 'Career Growth',
    desc: 'Find opportunities that help you step up into senior culinary leadership and higher compensation.',
    tag: 'Leadership Track',
    tagClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
];

const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const rowVariants = {
  hidden: { opacity: 0, x: 24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
  },
};

const WhyChefSetu = () => {
  return (
    <section id="why-us" className="relative overflow-hidden bg-white py-24">
      {/* Subtle light background dot pattern + soft orange glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(rgba(148, 163, 184, 0.18) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="pointer-events-none absolute -top-20 right-0 h-96 w-96 rounded-full bg-orange-100/60 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 left-0 h-80 w-80 rounded-full bg-amber-100/50 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* ================= LEFT STICKY COLUMN ================= */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-widest text-orange-700">
              <FiLayers size={12} />
              Why Choose ChefSetu
            </span>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl leading-tight">
              The smarter way to build your{' '}
              <span className="bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 bg-clip-text text-transparent">
                hospitality career
              </span>
            </h2>

            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              We connect culinary professionals with verified hotels,
              restaurants, and resorts — offering clarity, direct contact, and
              real growth paths.
            </p>

            {/* Brigade Progression Visual */}
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Your Growth Path
                </span>
                <span className="text-[11px] font-bold text-orange-600">
                  Every Level Supported
                </span>
              </div>

              <div className="space-y-2.5">
                {[
                  { role: 'Commis / Apprentice', level: 'Entry', pct: 'w-1/4' },
                  { role: 'CDP / DCDP', level: 'Mid', pct: 'w-2/4' },
                  { role: 'Sous Chef', level: 'Senior', pct: 'w-3/4' },
                  { role: 'Executive Chef', level: 'Leadership', pct: 'w-full' },
                ].map((step, i) => (
                  <div key={step.role} className="group">
                    <div className="flex items-center justify-between text-xs font-bold mb-1">
                      <span className="text-slate-700">{step.role}</span>
                      <span className="text-slate-400">{step.level}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          i === 3
                            ? 'bg-gradient-to-r from-orange-500 to-amber-500'
                            : 'bg-slate-300'
                        } ${step.pct}`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                  <FiUsers size={14} className="text-orange-500" />
                  Verified Hotels &amp; Restaurants
                </div>
                <Link
                  to="/jobs"
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-orange-600 hover:text-orange-700"
                >
                  View Openings <FiArrowRight size={13} />
                </Link>
              </div>
            </div>
          </motion.div>

          {/* ================= RIGHT CONNECTED LIST COLUMN ================= */}
          <motion.div
            variants={listVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="relative lg:col-span-7"
          >
            {/* Vertical connecting spine on desktop */}
            <div className="pointer-events-none absolute left-[27px] top-6 bottom-6 hidden w-px bg-gradient-to-b from-orange-200 via-slate-200 to-transparent sm:block" />

            <div className="space-y-4">
              {reasons.map((item, idx) => (
                <motion.div
                  key={idx}
                  variants={rowVariants}
                  whileHover={{ x: 6 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  className="group relative flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 rounded-2xl border border-slate-200/80 bg-white/95 p-5 sm:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all duration-300 hover:border-orange-300 hover:bg-orange-50/30 hover:shadow-lg hover:shadow-orange-500/10"
                >
                  {/* Number + Icon Node */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="relative z-10 grid h-14 w-14 place-items-center rounded-2xl border-2 border-slate-100 bg-white text-xl text-slate-700 shadow-sm transition-all duration-300 group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                      {item.icon}
                    </div>
                    <span className="text-sm font-black tracking-wider text-slate-300 group-hover:text-orange-400 sm:hidden">
                      {item.num}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="hidden sm:inline-block text-xs font-black tracking-widest text-slate-300 group-hover:text-orange-500">
                          {item.num}
                        </span>
                        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 transition-colors group-hover:text-orange-600">
                          {item.title}
                        </h3>
                      </div>

                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${item.tagClass}`}
                      >
                        {item.tag}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  {/* Hover Arrow */}
                  <div className="hidden sm:grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-400 transition-all duration-300 group-hover:bg-orange-500 group-hover:text-white group-hover:translate-x-1">
                    <FiCheck size={14} />
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default WhyChefSetu;