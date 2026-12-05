import { useEffect, useState } from 'react'
import { Save, KeyRound } from 'lucide-react'
import { Input, Select } from '../../components/common/Field'
import { Button } from '../../components/common/Button'
import { useForm } from '../../hooks/useForm'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { rules, friendlyFirebaseError } from '../../utils/validation'
import { updateUserProfile } from '../../services/userService'
import { changePassword } from '../../services/authService'
import { PROVINCES } from '../../utils/constants'

export default function Profile() {
  useDocumentTitle('Profile')
  const { user, profile, profileLoaded } = useAuth()
  const { toast } = useToast()
  const [loaded, setLoaded] = useState(false)
  const form = useForm(
    { name: '', phone: '', line1: '', city: '', province: '', postalCode: '' },
    { name: [rules.required('Enter your name.'), rules.max(80)], phone: [rules.phone()], line1: [rules.max(200)], city: [rules.max(60)], postalCode: [rules.max(10)] },
  )
  const pw = useForm(
    { current: '', next: '', confirm: '' },
    { current: [rules.required('Enter your current password.')], next: [rules.required('Choose a new password.'), rules.min(8)], confirm: [rules.match((v) => v.next, 'Passwords do not match.')] },
  )

  useEffect(() => {
    if (!profileLoaded || loaded) return
    form.reset({
      name: profile?.name || user?.displayName || '',
      phone: profile?.phone || '',
      line1: profile?.address?.line1 || '',
      city: profile?.address?.city || '',
      province: profile?.address?.province || '',
      postalCode: profile?.address?.postalCode || '',
    })
    setLoaded(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileLoaded])

  const save = form.handleSubmit(async (v) => {
    try {
      await updateUserProfile(user.uid, { name: v.name, phone: v.phone, address: { line1: v.line1, city: v.city, province: v.province, postalCode: v.postalCode } }, profile, user.email)
      toast({ title: 'Profile saved' })
    } catch (err) {
      toast({ title: 'Could not save profile', description: friendlyFirebaseError(err), tone: 'error' })
    }
  })

  const savePassword = pw.handleSubmit(async (v) => {
    try {
      await changePassword(v.current, v.next)
      pw.reset()
      toast({ title: 'Password updated' })
    } catch (err) {
      toast({ title: 'Could not change password', description: friendlyFirebaseError(err), tone: 'error' })
    }
  })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="display text-4xl sm:text-5xl">Profile</h1>
        <p className="mt-2 muted">Your details are used to pre-fill checkout.</p>
      </div>
      <form onSubmit={save} noValidate className="card-surface space-y-5 p-6 sm:p-8">
        <h2 className="font-semibold">Personal details</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Full name" required autoComplete="name" {...form.bind('name')} />
          <Input label="Email" value={user?.email || ''} disabled hint="Email cannot be changed here" id="email-readonly" />
          <Input label="Phone" type="tel" autoComplete="tel" {...form.bind('phone')} />
        </div>
        <h2 className="pt-2 font-semibold">Default delivery address</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input className="sm:col-span-2" label="Address" autoComplete="street-address" {...form.bind('line1')} />
          <Input label="City" autoComplete="address-level2" {...form.bind('city')} />
          <Select label="Province" placeholder="Choose province" options={PROVINCES} {...form.bind('province')} />
          <Input label="Postal code" autoComplete="postal-code" {...form.bind('postalCode')} />
        </div>
        <Button type="submit" icon={Save} loading={form.submitting}>Save profile</Button>
      </form>

      <form onSubmit={savePassword} noValidate className="card-surface space-y-5 p-6 sm:p-8">
        <h2 className="font-semibold">Change password</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          <Input label="Current password" type="password" autoComplete="current-password" {...pw.bind('current')} />
          <Input label="New password" type="password" autoComplete="new-password" {...pw.bind('next')} />
          <Input label="Confirm new password" type="password" autoComplete="new-password" {...pw.bind('confirm')} />
        </div>
        <Button type="submit" variant="outline" icon={KeyRound} loading={pw.submitting}>Update password</Button>
      </form>
    </div>
  )
}
