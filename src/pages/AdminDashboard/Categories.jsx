import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { AdminHeader, Table } from '../../components/admin/AdminUI'
import { Button } from '../../components/ui/Button'
import { Input, Toggle } from '../../components/ui/Field'
import { Modal, ConfirmDialog } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'
import { YarnMark } from '../../components/brand/Logo'
import { ImageUploader } from '../../components/ui/ImageUploader'
import { PageLoader, ErrorState, EmptyState } from '../../components/ui/Feedback'
import { useAsync } from '../../hooks/useAsync'
import { useCatalog } from '../../context/CatalogContext'
import { useToast } from '../../context/ToastContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { listCategories, saveCategory, deleteCategory } from '../../services/categoryService'
import { adminListProducts } from '../../services/productService'
import { uploadImage, deleteFile } from '../../services/storageService'
import { slugify } from '../../utils/slug'
import { friendlyFirebaseError } from '../../utils/validation'

const load = async () => {
  const [categories, products] = await Promise.all([listCategories({ activeOnly: false }), adminListProducts()])
  const counts = products.reduce((m, p) => ({ ...m, [p.categoryId]: (m[p.categoryId] || 0) + 1 }), {})
  return { categories, counts }
}

function CategoryForm({ open, onClose, initial, existing, onSaved }) {
  const { toast } = useToast()
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(initial.image || '')
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    const slug = slugify(form.slug || form.name)
    if (!form.name.trim()) errs.name = 'Name is required.'
    if (!slug) errs.slug = 'Slug is required.'
    else if (existing.some((c) => c.slug === slug && c.id !== initial.id)) errs.slug = 'Another category uses this slug.'
    if (!(Number.isInteger(Number(form.order)) && Number(form.order) >= 0)) errs.order = 'Use a whole number (0 shows first).'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setSaving(true)
    try {
      let image = preview && !file ? initial.image || '' : ''
      let imagePath = image ? initial.imagePath || '' : ''
      if (file) {
        const up = await uploadImage(file, `categories/${slug}-${Date.now()}`, { maxSize: 1400 })
        image = up.url
        imagePath = up.path
      }
      await saveCategory(initial.id, { name: form.name.trim(), slug, order: Number(form.order), active: !!form.active, image, imagePath })
      if (initial.imagePath && initial.imagePath !== imagePath) deleteFile(initial.imagePath).catch(() => {})
      toast({ title: initial.id ? 'Category saved' : 'Category created', description: form.name })
      onSaved()
    } catch (err) {
      toast({ title: 'Could not save category', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={initial.id ? 'Edit category' : 'New category'} footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" form="category-form" loading={saving}>Save</Button></>}>
      <form id="category-form" onSubmit={submit} noValidate className="space-y-5">
        <Input id="cat-name" label="Name" required value={form.name} error={errors.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: initial.id ? form.slug : slugify(e.target.value) })} />
        <Input id="cat-slug" label="URL slug" required value={form.slug} error={errors.slug} hint={`/shop?category=${slugify(form.slug) || '…'}`} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
        <Input id="cat-order" type="number" min="0" label="Display order" value={form.order} error={errors.order} onChange={(e) => setForm({ ...form, order: e.target.value })} />
        <ImageUploader
          id="cat-image"
          label="Cover image"
          hint="Shown on the home page and in the shop. Square or portrait works best."
          preview={preview}
          maxMB={5}
          onSelect={(f) => { setFile(f); setPreview(URL.createObjectURL(f)) }}
          onRemove={() => { setFile(null); setPreview('') }}
        />
        <Toggle id="cat-active" label="Visible on the site" checked={form.active} onChange={(v) => setForm({ ...form, active: v })} />
      </form>
    </Modal>
  )
}

export default function Categories() {
  useDocumentTitle('Categories')
  const { data, loading, error, reload } = useAsync(load, [])
  const catalog = useCatalog()
  const { toast } = useToast()
  const [editing, setEditing] = useState(null)
  const [toDelete, setToDelete] = useState(null)
  const [busy, setBusy] = useState(false)

  if (loading) return <PageLoader />
  if (error) return <ErrorState message={error} onRetry={reload} />
  const { categories, counts } = data

  const remove = async () => {
    setBusy(true)
    try {
      await deleteCategory(toDelete.id)
      if (toDelete.imagePath) deleteFile(toDelete.imagePath).catch(() => {})
      toast({ title: 'Category deleted' })
      setToDelete(null)
      reload()
      catalog.reload()
    } catch (err) {
      toast({ title: 'Could not delete', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const blank = { id: null, name: '', slug: '', order: categories.length, active: true, image: '', imagePath: '' }

  return (
    <div>
      <AdminHeader title="Categories" description="Group your products. A category can only be deleted once no product uses it." actions={<Button size="sm" icon={Plus} onClick={() => setEditing(blank)}>New category</Button>} />
      <Table head={['Category', 'Slug', 'Products', 'Order', 'Status', '']} empty={!categories.length && <EmptyState className="m-4 border-0" title="No categories yet" description="Create one to start adding products." />}>
        {categories.map((c) => (
          <tr key={c.id} className="hover:bg-cream/60">
            <td className="px-4 py-3">
              <div className="flex items-center gap-3">
                {c.image
                  ? <img src={c.image} alt="" className="size-12 rounded-xl object-cover" />
                  : <span className="flex size-12 items-center justify-center rounded-xl bg-cream"><YarnMark className="size-6 opacity-60" /></span>}
                <span className="font-semibold">{c.name}</span>
                {c.isDemo && <Badge tone="muted">Sample</Badge>}
              </div>
            </td>
            <td className="px-4 py-3 muted">{c.slug}</td>
            <td className="px-4 py-3">{counts[c.id] || 0}</td>
            <td className="px-4 py-3">{c.order ?? 0}</td>
            <td className="px-4 py-3"><Badge tone={c.active ? 'sage' : 'muted'}>{c.active ? 'Visible' : 'Hidden'}</Badge></td>
            <td className="px-4 py-3">
              <div className="flex justify-end gap-1">
                <button type="button" onClick={() => setEditing({ ...blank, ...c })} className="rounded-full p-2 hover:bg-cream" aria-label={`Edit ${c.name}`}><Pencil className="size-4" /></button>
                <button type="button"
                  onClick={() => (counts[c.id] ? toast({ title: 'Category in use', description: `Move or delete its ${counts[c.id]} product(s) first.`, tone: 'error' }) : setToDelete(c))}
                  className="rounded-full p-2 text-danger hover:bg-[#F6DCD6]"
                  aria-label={`Delete ${c.name}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </Table>
      {editing && <CategoryForm key={editing.id || 'new'} open onClose={() => setEditing(null)} initial={editing} existing={categories} onSaved={() => { setEditing(null); reload(); catalog.reload() }} />}
      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={remove} loading={busy} title="Delete category?" message={`“${toDelete?.name}” will be removed.`} confirmLabel="Delete" />
    </div>
  )
}
