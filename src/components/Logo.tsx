type Props = {
  className?: string;
  size?: number | string;
  showWordmark?: boolean;
  showText?: boolean;
  variant?: 'light' | 'dark';
};

export default function Logo({
  className = '',
  size = 36,
  showWordmark = true,
  showText,
  variant = 'dark',
}: Props) {
  const wordmark = showText ?? showWordmark;
  const px = typeof size === 'number' ? size : parseInt(String(size), 10) || 36;
  const ink = variant === 'light' ? '#FBF6EE' : '#14100D';
  const sub = variant === 'light' ? 'rgba(251,246,238,.6)' : '#7A6E64';

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width={px} height={px} viewBox="0 0 100 100" role="img"
        aria-label="Property Hub Uganda" className="shrink-0">
        <rect width="100" height="100" rx="22" fill="#0E4F5C" />
        <path d="M50 22 78 46v32H22V46z" fill="#F2B705" />
        <rect x="42" y="58" width="16" height="20" fill="#E2571F" />
      </svg>
      {wordmark && (
        <span className="text-lg font-extrabold leading-none tracking-tight" style={{ color: ink }}>
          Property<span style={{ color: '#E2571F' }}>Hub</span>
          <span className="block text-[9px] font-bold uppercase tracking-[0.22em]" style={{ color: sub }}>
            Uganda
          </span>
        </span>
      )}
    </span>
  );
}

export { Logo };
