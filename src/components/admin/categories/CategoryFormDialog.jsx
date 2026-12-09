import { useId, useState } from 'react'
import { createCategory, updateCategory } from '@/adminApi.js'
import { ErrorNotice } from '@/ApiUi.jsx'
import { useCopy } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input, Label } from '@/components/ui/input'
import { categoryImage } from '@/media.js'
import { useAdminAction } from '../shared/useAdminAction.js'

const NAME_MIN = 2
const NAME_MAX = 100
const BUILT_IN_PHOTOS = ['/home-interior.webp', '/home-repair.webp', '/home-cleaning.webp', '/home-plumbing.webp']

function validPhoto(value) {
  if (!value || BUILT_IN_PHOTOS.includes(value)) return true
  try {
    const url = new URL(value)
    return /^https:\/\//i.test(value) && Boolean(url.hostname) && !url.username && !url.password
  } catch {
    return false
  }
}

export default function CategoryFormDialog({ category, onClose, onSaved }) {
  const copy = useCopy()
  const nameId = useId()
  const imageId = useId()
  const action = useAdminAction()
  const savedImage = category?.image_url || ''
  const [name, setName] = useState(category?.service_name || '')
  const [image, setImage] = useState(savedImage)
  const [failedImage, setFailedImage] = useState('')
  const trimmed = name.trim()
  const imageUrl = image.trim()
  const invalidName = trimmed.length < NAME_MIN || !/[a-z0-9]/i.test(trimmed)
  const invalidImage = !validPhoto(imageUrl)
  const preview = !invalidImage && (imageUrl || (category && categoryImage(category)))
  const changes = {}
  if (category && trimmed !== category.service_name) changes.service_name = trimmed
  if (category && imageUrl !== savedImage) changes.image_url = imageUrl
  const unchanged = Boolean(category) && !Object.keys(changes).length
  const submit = async (event) => {
    event.preventDefault()
    if (invalidName || invalidImage || unchanged || action.busy) return
    const done = await action.run(
      () => (category ? updateCategory(category.id, changes) : createCategory(trimmed, imageUrl || undefined)),
      category ? copy('Category updated.', 'زمرہ اپ ڈیٹ ہو گیا۔') : copy('Category created.', 'زمرہ بن گیا۔')
    )
    if (done) onSaved()
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !action.busy && onClose()}>
      <DialogContent closeLabel={copy('Close dialog', 'ڈائیلاگ بند کریں')}>
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>
              {category ? copy('Edit category', 'زمرہ تبدیل کریں') : copy('Add service category', 'نیا سروس زمرہ')}
            </DialogTitle>
            <DialogDescription>
              {copy('Customers and workers see this category in Services.', 'کسٹمرز اور ورکرز یہ زمرہ سروسز میں دیکھتے ہیں۔')}
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <div className="grid gap-1.5">
              <Label htmlFor={nameId}>{copy('Category name', 'زمرے کا نام')} *</Label>
              <Input
                id={nameId}
                autoFocus
                required
                value={name}
                minLength={NAME_MIN}
                maxLength={NAME_MAX}
                placeholder={copy('e.g. AC Repair', 'مثلاً اے سی مرمت')}
                disabled={action.busy}
                aria-invalid={Boolean(trimmed) && invalidName}
                onChange={(event) => setName(event.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                {category
                  ? copy(`Key: ${category.service_key}`, `کی: ${category.service_key}`)
                  : copy('Use English letters or numbers so a key can be generated.', 'انگریزی حروف یا اعداد استعمال کریں تاکہ کی بن سکے۔')}
              </p>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={imageId}>{copy('Category image URL', 'زمرے کی تصویر کا لنک')}</Label>
              <Input
                id={imageId}
                inputMode="url"
                dir="ltr"
                maxLength={1200}
                placeholder="https://example.com/photo.webp"
                disabled={action.busy}
                value={image}
                aria-invalid={invalidImage}
                aria-describedby={`${imageId}-hint`}
                onChange={(event) => { setImage(event.target.value); setFailedImage('') }}
              />
              <p id={`${imageId}-hint`} className="text-xs text-muted-foreground">
                {invalidImage
                  ? copy('Enter a valid HTTPS image link.', 'درست HTTPS تصویری لنک درج کریں۔')
                  : copy('Optional. Leave blank to use the default category artwork.', 'اختیاری۔ اصل تصویر استعمال کرنے کے لیے خالی چھوڑ دیں۔')}
              </p>
              {preview && (failedImage === preview
                ? <p role="status" className="text-sm text-muted-foreground">{copy('Preview could not load. Check the image link.', 'تصویر لوڈ نہیں ہوئی۔ لنک چیک کریں۔')}</p>
                : <img className="h-24 w-full rounded-lg border object-cover" src={preview} alt={copy('Category image preview', 'زمرے کی تصویر کا پیش منظر')} referrerPolicy="no-referrer" onError={() => setFailedImage(preview)} />)}
            </div>
            <ErrorNotice error={action.error} />
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" disabled={action.busy} onClick={onClose}>
              {copy('Cancel', 'منسوخ کریں')}
            </Button>
            <Button type="submit" busy={action.busy} disabled={invalidName || invalidImage || unchanged}>
              {category ? copy('Save changes', 'تبدیلیاں محفوظ کریں') : copy('Create category', 'زمرہ بنائیں')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
