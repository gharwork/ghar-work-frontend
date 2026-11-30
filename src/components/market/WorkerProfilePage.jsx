import { useState } from 'react'
import { ArrowLeft, BadgeCheck, BriefcaseBusiness, CalendarDays, MapPin } from 'lucide-react'
import { useRemote } from '@/ApiUi.jsx'
import { useCopy, useUi } from '@/Ui.jsx'
import { Button } from '@/components/ui/button'
import { SectionHeading } from '@/components/luxe/Hero.jsx'
import { Avatar, VerifiedBadge } from '@/components/luxe/Person.jsx'
import { CardGridSkeleton, EmptyPanel, ErrorPanel } from '@/components/luxe/States.jsx'
import { formatDate, formatYears, fullName } from '@/components/luxe/format.js'
import { useLang } from '@/i18n.jsx'
import { getDirectoryWorker, startThread, threadRoute } from '@/marketApi.js'
import { chatError } from './chatError.js'
import ContactCard from './ContactCard.jsx'
import ServiceOfferCard from './ServiceOfferCard.jsx'

export default function WorkerProfilePage({ id, user, onNavigate, onBack }) {
  const copy = useCopy()
  const { lang } = useLang()
  const { notify } = useUi()
  const [opening, setOpening] = useState(null)
  const result = useRemote((signal) => getDirectoryWorker(id, signal), [id])
  const worker = result.data
  const canContact = user?.role_key === 'CUSTOMER'

  const chat = async (serviceId) => {
    if (opening !== null) return
    setOpening(serviceId ?? 0)
    try {
      const thread = await startThread({
        worker_profile_id: worker.id,
        ...(serviceId ? { service_id: serviceId } : {}),
      })
      onNavigate(threadRoute(thread))
    } catch (error) {
      notify(chatError(error, copy), 'error')
    } finally {
      setOpening(null)
    }
  }

  if (result.loading) return <div className="ui-scope"><CardGridSkeleton count={3} /></div>
  if (result.error || !worker)
    return (
      <div className="ui-scope grid gap-4">
        <ErrorPanel error={result.error} onRetry={result.retry} />
        <EmptyPanel
          icon="user"
          title={copy('This profile is unavailable', 'یہ پروفائل دستیاب نہیں')}
          action={copy('Back to services', 'سروسز پر واپس')}
          onAction={onBack}
        />
      </div>
    )

  const name = fullName(worker)
  const facts = [
    [BriefcaseBusiness, formatYears(worker.years_experience, copy)],
    [BadgeCheck, copy(`${worker.jobs_completed} jobs completed`, `${worker.jobs_completed} کام مکمل`)],
    ...(worker.city ? [[MapPin, worker.city]] : []),
    [CalendarDays, copy(`Joined ${formatDate(worker.created_at, lang)}`, `شمولیت ${formatDate(worker.created_at, lang)}`)],
  ]

  return (
    <div className="ui-scope grid gap-8 pb-10">
      <div>
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft aria-hidden="true" className="rtl:rotate-180" />
          {copy('Back', 'واپس')}
        </Button>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="lx-rise lx-grain grid gap-6 rounded-[22px] border bg-card p-6 shadow-card sm:p-9">
          <div className="flex flex-wrap items-center gap-5">
            <Avatar name={name} size="lg" />
            <div className="grid gap-2">
              <h1 className="font-display text-[32px] leading-tight font-bold tracking-tight sm:text-[38px]">{name}</h1>
              {worker.is_best_worker && <strong className="gw-award">{copy('Best Worker', 'بہترین ورکر')}</strong>}
              <VerifiedBadge verified={worker.is_verified_worker} className="text-sm" />
            </div>
          </div>
          <div className="lx-hairline" aria-hidden="true" />
          <ul className="grid gap-3 sm:grid-cols-2">
            {facts.map(([FactIcon, text]) => (
              <li key={text} className="flex items-center gap-3 text-sm">
                <span className="grid size-9 place-items-center rounded-full bg-accent text-primary">
                  <FactIcon className="size-4" aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>
          {worker.bio && (
            <p className="text-[15px] leading-relaxed whitespace-pre-line text-muted-foreground">{worker.bio}</p>
          )}
        </section>
        <ContactCard
          worker={worker}
          canContact={canContact}
          busy={opening === 0}
          onChat={() => chat()}
        />
      </div>

      <section className="grid gap-5">
        <SectionHeading
          eyebrow={copy('Services', 'سروسز')}
          title={copy(`What ${worker.first_name} offers`, `${worker.first_name} کی سروسز`)}
        />
        {!worker.services.length && (
          <EmptyPanel
            icon="tool"
            title={copy('No active services right now', 'اس وقت کوئی فعال سروس نہیں')}
          />
        )}
        <div className="grid gap-5 md:grid-cols-2">
          {worker.services.map((service, index) => (
            <ServiceOfferCard
              key={service.id}
              service={service}
              index={index}
              canContact={canContact}
              busy={opening === service.id}
              onChat={() => chat(service.id)}
            />
          ))}
        </div>
      </section>
    </div>
  )
}
