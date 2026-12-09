import { forwardRef } from 'react'
import { ChevronDown } from 'lucide-react'

export function Field({ label, htmlFor, error, hint, required, children, className = '', aside }) {
  return (
    <div className={className}>
      {label && (
        <div className="mb-1.5 flex items-baseline justify-between gap-2">
          <label htmlFor={htmlFor} className="text-sm font-medium text-chocolate">
            {label}
            {required && <span className="text-terracotta-dark"> *</span>}
          </label>
          {aside}
        </div>
      )}
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="mt-1.5 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

const describedBy = (id, error, hint) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined)

export const Input = forwardRef(function Input({ label, error, hint, required, className = '', id, name, aside, inputClassName = '', ...rest }, ref) {
  const fid = id || name
  return (
    <Field label={label} htmlFor={fid} error={error} hint={hint} required={required} className={className} aside={aside}>
      <input ref={ref} id={fid} name={name} aria-invalid={error ? true : undefined} aria-describedby={describedBy(fid, error, hint)} aria-required={required || undefined} className={`input-base ${inputClassName}`} {...rest} />
    </Field>
  )
})

export const Textarea = forwardRef(function Textarea({ label, error, hint, required, className = '', id, name, rows = 4, aside, ...rest }, ref) {
  const fid = id || name
  return (
    <Field label={label} htmlFor={fid} error={error} hint={hint} required={required} className={className} aside={aside}>
      <textarea ref={ref} id={fid} name={name} rows={rows} aria-invalid={error ? true : undefined} aria-describedby={describedBy(fid, error, hint)} className="input-base resize-y" {...rest} />
    </Field>
  )
})

export const Select = forwardRef(function Select({ label, error, hint, required, className = '', id, name, options = [], placeholder, ...rest }, ref) {
  const fid = id || name
  return (
    <Field label={label} htmlFor={fid} error={error} hint={hint} required={required} className={className}>
      <div className="relative">
        <select ref={ref} id={fid} name={name} aria-invalid={error ? true : undefined} aria-describedby={describedBy(fid, error, hint)} className="input-base appearance-none pr-10" {...rest}>
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((o) => {
            const opt = typeof o === 'string' ? { value: o, label: o } : o
            return (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            )
          })}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
      </div>
    </Field>
  )
})

export function Checkbox({ label, id, name, checked, onChange, error, description, className = '', ...rest }) {
  const fid = id || name
  return (
    <div className={className}>
      <label htmlFor={fid} className="flex cursor-pointer items-start gap-3">
        <input id={fid} name={name} type="checkbox" checked={!!checked} onChange={onChange} className="mt-0.5 size-[1.125rem] shrink-0 cursor-pointer rounded accent-terracotta-dark" aria-invalid={error ? true : undefined} {...rest} />
        <span className="text-sm">
          <span className="font-medium">{label}</span>
          {description && <span className="block text-muted">{description}</span>}
        </span>
      </label>
      {error && <p className="mt-1.5 text-sm text-danger" role="alert">{error}</p>}
    </div>
  )
}

export function Toggle({ label, checked, onChange, id, description }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center justify-between gap-4 py-1">
      <span>
        <span className="text-sm font-medium">{label}</span>
        {description && <span className="block text-xs text-muted">{description}</span>}
      </span>
      <span className="relative inline-flex shrink-0">
        <input id={id} type="checkbox" role="switch" checked={!!checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className="h-6 w-11 rounded-full bg-line transition-colors peer-checked:bg-terracotta-dark peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-terracotta-dark" />
        <span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  )
}

/** A group of radio options. options: [{ value, label, description }] */
export function RadioGroup({ label, name, value, onChange, options = [], error, className = '', columns = 1 }) {
  return (
    <fieldset className={className}>
      {label && <legend className="mb-2 text-sm font-medium text-chocolate">{label}</legend>}
      <div className={`grid gap-2 ${columns === 2 ? 'sm:grid-cols-2' : ''}`}>
        {options.map((o) => (
          <Radio key={o.value} name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} label={o.label} description={o.description} icon={o.icon} />
        ))}
      </div>
      {error && <p className="mt-1.5 text-sm text-danger" role="alert">{error}</p>}
    </fieldset>
  )
}

/** One radio option drawn as a selectable card. */
export function Radio({ name, value, checked, onChange, label, description, icon: Icon }) {
  const id = `${name}-${value}`
  return (
    <label htmlFor={id} className={`flex cursor-pointer items-start gap-3 rounded-[var(--radius-input)] border bg-white p-3.5 transition-colors ${checked ? 'border-terracotta-dark ring-2 ring-terracotta/20' : 'border-line hover:border-[#D8CBB6]'}`}>
      <input id={id} type="radio" name={name} value={value} checked={checked} onChange={onChange} className="mt-1 size-4 shrink-0 accent-terracotta-dark" />
      {Icon && <Icon className="mt-0.5 size-5 shrink-0 text-terracotta" aria-hidden />}
      <span className="text-sm">
        <span className="block font-semibold">{label}</span>
        {description && <span className="block text-muted">{description}</span>}
      </span>
    </label>
  )
}
