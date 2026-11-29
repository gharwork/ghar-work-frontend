import { useId, useState } from 'react'
import { ErrorNotice } from '@/ApiUi.jsx'
import { useCopy, useUi } from '@/Ui.jsx'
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
import { Input, Label, NativeSelect, Textarea } from '@/components/ui/input'
import { createService, updateService } from '@/marketApi.js'

const DESCRIPTION_MAX = 600
const digits = (value, length) => value.replace(/[^\d]/g, '').slice(0, length)

export default function ServiceFormDialog({ service, categories, onClose, onSaved }) {
  const copy = useCopy()
  const { notify } = useUi()
  const id = useId()
  const [values, setValues] = useState({
    category: service?.category.id ?? categories[0]?.id ?? '',
    price: service ? String(Math.round(Number(service.price))) : '',
    years_experience: service ? String(service.years_experience) : '',
    description: service?.description ?? '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [touched, setTouched] = useState(false)
  const set = (key) => (event) => setValues((current) => ({ ...current, [key]: event.target.value }))
  const price = Number(values.price)
  const priceError =
    !values.price || price < 1
      ? copy('Enter your starting price in rupees.', 'اپنی ابتدائی قیمت روپے میں درج کریں۔')
      : ''
  const yearsError =
    Number(values.years_experience || 0) > 60 ? copy('Use 60 years or fewer.', '60 سال یا کم درج کریں۔') : ''

  const submit = async (event) => {
    event.preventDefault()
    setTouched(true)
    if (priceError || yearsError || !values.category || busy) return
    setBusy(true)
    setError(null)
    const body = {
      price: String(price),
      years_experience: Number(values.years_experience || 0),
      description: values.description.trim(),
    }
    try {
      if (service) await updateService(service.id, body)
      else await createService({ ...body, category: Number(values.category) })
      notify(service ? copy('Service updated.', 'سروس اپ ڈیٹ ہو گئی۔') : copy('Service added. You are now listed in this category.', 'سروس شامل ہو گئی۔ آپ اب اس کیٹیگری میں نظر آ رہے ہیں۔'))
      onSaved()
    } catch (failure) {
      setError(failure)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent closeLabel={copy('Close dialog', 'ڈائیلاگ بند کریں')}>
        <form onSubmit={submit} noValidate>
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-bold tracking-tight">
              {service ? copy('Edit service', 'سروس میں ترمیم') : copy('Add new service', 'نئی سروس شامل کریں')}
            </DialogTitle>
            <DialogDescription>
              {copy(
                'Customers see this price and description in the category listing.',
                'کسٹمر یہ قیمت اور تفصیل کیٹیگری کی فہرست میں دیکھتے ہیں۔'
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-category`}>{copy('Category', 'کیٹیگری')}</Label>
              {service ? (
                <p className="rounded-md bg-secondary px-3 py-2.5 text-sm font-semibold">{service.category.service_name}</p>
              ) : (
                <NativeSelect id={`${id}-category`} value={values.category} onChange={set('category')} required>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.service_name}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor={`${id}-price`}>{copy('Starting price (Rs) *', 'ابتدائی قیمت (روپے) *')}</Label>
                <Input
                  id={`${id}-price`}
                  inputMode="numeric"
                  value={values.price}
                  aria-invalid={touched && Boolean(priceError)}
                  aria-describedby={`${id}-price-error`}
                  onChange={(event) => setValues((current) => ({ ...current, price: digits(event.target.value, 8) }))}
                />
                {touched && priceError && (
                  <p id={`${id}-price-error`} className="text-xs text-destructive">{priceError}</p>
                )}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor={`${id}-years`}>{copy('Years of experience', 'تجربہ (سال)')}</Label>
                <Input
                  id={`${id}-years`}
                  inputMode="numeric"
                  value={values.years_experience}
                  aria-invalid={Boolean(yearsError)}
                  onChange={(event) => setValues((current) => ({ ...current, years_experience: digits(event.target.value, 2) }))}
                />
                {yearsError && <p className="text-xs text-destructive">{yearsError}</p>}
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-description`}>{copy('What is included', 'کیا شامل ہے')}</Label>
              <Textarea
                id={`${id}-description`}
                rows={4}
                maxLength={DESCRIPTION_MAX}
                value={values.description}
                placeholder={copy('For example: inspection, labour and a 7-day guarantee.', 'مثلاً: معائنہ، مزدوری اور 7 دن کی گارنٹی۔')}
                onChange={set('description')}
              />
              <p className="text-end text-xs text-muted-foreground">
                {values.description.length}/{DESCRIPTION_MAX}
              </p>
            </div>
            <ErrorNotice error={error} />
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" disabled={busy} onClick={onClose}>
              {copy('Cancel', 'منسوخ کریں')}
            </Button>
            <Button type="submit" busy={busy}>
              {service ? copy('Save changes', 'تبدیلیاں محفوظ کریں') : copy('Add service', 'سروس شامل کریں')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
