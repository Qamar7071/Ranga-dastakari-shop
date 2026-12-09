import { forwardRef } from 'react'
import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'

/**
 * primary   chocolate pill, the default action
 * accent    terracotta-dark pill, the one key call to action on a screen
 * secondary white pill with a line border
 * ghost     text only, cream on hover
 * light / outlineLight  for dark backgrounds
 * danger, sage          special cases
 * (outline and dark are older names for secondary and primary)
 */
const VARIANTS = {
  primary: 'bg-chocolate text-ivory hover:bg-chocolate-dark shadow-soft',
  accent: 'bg-terracotta-dark text-white hover:bg-terracotta-deep shadow-soft',
  secondary: 'bg-white text-chocolate border border-line hover:border-chocolate/40 hover:shadow-soft',
  ghost: 'text-chocolate hover:bg-cream',
  light: 'bg-ivory text-chocolate hover:bg-white',
  outlineLight: 'border border-ivory/40 text-ivory hover:bg-ivory/10 hover:border-ivory/70',
  danger: 'bg-danger text-white hover:bg-[#8a2f23]',
  sage: 'bg-sage text-chocolate hover:bg-[#82997d]',
}
VARIANTS.outline = VARIANTS.secondary
VARIANTS.dark = VARIANTS.primary

const SIZES = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-[0.95rem]',
  lg: 'h-12 px-7 text-base',
  icon: 'size-11',
}

export const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', to, href, loading = false, icon: Icon, iconRight: IconRight, className = '', children, disabled, type = 'button', ...rest },
  ref,
) {
  const cls = `inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[background-color,color,box-shadow,border-color,transform] duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size]} ${className}`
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

function CountBadge({ value }) {
  if (!value) return null
  return (
    <span className="absolute -right-0.5 -top-0.5 flex min-w-[1.15rem] items-center justify-center rounded-full bg-terracotta-dark px-1 text-[0.65rem] font-bold leading-[1.15rem] text-white" aria-hidden>
      {value > 99 ? '99+' : value}
    </span>
  )
}

const iconCls = 'relative inline-flex size-10 items-center justify-center rounded-full text-chocolate transition-colors hover:bg-cream'

export function IconButton({ label, icon: Icon, className = '', badge, ...rest }) {
  return (
    <button type="button" aria-label={badge ? `${label}, ${badge}` : label} title={label} className={`${iconCls} ${className}`} {...rest}>
      <Icon className="size-5" aria-hidden />
      <CountBadge value={badge} />
    </button>
  )
}

export function IconLink({ to, label, icon: Icon, badge, className = '' }) {
  return (
    <Link to={to} aria-label={badge ? `${label}, ${badge} items` : label} title={label} className={`${iconCls} ${className}`}>
      <Icon className="size-5" aria-hidden />
      <CountBadge value={badge} />
    </Link>
  )
}
