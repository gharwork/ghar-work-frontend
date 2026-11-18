export default function PageHeader({ title, description, children }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="grid gap-1">
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        {description && <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  )
}

export function PersonCell({ name, meta }) {
  return (
    <div className="grid gap-0.5">
      <span className="font-semibold">{name}</span>
      {meta && <span className="text-xs text-muted-foreground">{meta}</span>}
    </div>
  )
}
