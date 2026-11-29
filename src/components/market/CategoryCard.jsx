import { ArrowUpRight } from 'lucide-react'
import { useCopy } from '@/Ui.jsx'
import { spotlight } from '@/components/luxe/motion.jsx'
import Cover from '@/components/luxe/Cover.jsx'
import { categoryIcon, categoryImage } from '@/media.js'

export default function CategoryCard({ category, index = 0, onOpen }) {
  const copy = useCopy()
  const count = category.worker_count
  return (
    <button
      type="button"
      onClick={onOpen}
      style={{ '--i': index }}
      onPointerMove={spotlight}
      className="lx-rise lx-lift lx-spot group grid cursor-pointer overflow-hidden rounded-2xl border bg-card text-start shadow-card"
    >
      <Cover
        src={categoryImage(category)}
        icon={categoryIcon(category)}
        className="aspect-[16/10]"
      >
        <span
          className="absolute inset-0 bg-gradient-to-t from-night/75 via-transparent to-transparent"
          aria-hidden="true"
        />
        <span className="absolute start-4 bottom-4 rounded-full bg-night/70 px-3 py-1 text-xs font-semibold text-night-text backdrop-blur">
          {count
            ? copy(`${count} professional${count === 1 ? '' : 's'}`, `${count} ماہرین`)
            : copy('Coming soon', 'جلد آ رہا ہے')}
        </span>
      </Cover>
      <span className="flex items-center justify-between gap-3 p-5">
        <span className="font-display text-xl font-bold tracking-tight text-foreground">{category.service_name}</span>
        <span
          className="grid size-10 shrink-0 place-items-center rounded-full border text-primary transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-ink-foreground"
          aria-hidden="true"
        >
          <ArrowUpRight className="size-4 rtl:-scale-x-100" />
        </span>
      </span>
    </button>
  )
}
