import React, { useRef, useState } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'pill' | 'icon';

interface BaseProps {
  variant?: Variant;
  magnetic?: boolean;
  className?: string;
  children: React.ReactNode;
}

type ButtonProps = BaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type AnchorProps = BaseProps &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

export type TactileButtonProps = ButtonProps | AnchorProps;

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    'tactile-btn-primary bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#10B981] text-white font-semibold shadow-[0_10px_28px_-10px_rgba(2,132,199,0.65)] hover:shadow-[0_16px_34px_-10px_rgba(16,185,129,0.6)] dark:from-[#10B981] dark:via-[#22C55E] dark:to-[#38BDF8] dark:text-[#04101E]',
  secondary:
    'tactile-btn-secondary bg-[var(--paper-card)] text-[var(--ink-primary)] border border-[var(--paper-border-strong)] font-semibold shadow-[0_6px_18px_-10px_rgba(15,23,42,0.18)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]',
  ghost:
    'bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--paper-tint)] hover:text-[var(--ink-primary)] font-medium',
  pill:
    'bg-[var(--paper-card)] text-[var(--ink-secondary)] border border-[var(--paper-border)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] font-medium',
  icon:
    'bg-[var(--paper-card)] text-[var(--ink-primary)] border border-[var(--paper-border)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] shadow-sm',
};

export function TactileButton(props: TactileButtonProps) {
  const {
    variant = 'primary',
    magnetic = true,
    className = '',
    children,
    ...rest
  } = props;

  const ref = useRef<HTMLElement>(null);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const rippleCounter = useRef(0);

  const spawnRipple = (e: React.MouseEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.9;
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    const id = ++rippleCounter.current;
    setRipples((prev) => [...prev, { id, x, y, size }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 620);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!magnetic || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setOffset({ x: dx * 3.5, y: dy * 2.5 });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const sharedClasses = `tactile-btn relative inline-flex items-center justify-center gap-2 overflow-hidden select-none cursor-pointer transition-[transform,box-shadow,border-color,background-color,color] duration-200 active:scale-[0.96] ${VARIANT_CLASSES[variant]} ${className}`;

  const style: React.CSSProperties =
    offset.x !== 0 || offset.y !== 0
      ? { transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }
      : {};

  const innerContent = (
    <>
      {/* Diagonal specular sweep on hover */}
      <span aria-hidden="true" className="tactile-sheen pointer-events-none" />
      {/* Click-origin radial ripples */}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="tactile-ripple pointer-events-none"
          style={{
            left: `${r.x}px`,
            top: `${r.y}px`,
            width: `${r.size}px`,
            height: `${r.size}px`,
          }}
        />
      ))}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </>
  );

  if ('href' in props && props.href) {
    const anchorProps = rest as React.AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={props.href}
        style={style}
        className={sharedClasses}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onMouseDown={spawnRipple}
        {...anchorProps}
      >
        {innerContent}
      </a>
    );
  }

  const buttonProps = rest as React.ButtonHTMLAttributes<HTMLButtonElement>;
  const isDisabled = Boolean(buttonProps.disabled);
  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={buttonProps.type ?? 'button'}
      style={isDisabled ? undefined : style}
      className={sharedClasses}
      onMouseMove={isDisabled ? undefined : handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseDown={(e) => {
        if (!isDisabled) spawnRipple(e);
        buttonProps.onMouseDown?.(e);
      }}
      {...buttonProps}
    >
      {innerContent}
    </button>
  );
}
