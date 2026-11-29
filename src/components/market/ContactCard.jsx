import { useState } from 'react'
import { Lock, MessageCircle, Phone } from 'lucide-react'
import { useCopy, useUi } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import { revealWorkerPhone } from '@/marketApi.js'

export default function ContactCard({ worker, canContact, busy, onChat }) {
  const copy = useCopy()
  const { notify } = useUi()
  const [phone, setPhone] = useState('')
  const [revealing, setRevealing] = useState(false)

  const reveal = async () => {
    if (revealing) return
    setRevealing(true)
    try {
      setPhone(await revealWorkerPhone(worker.id))
    } catch (error) {
      notify(
        error.message || copy('The number could not be shown. Please use chat.', 'نمبر نہیں دکھایا جا سکا۔ چیٹ استعمال کریں۔'),
        'error'
      )
    } finally {
      setRevealing(false)
    }
  }

  return (
    <aside className="lx-rise grid gap-4 rounded-[22px] border bg-card p-6 shadow-card lg:sticky lg:top-28">
      <h2 className="font-display text-xl font-bold tracking-tight">
        {copy(`Contact ${worker.first_name}`, `${worker.first_name} سے رابطہ`)}
      </h2>
      {!canContact ? (
        <p className="text-sm text-muted-foreground">
          {copy('Sign in as a customer to call or chat.', 'کال یا چیٹ کے لیے کسٹمر کے طور پر سائن ان کریں۔')}
        </p>
      ) : (
        <>
          <Button size="lg" className="lx-sheen w-full" busy={busy} onClick={onChat}>
            <MessageCircle aria-hidden="true" />
            {copy('Chat on GharWork', 'گھر ورک پر چیٹ کریں')}
          </Button>
          {phone ? (
            <Button size="lg" variant="outline" className="w-full" asChild>
              <a href={`tel:${phone}`} dir="ltr">
                <Phone aria-hidden="true" />
                {phone}
              </a>
            </Button>
          ) : worker.phone_available ? (
            <Button size="lg" variant="outline" className="w-full" busy={revealing} onClick={reveal}>
              <Phone aria-hidden="true" />
              {copy('Show phone number', 'فون نمبر دکھائیں')}
            </Button>
          ) : (
            <p className="rounded-lg bg-secondary px-3 py-2.5 text-[13px] text-muted-foreground">
              {copy('This professional prefers chat.', 'یہ ماہر چیٹ کو ترجیح دیتے ہیں۔')}
            </p>
          )}
        </>
      )}
      <p className="flex items-start gap-2 border-t pt-4 text-[13px] text-muted-foreground">
        <Lock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        {copy(
          'Chats are end-to-end encrypted. Agree the price in chat and hire with one tap.',
          'چیٹ مکمل طور پر محفوظ ہے۔ قیمت چیٹ میں طے کریں اور ایک ٹیپ میں ہائر کریں۔'
        )}
      </p>
    </aside>
  )
}
