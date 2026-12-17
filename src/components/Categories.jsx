import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiCoffee,
  FiAward,
  FiStar,
  FiGlobe,
  FiCompass,
  FiUsers,
  FiAnchor,
  FiBookOpen,
  FiArrowRight,
  FiTrendingUp,
} from 'react-icons/fi';

const categories = [
  {
    icon: <FiStar />,
    name: 'Indian Cuisine',
    roles: ['South Indian', 'North Indian', 'Tandoor', 'Biryani Chef'],
    badge: 'Most Hiring',
    badgeStyle: 'bg-orange-500 text-white',
    accentGradient: 'from-orange-500 via-amber-500 to-orange-400',
    iconBg: 'bg-orange-50 text-orange-600 group-hover:bg-orange-500',
    pillBg: 'bg-orange-50/90 text-orange-950 border-orange-100',
    borderHover: 'hover:border-orange-400',
    glow: 'group-hover:shadow-orange-500/15',
    dot: 'bg-orange-500',
  },
  {
    icon: <FiGlobe />,
    name: 'Continental & Western',
    roles: ['Continental', 'Italian', 'European', 'Western Cuisine'],
    badge: null,
    accentGradient: 'from-blue-600 via-indigo-600 to-blue-500',
    iconBg: 'bg-blue-50 text-blue-600 group-hover:bg-blue-600',
    pillBg: 'bg-blue-50/90 text-blue-950 border-blue-100',
    borderHover: 'hover:border-blue-400',
    glow: 'group-hover:shadow-blue-500/15',
    dot: 'bg-blue-500',
  },
  {
    icon: <FiCompass />,
    name: 'Asian Cuisine',
    roles: ['Chinese', 'Thai', 'Japanese', 'Pan-Asian Chef'],
    badge: null,
    accentGradient: 'from-emerald-500 via-teal-500 to-emerald-400',
    iconBg: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600',
    pillBg: 'bg-emerald-50/90 text-emerald-950 border-emerald-100',
    borderHover: 'hover:border-emerald-400',
    glow: 'group-hover:shadow-emerald-500/15',
    dot: 'bg-emerald-500',
  },
  {
    icon: <FiCoffee />,
    name: 'Pastry & Bakery',
    roles: ['Pastry Chef', 'Baker', 'Chocolatier', 'Confectioner'],
    badge: 'High Demand',
    badgeStyle: 'bg-rose-500 text-white',
    accentGradient: 'from-rose-500 via-pink-500 to-rose-400',
    iconBg: 'bg-rose-50 text-rose-600 group-hover:bg-rose-500',
    pillBg: 'bg-rose-50/90 text-rose-950 border-rose-100',
    borderHover: 'hover:border-rose-400',
    glow: 'group-hover:shadow-rose-500/15',
    dot: 'bg-rose-500',
  },
  {
    icon: <FiAward />,
    name: 'Specialist Chefs',
    roles: ['Chef de Partie', 'Garde Manger', 'Commis Chef'],
    badge: null,
    accentGradient: 'from-violet-600 via-purple-600 to-violet-500',
    iconBg: 'bg-violet-50 text-violet-600 group-hover:bg-violet-600',
    pillBg: 'bg-violet-50/90 text-violet-950 border-violet-100',
    borderHover: 'hover:border-violet-400',
    glow: 'group-hover:shadow-violet-500/15',
    dot: 'bg-violet-500',
  },
  {
    icon: <FiUsers />,
    name: 'Culinary Leadership',
    roles: ['Executive Chef', 'Corporate Chef', 'Kitchen Manager'],
    badge: 'Premium Roles',
    badgeStyle: 'bg-slate-900 text-white',
    accentGradient: 'from-slate-900 via-slate-800 to-orange-500',
    iconBg: 'bg-slate-900 text-orange-400 group-hover:bg-orange-500 group-hover:text-white',
    pillBg: 'bg-slate-100 text-slate-900 border-slate-200',
    borderHover: 'hover:border-slate-900',
    glow: 'group-hover:shadow-slate-900/15',
    dot: 'bg-slate-900',
    featured: true,
  },
  {
    icon: <FiAnchor />,
    name: 'Cruise & International',
    roles: ['Cruise Ship Chef', 'Overseas', 'Resort Opportunities'],
    badge: 'Global',
    badgeStyle: 'bg-sky-500 text-white',
    accentGradient: 'from-sky-500 via-cyan-500 to-sky-400',
    iconBg: 'bg-sky-50 text-sky-600 group-hover:bg-sky-600',
    pillBg: 'bg-sky-50/90 text-sky-950 border-sky-100',
    borderHover: 'hover:border-sky-400',
    glow: 'group-hover:shadow-sky-500/15',
    dot: 'bg-sky-500',
  },
  {
    icon: <FiBookOpen />,
    name: 'Internships & Freshers',
    roles: ['Culinary Intern', 'Apprentice', 'Freshers'],
    badge: 'Entry Level',
    badgeStyle: 'bg-amber-500 text-white',
    accentGradient: 'from-amber-500 via-yellow-500 to-amber-400',
    iconBg: 'bg-amber-50 text-amber-600 group-hover:bg-amber-500',
    pillBg: 'bg-amber-50/90 text-amber-950 border-amber-100',
    borderHover: 'hover:border-amber-400',
    glow: 'group-hover:shadow-amber-500/15',
    dot: 'bg-amber-500',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 26, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
  },
};

