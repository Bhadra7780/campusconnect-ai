export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  dark = false,
}) {
  const alignment = align === 'left' ? 'text-left' : 'mx-auto text-center max-w-2xl';

  return (
    <div className={alignment}>
      {eyebrow && (
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
            dark
              ? 'border border-electric-400/30 bg-electric-500/15 text-electric-400'
              : 'bg-electric-50 text-electric-700'
          }`}
        >
          {eyebrow}
        </span>
      )}
      <h2
        className={`mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl ${
          dark ? 'text-white' : 'text-navy-900'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-3.5 text-base leading-relaxed sm:text-lg ${
            dark ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
