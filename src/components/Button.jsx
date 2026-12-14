import { Link } from 'react-router-dom';

const VARIANTS = {
  primary:
    'bg-electric-600 text-white hover:bg-electric-700 shadow-sm shadow-electric-600/20 focus-visible:ring-electric-500',
  navy:
    'bg-navy-900 text-white hover:bg-navy-800 shadow-sm focus-visible:ring-navy-700',
  outline:
    'border border-slate-300 bg-white text-navy-900 hover:border-electric-600 hover:text-electric-600 focus-visible:ring-electric-500',
  outlineLight:
    'border border-white/25 bg-white/5 text-white hover:bg-white/10 hover:border-white/40 focus-visible:ring-white',
  ghost:
    'text-slate-700 hover:bg-slate-100 hover:text-navy-900 focus-visible:ring-electric-500',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs font-semibold rounded-lg',
  md: 'px-5 py-2.5 text-sm font-semibold rounded-xl',
  lg: 'px-6 py-3.5 text-sm sm:text-base font-semibold rounded-xl',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  className = '',
  type = 'button',
  ...props
}) {
  const classes = `inline-flex items-center justify-center gap-2 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