const Categories = () => {
  return (
    <section className="relative overflow-hidden py-24 bg-gradient-to-b from-slate-50 via-orange-50/40 to-white border-t border-slate-100">
      {/* Decorative background glows */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-96 w-[42rem] rounded-full bg-orange-200/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-amber-200/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 left-0 h-72 w-72 rounded-full bg-blue-200/20 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: -18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-14"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 mb-4 text-xs font-bold tracking-widest text-orange-700 uppercase bg-orange-100/80 border border-orange-200 rounded-full shadow-xs">
            <FiTrendingUp size={13} />
            Explore Culinary Verticals
          </span>

          <h2 className="text-3xl md:text-4xl lg:text-[42px] font-extrabold text-slate-900 tracking-tight mb-4 leading-tight">
            Browse Culinary{' '}
            <span className="bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 bg-clip-text text-transparent">
              Opportunities
            </span>
          </h2>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Find the perfect kitchen role that matches your expertise. Explore
            opportunities across all cuisines and leadership levels.
          </p>
        </motion.div>

        {/* Category Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.12 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6"
        >
          {categories.map((cat, idx) => (
            <motion.div
              key={idx}
              variants={cardVariants}
              whileHover={{ y: -8 }}
              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
              className="h-full"
            >
              <Link
                to="/jobs"
                className={`group relative flex flex-col justify-between h-full bg-white border-2 rounded-3xl p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05)] transition-all duration-300 hover:shadow-xl ${cat.glow} ${
                  cat.featured
                    ? 'border-slate-900'
                    : 'border-slate-200/80 ' + cat.borderHover
                }`}
              >
                {/* Top animated accent line */}
                <span
                  className={`absolute inset-x-5 top-0 h-[3px] rounded-b-full bg-gradient-to-r ${cat.accentGradient} scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500`}
                />

                {/* Top-right badge */}
                {cat.badge && (
                  <span
                    className={`absolute top-4 right-4 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider shadow-xs ${cat.badgeStyle}`}
                  >
                    {cat.badge}
                  </span>
                )}

                <div>
                  {/* Icon Box */}
                  <div className="mb-5 flex items-center justify-between">
                    <div
                      className={`relative grid h-14 w-14 place-items-center rounded-2xl text-2xl shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3 group-hover:text-white ${cat.iconBg}`}
                    >
                      {cat.icon}
                    </div>
                    <span className="text-xs font-black text-slate-200 group-hover:text-slate-300 transition-colors select-none">
                      0{idx + 1}
                    </span>
                  </div>

                  {/* Category Title */}
                  <h3 className="font-extrabold text-slate-900 text-lg leading-snug mb-3 group-hover:text-orange-600 transition-colors">
                    {cat.name}
                  </h3>

                  {/* Roles pill container */}
                  <div
                    className={`rounded-2xl border px-3.5 py-3 transition-colors ${cat.pillBg}`}
                  >
                    <div className="flex flex-wrap gap-1.5">
                      {cat.roles.map((role, rIdx) => (
                        <span
                          key={rIdx}
                          className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold leading-tight"
                        >
                          <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${cat.dot}`} />
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom CTA row */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold text-slate-700 group-hover:text-orange-600 transition-colors">
                  <span>Explore open roles</span>
                  <span
                    className={`grid h-7 w-7 place-items-center rounded-full bg-slate-100 text-slate-700 transition-all duration-300 group-hover:bg-orange-500 group-hover:text-white group-hover:translate-x-1`}
                  >
                    <FiArrowRight size={14} />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Categories;