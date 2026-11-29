import { useId, useState } from 'react'
import { listCategories } from '@/api.js'
import { ErrorNotice, useRemote } from '@/ApiUi.jsx'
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
import { Input, Label, NativeSelect } from '@/components/ui/input'
import { chatError } from '@/components/market/chatError.js'
import { hireFromThread } from '@/marketApi.js'

export default function HireDialog({ thread, onClose, onHired }) {
  const copy = useCopy()
  const { notify } = useUi()
  const id = useId()
  const needsCategory = !thread.context
  const categories = useRemote((signal) => (needsCategory ? listCategories(signal) : Promise.resolve([])), [needsCategory])
  const suggested = thread.context?.price ? String(Math.round(Number(thread.context.price))) : ''
  const [price, setPrice] = useState(suggested)
  const [category, setCategory] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [touched, setTouched] = useState(false)
  const priceError = !price || Number(price) < 1
  const categoryError = needsCategory && !category

  const submit = async (event) => {
    event.preventDefault()
    setTouched(true)
    if (priceError || categoryError || busy) return
    setBusy(true)
    setError(null)
    try {
      const booking = await hireFromThread(thread.threadId, {
        price,
        ...(needsCategory ? { category: Number(category) } : {}),
      })
      notify(copy(`Hire request sent to ${thread.name}.`, `${thread.name} کو ہائر کی درخواست بھیج دی گئی۔`))
      onHired(booking)
    } catch (failure) {
      if (failure.status === 409)
        setError({ message: copy('You already have an active hire with this professional.', 'اس ماہر کے ساتھ آپ کا ایک فعال ہائر پہلے سے موجود ہے۔') })
      else if (/^chat_/.test(failure.message || '')) setError({ message: chatError(failure, copy) })
      else setError(failure)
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
              {copy(`Hire ${thread.name}`, `${thread.name} کو ہائر کریں`)}
            </DialogTitle>
            <DialogDescription>
              {copy(
                'Enter the price you agreed in chat. The professional must accept before work begins.',
                'وہ قیمت درج کریں جو چیٹ میں طے ہوئی۔ کام شروع ہونے سے پہلے ماہر کو منظور کرنا ہوگا۔'
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            {thread.context && (
              <p className="rounded-md bg-secondary px-3 py-2.5 text-sm font-semibold">
                {thread.context.title} · {thread.context.service}
              </p>
            )}
            {needsCategory && (
              <div className="grid gap-1.5">
                <Label htmlFor={`${id}-category`}>{copy('Service *', 'سروس *')}</Label>
                <NativeSelect
                  id={`${id}-category`}
                  value={category}
                  aria-invalid={touched && categoryError}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  <option value="">{categories.loading ? copy('Loading…', 'لوڈ ہو رہا ہے…') : copy('Choose a service', 'سروس منتخب کریں')}</option>
                  {(categories.data || []).map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.service_name}
                    </option>
                  ))}
                </NativeSelect>
                {touched && categoryError && (
                  <p className="text-xs text-destructive">{copy('Choose the service you are hiring for.', 'وہ سروس منتخب کریں جس کے لیے ہائر کر رہے ہیں۔')}</p>
                )}
              </div>
            )}
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-price`}>{copy('Agreed price (Rs) *', 'طے شدہ قیمت (روپے) *')}</Label>
              <Input
                id={`${id}-price`}
                inputMode="numeric"
                autoFocus
                value={price}
                aria-invalid={touched && priceError}
                onChange={(event) => setPrice(event.target.value.replace(/[^\d]/g, '').slice(0, 8))}
              />
              {touched && priceError && (
                <p className="text-xs text-destructive">{copy('Enter the agreed price in rupees.', 'طے شدہ قیمت روپے میں درج کریں۔')}</p>
              )}
            </div>
            <ErrorNotice error={error} />
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" disabled={busy} onClick={onClose}>
              {copy('Cancel', 'منسوخ کریں')}
            </Button>
            <Button type="submit" busy={busy}>
              {copy('Send hire request', 'ہائر کی درخواست بھیجیں')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
