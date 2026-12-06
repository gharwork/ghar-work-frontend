import Cover from './Cover.jsx'
import { CountUp, Words } from './motion.jsx'
import Particles from '@/components/fx/Particles.jsx'
import { cn } from '@/lib/utils'

export function Eyebrow({ children, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.24em] text-primary uppercase',
        className
      )}
    >
      <span className="h-px w-7 bg-gold" aria-hidden="true" />
      {children}
    </span>
  )
}

export function SectionHeading({ eyebrow, title, description, children }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="grid gap-2">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className="font-display text-2xl leading-tight font-bold tracking-tight text-foreground sm:text-[28px]">
          {title}
        </h2>
        {description && <p className="max-w-[60ch] text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </header>
  )
}

export default function Hero({ eyebrow, title, description, image, imageAlt = '', icon, children, aside }) {
  return (
    <section className="lx-rise fx-rays relative isolate overflow-hidden rounded-[22px] bg-night text-night-text shadow-lift">
      <Cover src={image} alt={imageAlt} icon={icon} eager className="lx-kenburns absolute inset-0 -z-10 !bg-night" />
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/88 to-night/25 rtl:bg-gradient-to-l"
        aria-hidden="true"
      />
      <span className="lx-orb -end-16 -top-24 -z-10 size-72" aria-hidden="true" />
      <Particles quantity={55} className="-z-10 !text-night-accent" />
      <span className="lx-orb -bottom-28 start-1/3 -z-10 size-56 [animation-delay:-6s]" aria-hidden="true" />
      <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:p-12">
        <div className="grid max-w-xl gap-4">
          {eyebrow && <Eyebrow className="text-night-accent">{eyebrow}</Eyebrow>}
          <h1 className="font-display text-[32px] leading-[1.12] font-bold tracking-tight text-balance sm:text-[44px]">
            {typeof title === 'string' ? <Words text={title} /> : title}
          </h1>
          {description && <p className="max-w-[52ch] text-[15px] leading-relaxed text-night-muted">{description}</p>}
          {children && <div className="flex flex-wrap items-center gap-3 pt-2">{children}</div>}
        </div>
        {aside}
      </div>
      <div className="lx-hairline" aria-hidden="true" />
    </section>
  )
}

export function HeroStat({ value, label }) {
  return (
    <div className="grid gap-1 border-s border-night-accent/40 ps-4">
      <strong className="font-display text-3xl font-bold tracking-tight text-night-text"><CountUp value={value} /></strong>
      <span className="text-xs tracking-wide text-night-muted">{label}</span>
    </div>
  )
}
