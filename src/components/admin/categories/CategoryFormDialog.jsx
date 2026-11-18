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
import { useAdminAction } from '../shared/useAdminAction.js'

const NAME_MIN = 2
const NAME_MAX = 100

export default function CategoryFormDialog({ category, onClose, onSaved }) {
  const copy = useCopy()
  const nameId = useId()
  const action = useAdminAction()
  const [name, setName] = useState(category?.service_name || '')
  const trimmed = name.trim()
  const invalid = trimmed.length < NAME_MIN || !/[a-z0-9]/i.test(trimmed)
  const unchanged = Boolean(category) && trimmed === category.service_name
  const submit = async (event) => {
    event.preventDefault()
    if (invalid || unchanged) return
    const done = await action.run(
      () => (category ? updateCategory(category.id, { service_name: trimmed }) : createCategory(trimmed)),
      category ? copy('Category renamed.', 'زمرے کا نام تبدیل ہو گیا۔') : copy('Category created.', 'زمرہ بن گیا۔')
    )
    if (done) onSaved()
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !action.busy && onClose()}>
      <DialogContent closeLabel={copy('Close dialog', 'ڈائیلاگ بند کریں')}>
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>
              {category ? copy('Rename category', 'زمرے کا نام تبدیل کریں') : copy('Add service category', 'نیا سروس زمرہ')}
            </DialogTitle>
            <DialogDescription>
              {category
                ? copy('The key stays the same, so existing workers and jobs are unaffected.', 'کی وہی رہے گی، اس لیے موجودہ ورکرز اور کام متاثر نہیں ہوں گے۔')
                : copy('Customers and workers can pick this category as soon as it is created.', 'بنتے ہی کسٹمرز اور ورکرز یہ زمرہ منتخب کر سکیں گے۔')}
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
                aria-invalid={Boolean(trimmed) && invalid}
                onChange={(event) => setName(event.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                {category
                  ? copy(`Key: ${category.service_key}`, `کی: ${category.service_key}`)
                  : copy('Use English letters or numbers so a key can be generated.', 'انگریزی حروف یا اعداد استعمال کریں تاکہ کی بن سکے۔')}
              </p>
            </div>
            <ErrorNotice error={action.error} />
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" disabled={action.busy} onClick={onClose}>
              {copy('Cancel', 'منسوخ کریں')}
            </Button>
            <Button type="submit" busy={action.busy} disabled={invalid || unchanged}>
              {category ? copy('Save name', 'نام محفوظ کریں') : copy('Create category', 'زمرہ بنائیں')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
