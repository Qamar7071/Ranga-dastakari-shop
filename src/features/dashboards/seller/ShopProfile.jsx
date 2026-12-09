import { useEffect, useState } from 'react'
import { Save, ExternalLink } from 'lucide-react'
import { Input, Textarea } from '../../../components/ui/Field'
import { Button } from '../../../components/ui/Button'
import { Chip } from '../../../components/ui/Chip'
import { Badge } from '../../../components/ui/Badge'
import { Panel } from '../../../components/ui/Panel'
import { PageHeader } from '../../../components/ui/PageHeader'
import { ErrorState, Notice, Skeleton } from '../../../components/ui/Feedback'
import { useAuth } from '../../../context/AuthContext'
import { useCatalog } from '../../../context/CatalogContext'
import { useToast } from '../../../context/ToastContext'
import { useArtistProfile } from '../../../hooks/useArtistProfile'
import { useForm } from '../../../hooks/useForm'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { rules, friendlyFirebaseError } from '../../../utils/validation'
import { createArtistProfile, updateArtistProfile } from '../../../services/artistService'
import { syncSellerName } from '../../../services/productService'
import { uploadImage, deleteFile } from '../../../services/storageService'
import { SELLER_STATUS } from './sellerStatus'
import { ShopImageField } from './ShopImageField'

const MAX_CATEGORIES = 10
const BIO_MAX = 600
const STORY_MAX = 2000

export default function ShopProfile() {
  useDocumentTitle('Shop profile')
  const { user } = useAuth()
  const { categories } = useCatalog()
  const { toast } = useToast()
  const { profile, loading, error } = useArtistProfile(user?.uid)
  const [picked, setPicked] = useState([])
  const [images, setImages] = useState({ avatar: null, banner: null })
  const [busy, setBusy] = useState({ avatar: false, banner: false })
  const [removed, setRemoved] = useState([])
  const form = useForm(
    { displayName: '', city: '', bio: '', story: '' },
    {
      displayName: [rules.required('Enter your shop name.'), rules.min(2), rules.max(60)],
      city: [rules.max(80)],
      bio: [rules.max(BIO_MAX)],
      story: [rules.max(STORY_MAX)],
    },
  )

  // Load the saved profile into the form once it arrives.
  const loadedId = profile?.id
  useEffect(() => {
    if (!profile) return
    form.reset({ displayName: profile.displayName || '', city: profile.city || '', bio: profile.bio || '', story: profile.story || '' })
    setPicked(profile.categories || [])
    setImages({ avatar: profile.avatar || null, banner: profile.banner || null })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadedId])

  const toggle = (slug) =>
    setPicked((p) => (p.includes(slug) ? p.filter((s) => s !== slug) : p.length >= MAX_CATEGORIES ? p : [...p, slug]))

  const upload = async (kind, file) => {
    setBusy((b) => ({ ...b, [kind]: true }))
    try {
      const img = await uploadImage(file, `sellers/${user.uid}/profile/${kind}-${Date.now()}`, { maxSize: kind === 'avatar' ? 400 : 1600 })
      if (images[kind]?.path) setRemoved((r) => [...r, images[kind].path])
      setImages((s) => ({ ...s, [kind]: img }))
    } catch (err) {
      toast({ title: 'Upload failed', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setBusy((b) => ({ ...b, [kind]: false }))
    }
  }
  const clearImage = (kind) => {
    if (images[kind]?.path) setRemoved((r) => [...r, images[kind].path])
    setImages((s) => ({ ...s, [kind]: null }))
  }

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const fields = { ...values, categories: picked, ...images }
      if (profile) {
        await updateArtistProfile(user.uid, fields)
        // Products carry the shop name; keep them in step when it changes.
        if (profile.status === 'approved' && values.displayName.trim() !== profile.displayName) await syncSellerName(user.uid, values.displayName.trim())
      } else {
        await createArtistProfile(user.uid, fields)
      }
      await Promise.all(removed.map(deleteFile))
      setRemoved([])
      toast({ title: profile ? 'Shop profile saved' : 'Application sent', description: profile ? undefined : 'Our team will review your shop.' })
    } catch (err) {
      toast({ title: 'Could not save', description: friendlyFirebaseError(err), tone: 'error' })
    }
  })

  if (loading) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-96 rounded-[var(--radius-card)]" /></div>
  if (error) return <ErrorState message={error} />

  const status = profile ? SELLER_STATUS[profile.status] || SELLER_STATUS.pending : null
  const uploading = busy.avatar || busy.banner

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-3xl">
      <PageHeader
        title="Shop profile"
        description="Buyers see these details on your shop page once our team approves your shop."
        actions={
          <>
            {status && <Badge tone={status.tone} icon={status.icon} className="self-center">{status.label}</Badge>}
            {profile?.status === 'approved' && <Button to={`/artists/${user.uid}`} variant="secondary" size="sm" icon={ExternalLink}>View my shop</Button>}
          </>
        }
      />
      {!profile && <Notice className="mb-6">Only our team can approve a shop. Fill in your details and send your application.</Notice>}

      <div className="space-y-6">
        <Panel title="About your shop">
          <div className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="Shop name" required {...form.bind('displayName')} />
              <Input label="City" placeholder="e.g. Lahore" autoComplete="address-level2" {...form.bind('city')} />
            </div>
            <Textarea label="Short description" rows={3} maxLength={BIO_MAX} placeholder="One or two lines about what you make." hint={`${form.values.bio.length}/${BIO_MAX}`} {...form.bind('bio')} />
            <Textarea label="Your story" rows={6} maxLength={STORY_MAX} placeholder="How you learnt to crochet, what you love making, and how you work with buyers." hint={`${form.values.story.length}/${STORY_MAX}`} {...form.bind('story')} />
          </div>
        </Panel>

        <Panel title="Shop photos">
          <div className="space-y-6">
            <ShopImageField label="Profile photo" shape="avatar" hint="A square photo of you or your logo." image={images.avatar} busy={busy.avatar} onSelect={(f) => upload('avatar', f)} onRemove={() => clearImage('avatar')} />
            <ShopImageField label="Banner" hint="A wide photo of your work, shown at the top of your shop page." image={images.banner} busy={busy.banner} onSelect={(f) => upload('banner', f)} onRemove={() => clearImage('banner')} />
          </div>
        </Panel>

        {categories.length > 0 && (
          <Panel title="What you make" description={`Pick up to ${MAX_CATEGORIES}.`}>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <Chip key={c.id} selected={picked.includes(c.slug)} onClick={() => toggle(c.slug)}>{c.name}</Chip>
              ))}
            </div>
          </Panel>
        )}

        <div className="flex justify-end">
          <Button type="submit" variant="accent" icon={Save} loading={form.submitting} disabled={uploading}>{profile ? 'Save changes' : 'Send application'}</Button>
        </div>
      </div>
    </form>
  )
}
