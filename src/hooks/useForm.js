import { useCallback, useState } from 'react'
import { validate, hasErrors } from '../utils/validation'

/**
 * Small form helper: values, per-field errors (after blur or submit) and a
 * submit handler that validates against a schema before calling onValid.
 */
export function useForm(initialValues, schema = {}) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const setValue = useCallback(
    (name, value) => {
      setValues((v) => {
        const next = { ...v, [name]: value }
        if (touched[name] && schema[name]) {
          const e = validate(next, { [name]: schema[name] })
          setErrors((old) => ({ ...old, [name]: e[name] }))
        }
        return next
      })
    },
    [schema, touched],
  )

  const bind = (name) => ({
    name,
    id: name,
    value: values[name] ?? '',
    error: touched[name] ? errors[name] : undefined,
    onChange: (e) => setValue(name, e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e),
    onBlur: () => {
      setTouched((t) => ({ ...t, [name]: true }))
      if (schema[name]) {
        const e = validate(values, { [name]: schema[name] })
        setErrors((old) => ({ ...old, [name]: e[name] }))
      }
    },
  })

  const handleSubmit = (onValid) => async (e) => {
    e?.preventDefault?.()
    const errs = validate(values, schema)
    setErrors(errs)
    setTouched(Object.fromEntries(Object.keys(schema).map((k) => [k, true])))
    if (hasErrors(errs)) {
      const first = Object.keys(errs).find((k) => errs[k])
      document.getElementById(first)?.focus()
      return
    }
    setSubmitting(true)
    try {
      await onValid(values)
    } finally {
      setSubmitting(false)
    }
  }

  const reset = (next = initialValues) => {
    setValues(next)
    setErrors({})
    setTouched({})
  }

  return { values, setValues, setValue, errors, bind, handleSubmit, submitting, reset }
}
