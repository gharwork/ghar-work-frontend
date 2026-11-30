import { useState } from 'react'
import { Plus } from 'lucide-react'
import { listCategories } from '@/api.js'
import { useRemote } from '@/ApiUi.jsx'
import { useCopy, useUi } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import ConfirmDialog from '@/components/admin/shared/ConfirmDialog.jsx'
import { Eyebrow } from '@/components/luxe/Hero.jsx'
import { CardGridSkeleton, EmptyPanel, ErrorPanel } from '@/components/luxe/States.jsx'
import { deleteService, listMyServices, updateService } from '@/marketApi.js'
import ServiceFormDialog from './ServiceFormDialog.jsx'
import ServiceManageCard from './ServiceManageCard.jsx'

const MAX_SERVICES = 12

export default function MyServicesPage({ profile, onNavigate }) {
  const copy = useCopy()
  const { notify } = useUi()
  const services = useRemote((signal) => listMyServices(signal), [])
  const categories = useRemote((signal) => listCategories(signal), [])
  const [editing, setEditing] = useState(null)
  const [removing, setRemoving] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const rows = services.data || []
  const offered = new Set(rows.map((service) => service.category.id))
  const available = (categories.data || []).filter((category) => !offered.has(category.id))
  const canAdd = profile?.is_verified_worker && rows.length < MAX_SERVICES && available.length > 0

  const act = async (id, task, message) => {
    setBusyId(id)
    try {
      await task()
      notify(message)
      services.retry()
      return true
    } catch (error) {
      notify(error.message || copy('That did not work. Please try again.', 'یہ نہیں ہو سکا۔ دوبارہ کوشش کریں۔'), 'error')
      return false
    } finally {
      setBusyId(null)
    }
  }

  const toggle = (service) =>
    act(
      service.id,
      () => updateService(service.id, { is_active: !service.is_active }),
      service.is_active
        ? copy('Service paused. Customers no longer see it.', 'سروس روک دی گئی۔ کسٹمر اب اسے نہیں دیکھیں گے۔')
        : copy('Service resumed.', 'سروس دوبارہ فعال ہے۔')
    )

  return (
    <div className="ui-scope grid gap-7 pb-10">
      <header className="lx-rise flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-3">
          <Eyebrow>{copy('Your listings', 'آپ کی لسٹنگ')}</Eyebrow>
          <h1 className="font-display text-[32px] leading-tight font-bold tracking-tight sm:text-[40px]">
            {copy('My services', 'میری سروسز')}
          </h1>
          <p className="max-w-[60ch] text-sm text-muted-foreground">
            {copy(
              'Each service appears to customers in its own category, with its own price.',
              'ہر سروس اپنی کیٹیگری میں اپنی قیمت کے ساتھ کسٹمر کو نظر آتی ہے۔'
            )}
          </p>
        </div>
        <Button size="lg" className="lx-sheen" disabled={!canAdd} onClick={() => setEditing({})}>
          <Plus aria-hidden="true" />
          {copy('Add new service', 'نئی سروس شامل کریں')}
        </Button>
      </header>

      {!profile?.is_verified_worker && (
        <p className="rounded-2xl border border-warning/30 bg-warning-soft px-5 py-4 text-sm text-warning">
          {copy(
            'An admin must approve your account before you can post services or contact customers about jobs.',
            'سروس پوسٹ کرنے یا کسٹمر سے رابطے سے پہلے ایڈمن کی منظوری ضروری ہے۔'
          )}{' '}
          <button type="button" className="cursor-pointer font-semibold underline" onClick={() => onNavigate('verification')}>
            {copy('Open verification', 'تصدیق کھولیں')}
          </button>
        </p>
      )}

      <ErrorPanel error={services.error || categories.error} onRetry={services.error ? services.retry : categories.retry} />
      {services.loading && <CardGridSkeleton count={3} />}
      {!services.loading && !services.error && !rows.length && (
        <EmptyPanel
          icon="tool"
          title={copy('Add your first service', 'اپنی پہلی سروس شامل کریں')}
          description={copy(
            'Choose a category and set your price. Your service appears after admin approval.',
            'کیٹیگری منتخب کریں اور قیمت مقرر کریں۔ منظوری کے بعد آپ کی سروس نظر آئے گی۔'
          )}
          action={canAdd ? copy('Add new service', 'نئی سروس شامل کریں') : undefined}
          onAction={() => setEditing({})}
        />
      )}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((service, index) => (
          <ServiceManageCard
            key={service.id}
            service={service}
            index={index}
            verified={Boolean(profile?.is_verified_worker)}
            busy={busyId === service.id}
            onEdit={() => setEditing(service)}
            onToggle={() => toggle(service)}
            onRemove={() => setRemoving(service)}
          />
        ))}
      </div>

      {editing && (
        <ServiceFormDialog
          service={editing.id ? editing : null}
          categories={available}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            services.retry()
          }}
        />
      )}
      {removing && (
        <ConfirmDialog
          destructive
          action={{ busy: busyId === removing.id, error: null }}
          title={copy('Remove this service?', 'یہ سروس ہٹائیں؟')}
          description={copy(
            `Customers will no longer find you under ${removing.category.service_name}. You can add it again later.`,
            `کسٹمر آپ کو ${removing.category.service_name} میں نہیں دیکھ سکیں گے۔ آپ اسے بعد میں دوبارہ شامل کر سکتے ہیں۔`
          )}
          confirmLabel={copy('Remove service', 'سروس ہٹائیں')}
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            const done = await act(removing.id, () => deleteService(removing.id), copy('Service removed.', 'سروس ہٹا دی گئی۔'))
            if (done) setRemoving(null)
          }}
        />
      )}
    </div>
  )
}
