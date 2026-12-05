import { forwardRef } from 'react'
import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'

const VARIANTS = {
  primary: 'bg-ink text-cream hover:bg-ink-dark shadow-[0_8px_24px_-12px_color-mix(in_srgb,var(--color-ink)_70%,transparent)]',
  secondary: 'bg-terracotta-dark text-white hover:bg-[#87503a]',
  outline: 'border border-ink text-ink hover:bg-ink hover:text-cream',
  ghost: 'text-ink hover:bg-beige',
  light: 'bg-cream text-ink hover:bg-white',
  outlineLight: 'border border-cream/80 text-cream hover:bg-cream hover:text-ink',
  danger: 'bg-danger text-white hover:bg-[#8a2f23]',
  sage: 'bg-sage text-ink hover:bg-[#98a184]',
}

const SIZES = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-6 text-[0.95rem]',
  lg: 'h-14 px-8 text-base',
  icon: 'size-11',
}

export const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', to, href, loading = false, icon: Icon, iconRight: IconRight, className = '', children, disabled, type = 'button', ...rest },
  ref,
) {
  const cls = `inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold tracking-wide whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-300 ease-[var(--ease-expo)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`
  const content = (
    <>
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : Icon ? <Icon className="size-[1.1em]" aria-hidden /> : null}
      {children}
      {IconRight && !loading ? <IconRight className="size-[1.1em]" aria-hidden /> : null}
    </>
  )
  if (to) return <Link ref={ref} to={to} className={cls} {...rest}>{content}</Link>
  if (href) return <a ref={ref} href={href} className={cls} target="_blank" rel="noopener noreferrer" {...rest}>{content}</a>
  return (
    <button ref={ref} type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  )
})

export function IconButton({ label, icon: Icon, className = '', badge, ...rest }) {
  return (
    <button type="button" aria-label={label} title={label} className={`relative inline-flex size-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-beige ${className}`} {...rest}>
      <Icon className="size-5" aria-hidden />
      {badge ? (
        <span className="absolute -right-0.5 -top-0.5 flex min-w-[1.15rem] items-center justify-center rounded-full bg-terracotta-dark px-1 text-[0.65rem] font-bold leading-[1.15rem] text-white">
          {badge > 99 ? '99+' : badge}
        </span>
      ) : null}
    </button>
  )
}

export function IconLink({ to, label, icon: Icon, badge, className = '' }) {
  return (
    <Link to={to} aria-label={badge ? `${label}, ${badge} items` : label} title={label} className={`relative inline-flex size-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-beige ${className}`}>
      <Icon className="size-5" aria-hidden />
      {badge ? (
        <span className="absolute -right-0.5 -top-0.5 flex min-w-[1.15rem] items-center justify-center rounded-full bg-terracotta-dark px-1 text-[0.65rem] font-bold leading-[1.15rem] text-white" aria-hidden>
          {badge > 99 ? '99+' : badge}
        </span>
      ) : null}
    </Link>
  )
}
